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
    // post /revoke-message
    async revokeMessage(req, res) {
        try {
            const {
                chatID,
                messageID,
                phoneSender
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
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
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

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }

            const response = await MessageService.revokeMessage({
                chatID, messageID,
                phoneSender, 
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
    // post /pin-message
    async pinMessage(req, res) {
        try {
            const {
                chatID,
                messageID,
                phoneSender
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
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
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

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }

            const response = await MessageService.pinMessage({
                chatID, messageID,
                phoneSender, 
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
    // post /remove-message
    async removeMessage(req, res) {
        try {
            const {
                chatID,
                messageID,
                phoneSender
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
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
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

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }

            const response = await MessageService.removeMessage({
                chatID, messageID,
                phoneSender, 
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
    // post /unpin-message
    async unPinMessage(req, res) {
        try {
            const {
                chatID,
                messageID,
                phoneSender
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
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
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

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }

            const response = await MessageService.unPinMessage({
                chatID, messageID,
                phoneSender, 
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
    // post /react-message
    async reactMessage(req, res) {
        try {
            const {
                chatID,
                messageID,
                phoneSender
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
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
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

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }

            const response = await MessageService.reactMessage({
                chatID, messageID,
                phoneSender, 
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
    // post /unreact-message
    async unReactMessage(req, res) {
        try {
            const {
                chatID,
                messageID,
                phoneSender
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
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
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

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }

            const response = await MessageService.unReactMessage({
                chatID, messageID,
                phoneSender, 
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
    //post /get-message-chat/:id
    async getMessage(req, res) {
        try {
            const {
                messageID
           } = req.body;
           
            if(!messageID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "messageID is require"
                })
            }

           const messageFind = await MessageService.findMessageById(messageID);

           if(messageFind.status === "ERR") {
            return res.status(400).json({
                status: "ERR",
                message: messageFind.massage
            })
           }
            return res.status(200).json(messageFind)
            
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    //post /search-message-chat/:id
    async searchMessage(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    content,
                    phoneSender,
                    skipItem
            } = req.body;
                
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
            if(!Number.isFinite(skipItem)) {
                return res.status(400).json({
                    status: "ERR",
                    message: "skipItem is require and number"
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

            const response = await MessageService.searchMessage({
                chatID, phoneSender, userID, content, skipItem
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

module.exports = new MessageController();