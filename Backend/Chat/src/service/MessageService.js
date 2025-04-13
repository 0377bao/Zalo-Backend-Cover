const CHAT_TABLE="Chat"

class MessageService {
    createGroupChat(newChat) {
        return new Promise(async (resolve, reject) => {
            try {
                
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new MessageService();