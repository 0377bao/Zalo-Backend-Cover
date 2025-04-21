const ChatService = require("../service/ChatService");

const CHAT_TABLE="Chat"

class ChatController {
    // post /create-group-chat
    async createGroupChat(req, res) {
        try {
            const {member, nameChat = "null", type = "public", typeChat = "single",
                avatar = "null", background= "null", createAt = new Date().toISOString(),
                memberWaitApproval=[], updateAt = new Date().toISOString(), phoneLeader=""
            } = req.body;
            
            
            if(!member) {
                return res.status(400).json({
                    status: "ERR",
                    message: "member is require"
                })
            } else {
                const response = await ChatService.createGroupChat({
                    member, nameChat, type, typeChat, avatar, background, createAt,
                    memberWaitApproval, updateAt, phoneLeader
                });
                if(response.status == "ERR") return res.status(400).json(response);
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
    // post /update-avatar-chat
    async updateAvatarChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    avatar,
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
            if(!avatar) {
                return res.status(400).json({
                    status: "ERR",
                    message: "avatar is require"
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
            const response = await ChatService.updateAvatarChat({
                chatID, avatar, phoneSender, userID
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
    // post /update-name-chat
    async updateNameChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    name,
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
            if(!name) {
                return res.status(400).json({
                    status: "ERR",
                    message: "name is require"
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
            const response = await ChatService.updateNameChat({
                chatID, name, phoneSender, userID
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
    // post /update-background-chat
    async updateBackgroundChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    background,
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
            if(!background) {
                return res.status(400).json({
                    status: "ERR",
                    message: "background is require"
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
            const response = await ChatService.updateBackgroundChat({
                chatID, background, phoneSender, userID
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
    // post /update-type-chat
    async updateTypeChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    type,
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
            if(groupChat.chat.phoneLeader != phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "The sender is not the leader."
                })
            }
            const response = await ChatService.updateTypeChat({
                chatID, type, phoneSender, userID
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
                if(response.status == "ERR") return res.status(400).json(response);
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
    // get /get-group-chat-byID
    async getGroupChatByID(req, res) {
        try {
            const {chatID} = req.params;
            
            if(!chatID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "chatID is require"
                })
            } else {
                const response = await ChatService.getGroupChatById(chatID);
                if(response.status == "ERR") return res.status(400).json(response);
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
                if(response.status == "ERR") return res.status(400).json(response);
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
    // get /get-message-chat/:id
    async getMessageChat(req, res) {
        try {
            const {id} = req.params;
            const {
                chatID,
                phoneSender,
                skipItem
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
            
            if(!id) {
                return res.status(400).json({
                    status: "ERR",
                    message: "id is require"
                })
            } else {
                const response = await ChatService.getMessageChat({id, chatID, phoneSender, skipItem});
                if(response.status == "ERR") return res.status(400).json(response);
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
    // post /add-member/:id
    async addMemberChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                    phoneMemberAdd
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
            if(!phoneMemberAdd) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneMemberAdd is require"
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
            const response = await ChatService.addMemberChat({
                chatID, phoneMemberAdd, phoneSender, userID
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
    // post /add-member-approval/:id
    async addMemberApprovalChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                    phoneMemberAdd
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
            if(!phoneMemberAdd) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneMemberAdd is require"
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
            const response = await ChatService.addMemberApprovalChat({
                chatID, phoneMemberAdd, phoneSender, userID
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
    // post /approval-member/:id
    async approvalMemberChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                    phoneApproval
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
            if(!phoneApproval) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneApproval is require"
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
            
            if(groupChat.chat.phoneLeader != phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "You are not the group leader"
                })
            }
            const response = await ChatService.approvalMemberChat({
                chatID, phoneApproval, phoneSender, userID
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
    // post /delete-member/:id
    async deleteMemberChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                    phoneDelete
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
            if(!phoneDelete) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phoneDelete is require"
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
            
            if(groupChat.chat.phoneLeader != phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "You are not the group leader"
                })
            }
            const response = await ChatService.deleteMemberChat({
                chatID, phoneDelete, phoneSender, userID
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
    // post /leave-chat/:id
    async leaveChat(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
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

            const response = await ChatService.leaveChat({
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
    // post /switch-leader/:id
    async switchLeader(req, res) {
        try {
            const userID = req.params.id;
            const {
                    chatID,
                    phoneSender,
                    newPhoneLeader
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
            if(!newPhoneLeader) {
                return res.status(400).json({
                    status: "ERR",
                    message: "newPhoneLeader is require"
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

            if(groupChat.chat.phoneLeader != phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Only current leader can change group leader"
                })
            }
    
            if(!groupChat.chat.member.includes(newPhoneLeader)) {
                return resolve({
                    status: "ERR",
                    message: "New leader must be a current member of the group"
                });
            }

            const response = await ChatService.switchLeader({
                chatID, phoneSender, newPhoneLeader, userID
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

            if(groupChat.chat.phoneLeader != phoneSender) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Only current leader can delete group"
                })
            }

            const response = await ChatService.deleteChat({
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

module.exports = new ChatController();