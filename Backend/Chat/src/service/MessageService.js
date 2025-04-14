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
}

module.exports = new MessageService();