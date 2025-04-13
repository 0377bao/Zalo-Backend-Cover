const { docClient } = require("../utils/aws.hepler");

const CHAT_TABLE="Chat"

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
}

module.exports = new ChatService();