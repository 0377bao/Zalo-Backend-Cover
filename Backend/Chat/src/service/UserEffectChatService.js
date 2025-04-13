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
}

module.exports = new UserEffectChatService();