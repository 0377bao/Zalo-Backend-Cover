const { docClient } = require("../utils/aws.hepler");
const { getUserDetailByPhone } = require("./CallApiService");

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
                if(result.Items[0]) {
                    const {
                        content, messageID, isMessageRevoke, time, type, phoneSender
                    } = result.Items[0];
                    resolve({content, messageID, isMessageRevoke, time, type, phoneSender})
                } else {
                    resolve({status: "ERR", massage: "Not found message by id"})
                }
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
    revokeMessage({ chatID, messageID, phoneSender }) {
        return new Promise(async (resolve, reject) => {
            try {
                const queryParams = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :messageID',
                    ExpressionAttributeValues: {
                        ':messageID': messageID
                    }
                };
    
                const data = await docClient.query(queryParams).promise();
                if (data.Items.length === 0) {
                    return reject({
                        status: "ERR",
                        message: "Message not found"
                    });
                }
    
                const message = data.Items[0];
    
                const updateParams = {
                    TableName: MESSAGE_TABLE,
                    Key: {
                        messageID: message.messageID,
                        time: message.time
                    },
                    ConditionExpression: 'phoneSender = :phoneSender AND chatID = :chatID',
                    UpdateExpression: 'set isMessageRevoke = :true',
                    ExpressionAttributeValues: {
                        ':true': true,
                        ':phoneSender': phoneSender,
                        ':chatID': chatID
                    },
                    ReturnValues: 'ALL_NEW'
                };
    
                const result = await docClient.update(updateParams).promise();
    
                return resolve({
                    status: "OK",
                    message: "Message revoked successfully",
                    updatedMessage: result.Attributes
                });
            } catch (error) {
                if (error.code === "ConditionalCheckFailedException") {
                    return reject({
                        status: "ERR",
                        message: "No rights or not found message"
                    });
                }
    
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when revoke message"
                });
            }
        });
    }
    pinMessage({ chatID, messageID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const queryParams = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :messageID',
                    ExpressionAttributeValues: {
                        ':messageID': messageID
                    }
                };
    
                const data = await docClient.query(queryParams).promise();
                if (data.Items.length === 0) {
                    return reject({
                        status: "ERR",
                        message: "Message not found"
                    });
                }
    
                const message = data.Items[0];
    
                const updateParams = {
                    TableName: MESSAGE_TABLE,
                    Key: {
                        messageID: message.messageID,
                        time: message.time
                    },
                    ConditionExpression: 'chatID = :chatID',
                    UpdateExpression: 'set isPinned = :true',
                    ExpressionAttributeValues: {
                        ':true': true,
                        ':chatID': chatID
                    },
                    ReturnValues: 'ALL_NEW'
                };
    
                const result = await docClient.update(updateParams).promise();
    
                return resolve({
                    status: "OK",
                    message: "Message pined successfully",
                    updatedMessage: result.Attributes
                });
            } catch (error) {
                if (error.code === "ConditionalCheckFailedException") {
                    return reject({
                        status: "ERR",
                        message: "No rights or not found message"
                    });
                }
    
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when pin message"
                });
            }
        });
    }
    unPinMessage({ chatID, messageID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const queryParams = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :messageID',
                    ExpressionAttributeValues: {
                        ':messageID': messageID
                    }
                };
    
                const data = await docClient.query(queryParams).promise();
                if (data.Items.length === 0) {
                    return reject({
                        status: "ERR",
                        message: "Message not found"
                    });
                }
    
                const message = data.Items[0];
    
                const updateParams = {
                    TableName: MESSAGE_TABLE,
                    Key: {
                        messageID: message.messageID,
                        time: message.time
                    },
                    ConditionExpression: 'chatID = :chatID',
                    UpdateExpression: 'set isPinned = :true',
                    ExpressionAttributeValues: {
                        ':true': false,
                        ':chatID': chatID
                    },
                    ReturnValues: 'ALL_NEW'
                };
    
                const result = await docClient.update(updateParams).promise();
    
                return resolve({
                    status: "OK",
                    message: "Message unpin successfully",
                    updatedMessage: result.Attributes
                });
            } catch (error) {
                if (error.code === "ConditionalCheckFailedException") {
                    return reject({
                        status: "ERR",
                        message: "No rights or not found message"
                    });
                }
    
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when unpin message"
                });
            }
        });
    }
    reactMessage({ chatID, messageID, phoneSender }) {
        return new Promise(async (resolve, reject) => {
            try {
                const queryParams = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :messageID',
                    ExpressionAttributeValues: {
                        ':messageID': messageID
                    }
                };
    
                const data = await docClient.query(queryParams).promise();
                if (data.Items.length === 0) {
                    return reject({
                        status: "ERR",
                        message: "Message not found"
                    });
                }
    
                const message = data.Items[0];
                const currentList = message.phoneMemberReact || [];
                
                if(currentList.indexOf(phoneSender) === - 1) {
                    const updateParams = {
                        TableName: MESSAGE_TABLE,
                        Key: {
                            messageID: message.messageID,
                            time: message.time
                        },
                        ConditionExpression: 'chatID = :chatID',
                        UpdateExpression: 'SET phoneMemberReact = list_append(if_not_exists(memberReact, :emptyList), :newMember)',
                        ExpressionAttributeValues: {
                            ':chatID': chatID,
                            ':newMember': [...currentList, phoneSender],
                            ':emptyList': []
                        },
                        ReturnValues: 'ALL_NEW'
                    };
        
                    const result = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Add phoneNumber react successfully",
                        updatedMessage: result.Attributes
                    });
                }
                return resolve({
                    status: "OK",
                    message: "Add phoneNumber react successfully",
                    updatedMessage: message
                });
            } catch (error) {
                if (error.code === "ConditionalCheckFailedException") {
                    return reject({
                        status: "ERR",
                        message: "No rights or not found message"
                    });
                }
    
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when add phoneNumber react"
                });
            }
        });
    }
    removeMessage({ chatID, messageID, phoneSender }) {
        return new Promise(async (resolve, reject) => {
            try {
                const queryParams = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :messageID',
                    ExpressionAttributeValues: {
                        ':messageID': messageID
                    }
                };
    
                const data = await docClient.query(queryParams).promise();
                if (data.Items.length === 0) {
                    return reject({
                        status: "ERR",
                        message: "Message not found"
                    });
                }
    
                const message = data.Items[0];
                const currentList = message.phoneMemberDelete || [];
                
                if(currentList.indexOf(phoneSender) === - 1) {
                    const updateParams = {
                        TableName: MESSAGE_TABLE,
                        Key: {
                            messageID: message.messageID,
                            time: message.time
                        },
                        ConditionExpression: 'chatID = :chatID',
                        UpdateExpression: 'SET phoneMemberDelete = list_append(if_not_exists(memberDelete, :emptyList), :newMember)',
                        ExpressionAttributeValues: {
                            ':chatID': chatID,
                            ':newMember': [...currentList, phoneSender],
                            ':emptyList': []
                        },
                        ReturnValues: 'ALL_NEW'
                    };
        
                    const result = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Add phoneNumber delete successfully",
                        updatedMessage: result.Attributes
                    });
                }
                return resolve({
                    status: "OK",
                    message: "Add phoneNumber react successfully",
                    updatedMessage: message
                });
            } catch (error) {
                if (error.code === "ConditionalCheckFailedException") {
                    return reject({
                        status: "ERR",
                        message: "No rights or not found message"
                    });
                }
    
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when add phoneNumber react"
                });
            }
        });
    }
    unReactMessage({ chatID, messageID, phoneSender }) {
        return new Promise(async (resolve, reject) => {
            try {
                const queryParams = {
                    TableName: MESSAGE_TABLE,
                    KeyConditionExpression: 'messageID = :messageID',
                    ExpressionAttributeValues: {
                        ':messageID': messageID
                    }
                };
    
                const data = await docClient.query(queryParams).promise();
                if (data.Items.length === 0) {
                    return reject({
                        status: "ERR",
                        message: "Message not found"
                    });
                }
    
                const message = data.Items[0];
                const currentList = message.phoneMemberReact || [];
                
                if(currentList.indexOf(phoneSender) !== - 1) {
                    const convertList = currentList.filter(item => item != phoneSender);
                    const updateParams = {
                        TableName: MESSAGE_TABLE,
                        Key: {
                            messageID: message.messageID,
                            time: message.time
                        },
                        ConditionExpression: 'chatID = :chatID',
                        UpdateExpression: 'SET phoneMemberReact = list_append(if_not_exists(memberReact, :emptyList), :newMember)',
                        ExpressionAttributeValues: {
                            ':chatID': chatID,
                            ':newMember': [...convertList],
                            ':emptyList': []
                        },
                        ReturnValues: 'ALL_NEW'
                    };
        
                    const result = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Remove phoneNumber react successfully",
                        updatedMessage: result.Attributes
                    });
                }
                return resolve({
                    status: "OK",
                    message: "Remove phoneNumber react successfully",
                    updatedMessage: message
                });
            } catch (error) {
                if (error.code === "ConditionalCheckFailedException") {
                    return reject({
                        status: "ERR",
                        message: "No rights or not found message"
                    });
                }
    
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when remove phoneNumber react"
                });
            }
        });
    }
    searchMessage({ chatID, content, skipItem }) {
        return new Promise(async (resolve, reject) => {
            try {
                const params = {
                    TableName: MESSAGE_TABLE,
                    IndexName: "chatID-time-index",
                    KeyConditionExpression: "chatID = :chatID",
                    ExpressionAttributeValues: {
                        ":chatID": chatID
                    },
                    ScanIndexForward: false,
                };

                const result = await docClient.query(params).promise();


                // Lọc theo content và type
                const filteredItems = result.Items.filter(item =>
                    item.content?.includes(content) && item.type === "text"
                );

                const limit = 10;

                const filteredItemLimit = filteredItems.slice(skipItem, skipItem + limit)

                const mapByPhoneSender = await Promise.all(filteredItemLimit.map(async (item) => {
                    const phoneSender = await getUserDetailByPhone(item.phoneSender);
                    
                    return {
                        ...item,
                        phoneSender
                    }
                } ))

                return resolve({
                    status: "OK",
                    message: "Search message successfully",
                    data: mapByPhoneSender
                });
                
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error when search message"
                });
            }
        });
    }
}

module.exports = new MessageService();