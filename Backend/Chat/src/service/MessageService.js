const { docClient } = require("../utils/aws.hepler");

const MESSAGE_TABLE="Message"

class MessageService {
    findMessageById(messageId) {
        return new Promise(async (resolve, reject) => {
            try {
                const params = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :idVal',
                    ExpressionAttributeValues: {
                      ':idVal': messageId
                    }
                  };
                const result = await docClient.query(params).promise();
                const {
                    content, messageID, isMessageRevoke, time, type
                } = result.Items[0];
                resolve({content, messageID, isMessageRevoke, time, type})
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    createMessage(newMessage) {
        return new Promise(async (resolve, reject) => {
            try {
                const {time, chatID, content, isMessageRevoke,
                    isPinned, phoneMemberDelete, phoneMemberReact,
                    phoneSender, replyMessageID, type
                } = newMessage;
                const messageID = `massage_${Date.now()}`;
                const params = {
                    TableName: MESSAGE_TABLE, 
                    Item: {
                        messageID,         
                        time,
                        chatID,
                        content,
                        isMessageRevoke,
                        isPinned,
                        phoneMemberDelete,
                        phoneMemberReact,
                        phoneSender,
                        replyMessageID,
                        type
                    },
                };
                try {
                    const data = await docClient.put(params).promise();
                    return resolve({
                        status: "OK",
                        newMessage: {
                            messageID,
                            ...newMessage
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

module.exports = new MessageService();