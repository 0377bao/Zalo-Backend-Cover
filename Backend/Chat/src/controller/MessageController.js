const CHAT_TABLE="Chat"
const ChatService = require("../service/ChatService");
const MessageService = require("../service/MessageService");

class MessageController {
    // post /create-message
    async createMessage(req, res) {
        try {
            const {
                time, chatID, content, isMessageRevoke = false,
                isPinned = false, phoneMemberDelete = [], phoneMemberReact = [],
                phoneSender, replyMessageID = "", type
           } = req.body;

           const groupChat = await ChatService.getGroupChatById(chatID);
           
           if(groupChat.message == "Group chat not found") {
                return res.status(404).json({
                    status: "ERR",
                    message: "Group chat not found"
                })
           }
           
           if(groupChat.chat.member.indexOf(phoneSender) == -1) {
            return res.status(400).json({
                status: "ERR",
                message: "Sender is not a member of the group"
            })
           }
            
            if(!time) {
                return res.status(400).json({
                    status: "ERR",
                    message: "time is require"
                })
            }
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!content) {
                return res.status(400).json({
                    status: "ERR",
                    message: "content is require"
                })
            }
            if(!phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneSender is require"
                })
            }
            if(!type) {
                return res.status(400).json({
                    status: "ERR",
                    message: "type is require"
                })
            }

            const response = await MessageService.createMessage({
                time, chatID, content, isMessageRevoke,
                isPinned, phoneMemberDelete, phoneMemberReact,
                phoneSender, replyMessageID, type
            });
            return res.status(200).json(response)
            
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
}

module.exports = new MessageController();