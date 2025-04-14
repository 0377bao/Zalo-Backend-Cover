const ChatService = require("../service/ChatService");

const CHAT_TABLE="Chat"

class ChatController {
    // post /create-group-chat
    async createGroupChat(req, res) {
        try {
            const {member, nameChat = "null", type = "public", typeChat = "single",
                avatar = "null", background= "null", createAt = new Date().toISOString(),
                memberWaitApproval=[], updateAt = new Date().toISOString()
            } = req.body;
            
            
            if(!member) {
                return res.status(400).json({
                    status: "ERR",
                    message: "member is require"
                })
            } else {
                const response = await ChatService.createGroupChat({
                    member, nameChat, type, typeChat, avatar, background, createAt,
                    memberWaitApproval, updateAt
                });
                return res.status(200).json(response)
            }
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // get /get-group-chat
    async getGroupChat(req, res) {
        try {
            const {phone} = req.params;
            
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phone is require"
                })
            } else {
                const response = await ChatService.getGroupChat(phone);
                return res.status(200).json(response)
            }
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // get /getId-group-chat
    async getIdGroupChat(req, res) {
        try {
            const {userId} = req.params;
            
            if(!userId) {
                return res.status(400).json({
                    status: "ERR",
                    message: "userId is require"
                })
            } else {
                const response = await ChatService.getIdGroupChat(userId);
                return res.status(200).json(response)
            }
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
}

module.exports = new ChatController();