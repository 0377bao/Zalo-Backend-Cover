const { docClient } = require("../utils/aws.hepler");

const CHAT_TABLE="Chat"
const USER_EFFECT_CHAT="UserEffectChat"
const MESSAGE_TABLE="Message"

class ChatService {
    createGroupChat(newChat) {
        return new Promise(async (resolve, reject) => {
            try {
                const {member, nameChat, type, typeChat,
                    avatar, background, createAt,
                    memberWaitApproval, updateAt
                } = newChat;
                
                const chatID = `chat_${Date.now()}`;
                const params = {
                    TableName: CHAT_TABLE, 
                    Item: {
                        chatID,         
                        member,
                        nameChat,
                        type,
                        typeChat,
                        avatar,
                        background,
                        createAt,
                        updateAt,
                        memberWaitApproval
                    },
                    // Điều kiện để không bị ghi đè nếu đã tồn tại
                    ConditionExpression: "attribute_not_exists(phone) AND attribute_not_exists(chatId)"
                };
                try {
                    const data = await docClient.put(params).promise();
                    return resolve({
                        status: "OK",
                        newChat: {
                            chatID,
                            ...newChat
                        }
                    });
                } catch (error) {
                    if (error.code === "ConditionalCheckFailedException") {
                        return reject({
                            status: "ERR",
                            message: "Data already exist (phone + chatId)"
                        });
                    }
            
                    return reject({
                        status: "ERR",
                        message: error.message || "Lỗi không xác định"
                    });
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    getGroupChat(phone) {
        return new Promise(async (resolve, reject) => {
            try {
                const params = {
                    TableName: CHAT_TABLE,
                    FilterExpression: "contains (#member, :phone)",
                    ExpressionAttributeNames: {
                      "#member": "member"
                    },
                    ExpressionAttributeValues: {
                      ":phone": phone
                    }
                };
                try {
                    const data = await docClient.scan(params).promise();
                    const sortedItems = data.Items.sort((a, b) => {
                        return new Date(b.updateAt) - new Date(a.updateAt);
                      });
                    const listChatConvert = await Promise.all(sortedItems.map(async (item, index) => {
                        const paramsFindUserEffectChat = {
                            TableName: USER_EFFECT_CHAT,
                            Key: {
                              chatID: item.chatID,
                              phone
                            }
                        };
                          
                        const result = await docClient.get(paramsFindUserEffectChat).promise();
                        const {chatID, ...resultTemp} = result.Item;
                        
                        return {...item, ...resultTemp};
                    }));
                    const listChatAddMessageConvert = await Promise.all(listChatConvert.map(async (item, index) => {
                        const paramsAddMessage = {
                            TableName: MESSAGE_TABLE,
                            IndexName: "chatID-time-index",
                            KeyConditionExpression: "#chatID = :cid",
                            ExpressionAttributeNames: {
                              "#chatID": "chatID"
                            },
                            ExpressionAttributeValues: {
                              ":cid": item.chatID
                            },
                            ScanIndexForward: false, // lấy mới nhất trước
                            Limit: 10
                          };
                          
                        const resultAddMessage = await docClient.query(paramsAddMessage).promise();
                        return {...item, listMessage: resultAddMessage.Items};
                    }));
                    
                    return resolve({
                        status: "OK",
                        listChat: listChatAddMessageConvert
                    });
                } catch (error) {
                    if (error.code === "ConditionalCheckFailedException") {
                        return reject({
                            status: "ERR",
                            message: "Data already exist (phone + chatId)"
                        });
                    }
            
                    return reject({
                        status: "ERR",
                        message: error.message || "Lỗi không xác định"
                    });
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new ChatService();