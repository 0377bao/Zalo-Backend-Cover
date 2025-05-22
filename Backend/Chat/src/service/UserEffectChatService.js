const { docClient } = require("../utils/aws.hepler");

const USER_EFFECT_TABLE="UserEffectChat"

class UserEffectChatService {
    createUserEffectChat(newChat) {
        return new Promise(async (resolve, reject) => {
            try {
                const {
                    phone, chatID, isDelete, isHidden, isPin, 
                    timeJoinChat, timeLastRead
                } = newChat;
                const params = {
                    TableName: USER_EFFECT_TABLE, 
                    Item: {
                        phone, chatID, isDelete, isHidden, isPin, 
                        timeJoinChat, timeLastRead
                    },
                    // Điều kiện để không bị ghi đè nếu đã tồn tại
                    ConditionExpression: "attribute_not_exists(phone) AND attribute_not_exists(chatId)"
                };
                try {
                    const data = await docClient.put(params).promise();
                    return resolve({
                        status: "OK",
                        newUserEffectChat: {
                            ...newChat
                        }
                    });
                } catch (error) {
                    if (error.code === "ConditionalCheckFailedException") {
                        return reject({
                            status: "ERR",
                            message: "Data UserEffectChat already exist (phone + chatId)"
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
    updateTimeLastRedUserEffectChat(updateTime) {
        return new Promise(async (resolve, reject) => {
            try {
                const {phone, chatID, timeLastRead} = updateTime;
                const params = {
                    TableName: USER_EFFECT_TABLE,
                    Key: {
                        phone: phone,
                        chatID: chatID
                    },
                    UpdateExpression: 'SET timeLastRead = :time',
                    ExpressionAttributeValues: {
                        ':time': timeLastRead
                    },
                    ReturnValues: 'ALL_NEW'
                };
                const result = await docClient.update(params).promise()
                return resolve({
                    status: "OK",
                    message: "Update time last read for user effect chat successfully",
                    userEffectChat: result.Attributes
                });
            } catch (e) {
                console.log(e);
                return reject({
                    status: "ERR",
                    message: error
                });
            }
        })
    }
    
    updatePinChat({ chatID, phoneSender, userID, isPin }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsUpdate = {
                    TableName: USER_EFFECT_TABLE,
                    Key: {
                        phone: phoneSender,
                        chatID: chatID
                    },
                    UpdateExpression: "SET isPin = :val",
                    ExpressionAttributeValues: {
                        ":val": isPin
                    },
                    ReturnValues: "ALL_NEW"
                };

                const result = await docClient.update(paramsUpdate).promise();

                return resolve({
                    status: "OK",
                    message: `Chat ${chatID} has been ${isPin ?  "pinned successfully": "successfully unpinned"}`,
                    data: result.Attributes
                });
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while pinning chat"
                });
            }
        });
    }
    
    updateHiddenChat({ chatID, phoneSender, userID, isHidden }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsUpdate = {
                    TableName: USER_EFFECT_TABLE,
                    Key: {
                        phone: phoneSender,
                        chatID: chatID
                    },
                    UpdateExpression: "SET isHidden = :val",
                    ExpressionAttributeValues: {
                        ":val": isHidden
                    },
                    ReturnValues: "ALL_NEW"
                };

                const result = await docClient.update(paramsUpdate).promise();

                return resolve({
                    status: "OK",
                    message: `Chat ${chatID} was ${isHidden ?  "successfully hidden": "successfully unhidden"}`,
                    data: result.Attributes
                });
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while pinning chat"
                });
            }
        });
    }
    deleteChat({ chatID, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsUpdate = {
                    TableName: USER_EFFECT_TABLE,
                    Key: {
                        phone: phoneSender,
                        chatID: chatID
                    },
                    UpdateExpression: "SET isDelete = :val",
                    ExpressionAttributeValues: {
                        ":val": true
                    },
                    ReturnValues: "ALL_NEW"
                };

                const result = await docClient.update(paramsUpdate).promise();

                return resolve({
                    status: "OK",
                    message: `Chat ${chatID} has been deleted`,
                    data: result.Attributes
                });
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while pinning chat"
                });
            }
        });
    }
}

module.exports = new UserEffectChatService();