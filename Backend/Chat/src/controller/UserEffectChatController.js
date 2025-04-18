const UserEffectChatService = require("../service/UserEffectChatService");

class UserEffectChatController {
    // post /create-usereffect-chat
    async createUserEffectChat(req, res) {
        try {
            const {phone, chatID, isDelete = false, isHidden = false, isPin=false, 
                timeJoinChat = new Date().toISOString(), timeLastRead = new Date().toISOString()
            } = req.body;
            
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phone is require"
                })
            }
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            const response = await UserEffectChatService.createUserEffectChat({
                phone, chatID, isDelete, isHidden, isPin, 
                timeJoinChat, timeLastRead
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
    // post /update-timeLastRead
    async updateTimeLastRedUserEffectChat(req, res) {
        try {
            const {phoneSender: phone, chatID, timeLastRead} = req.body;
            
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phone is require"
                })
            }
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!timeLastRead) {
                return res.status(400).json({
                    status: "ERR",
                    message: "timeLastRead is require"
                })
            }
            const response = await UserEffectChatService.updateTimeLastRedUserEffectChat({
                phone, chatID, timeLastRead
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

module.exports = new UserEffectChatController();