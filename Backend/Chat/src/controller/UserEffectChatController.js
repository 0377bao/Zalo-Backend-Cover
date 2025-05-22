const ChatService = require("../service/ChatService");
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
    
    // post /pin-chat/:id
    async pinChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                } = req.body;
                
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneSender is require"
                })
            }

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

            const response = await UserEffectChatService.updatePinChat({
                chatID, phoneSender, userID, isPin: true
            });
            if(response.status == "ERR") return res.status(400).json(response);
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }

    // post /unPin-chat/:id
    async unPinChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                } = req.body;
                
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneSender is require"
                })
            }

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

            const response = await UserEffectChatService.updatePinChat({
                chatID, phoneSender, userID, isPin: false
            });
            if(response.status == "ERR") return res.status(400).json(response);
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // post /hidden-chat/:id
    async hiddenChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                } = req.body;
                
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneSender is require"
                })
            }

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

            const response = await UserEffectChatService.updateHiddenChat({
                chatID, phoneSender, userID, isHidden: true
            });
            if(response.status == "ERR") return res.status(400).json(response);
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // post /unHidden-chat/:id
    async unHiddenChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                } = req.body;
                
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneSender is require"
                })
            }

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

            const response = await UserEffectChatService.updateHiddenChat({
                chatID, phoneSender, userID, isHidden: false
            });
            if(response.status == "ERR") return res.status(400).json(response);
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // post /delete-chat/:id
    async deleteChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                } = req.body;
                
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            }
            if(!phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneSender is require"
                })
            }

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

            const response = await UserEffectChatService.deleteChat({
                chatID, phoneSender, userID
            });
            if(response.status == "ERR") return res.status(400).json(response);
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