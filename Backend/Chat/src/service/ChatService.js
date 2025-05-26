const { docClient } = require("../utils/aws.hepler");
const { getUserDetailByPhone } = require("./CallApiService");
const MessageService = require("./MessageService");
const axios = require("axios")

const CHAT_TABLE="Chat"
const USER_EFFECT_CHAT="UserEffectChat"
const MESSAGE_TABLE="Message"
const USER_SERVICE = process.env.USER_SERVICE;

class ChatService {
    createGroupChat(newChat) {
        return new Promise(async (resolve, reject) => {
            try {
                const {member, nameChat, type, typeChat,
                    avatar, background, createAt,
                    memberWaitApproval, updateAt, phoneLeader
                } = newChat;
                
                const chatID = `chat_${Date.now()}`;
                const params = {
                    TableName: CHAT_TABLE, 
                    Item: {
                        chatID,         
                        member,
                        nameChat,
                        type,
                        typeChat,
                        avatar,
                        background,
                        createAt,
                        updateAt,
                        memberWaitApproval,
                        phoneLeader
                    },
                    // Điều kiện để không bị ghi đè nếu đã tồn tại
                };
                try {
                    const data = await docClient.put(params).promise();
                    return resolve({
                        status: "OK",
                        newChat: {
                            chatID,
                            ...newChat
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
    updateAvatarChat(update) {
        return new Promise(async (resolve, reject) => {
            try {
                const {chatID, avatar, phoneSender, userID} = update;
                try {
                    const queryParams = {
                        TableName: CHAT_TABLE,
                        IndexName: "chatID-index",
                        KeyConditionExpression: "chatID = :chatID",
                        ExpressionAttributeValues: {
                          ":chatID": chatID,
                        },
                        Limit: 1,
                    };
                
                    const queryResult = await docClient.query(queryParams).promise();
                    const chatItem = queryResult.Items?.[0];

                    if (!chatItem) {
                        return resolve({
                          status: "ERR",
                          message: "Not found chat group",
                        });
                    }
                    const updateParams = {
                        TableName: CHAT_TABLE,
                        Key: {
                          chatID: chatItem.chatID,
                          updateAt: chatItem.updateAt,
                        },
                        UpdateExpression: "SET avatar = :newAvatar",
                        ExpressionAttributeValues: {
                          ":newAvatar": avatar,
                        },
                        ReturnValues: "ALL_NEW",
                      };
                
                    const updateResult = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Update avatar chat successfully",
                        chatUpdate: updateResult.Attributes,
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
    updateNameChat(update) {
        return new Promise(async (resolve, reject) => {
            try {
                const {chatID, name, phoneSender, userID} = update;
                try {
                    const queryParams = {
                        TableName: CHAT_TABLE,
                        IndexName: "chatID-index",
                        KeyConditionExpression: "chatID = :chatID",
                        ExpressionAttributeValues: {
                          ":chatID": chatID,
                        },
                        Limit: 1,
                    };
                
                    const queryResult = await docClient.query(queryParams).promise();
                    const chatItem = queryResult.Items?.[0];

                    if (!chatItem) {
                        return resolve({
                          status: "ERR",
                          message: "Not found chat group",
                        });
                    }
                    const updateParams = {
                        TableName: CHAT_TABLE,
                        Key: {
                          chatID: chatItem.chatID,
                          updateAt: chatItem.updateAt,
                        },
                        UpdateExpression: "SET nameChat = :newNameChat",
                        ExpressionAttributeValues: {
                          ":newNameChat": name,
                        },
                        ReturnValues: "ALL_NEW",
                      };
                
                    const updateResult = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Update name chat successfully",
                        chatUpdate: updateResult.Attributes,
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
    updateBackgroundChat(update) {
        return new Promise(async (resolve, reject) => {
            try {
                const {chatID, background, phoneSender, userID} = update;
                try {
                    const queryParams = {
                        TableName: CHAT_TABLE,
                        IndexName: "chatID-index",
                        KeyConditionExpression: "chatID = :chatID",
                        ExpressionAttributeValues: {
                          ":chatID": chatID,
                        },
                        Limit: 1,
                    };
                
                    const queryResult = await docClient.query(queryParams).promise();
                    const chatItem = queryResult.Items?.[0];

                    if (!chatItem) {
                        return resolve({
                          status: "ERR",
                          message: "Not found chat group",
                        });
                    }
                    const updateParams = {
                        TableName: CHAT_TABLE,
                        Key: {
                          chatID: chatItem.chatID,
                          updateAt: chatItem.updateAt,
                        },
                        UpdateExpression: "SET background = :newBackground",
                        ExpressionAttributeValues: {
                          ":newBackground": background,
                        },
                        ReturnValues: "ALL_NEW",
                      };
                
                    const updateResult = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Update background chat successfully",
                        chatUpdate: updateResult.Attributes,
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
    updateTypeChat(update) {
        return new Promise(async (resolve, reject) => {
            try {
                const {chatID, type, phoneSender, userID} = update;
                try {
                    const queryParams = {
                        TableName: CHAT_TABLE,
                        IndexName: "chatID-index",
                        KeyConditionExpression: "chatID = :chatID",
                        ExpressionAttributeValues: {
                          ":chatID": chatID,
                        },
                        Limit: 1,
                    };
                
                    const queryResult = await docClient.query(queryParams).promise();
                    const chatItem = queryResult.Items?.[0];

                    if (!chatItem) {
                        return resolve({
                          status: "ERR",
                          message: "Not found chat group",
                        });
                    }
                    const updateParams = {
                        TableName: CHAT_TABLE,
                        Key: {
                          chatID: chatItem.chatID,
                          updateAt: chatItem.updateAt,
                        },
                        UpdateExpression: "SET #typeField = :newType",
                        ExpressionAttributeNames: {
                          "#typeField": "type", // Đặt tên tạm thay cho 'type'
                        },
                        ExpressionAttributeValues: {
                          ":newType": type,
                        },
                        ReturnValues: "ALL_NEW",
                      };                      
                
                    const updateResult = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Update type chat successfully",
                        chatUpdate: updateResult.Attributes,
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
    getGroupChat(phone) {
        return new Promise(async (resolve, reject) => {
            try {
                const params = {
                    TableName: CHAT_TABLE,
                    FilterExpression: "contains (#member, :phone)",
                    ExpressionAttributeNames: {
                      "#member": "member"
                    },
                    ExpressionAttributeValues: {
                      ":phone": phone
                    }
                };
                try {
                    const data = await docClient.scan(params).promise();
                    const sortedItems = data.Items.sort((a, b) => {
                        return new Date(b.updateAt) - new Date(a.updateAt);
                      });
                    //   ghép với useEffectChat
                    const listChatConvert = await Promise.all(sortedItems.map(async (item, index) => {
                        const paramsFindUserEffectChat = {
                            TableName: USER_EFFECT_CHAT,
                            Key: {
                              chatID: item.chatID,
                              phone
                            }
                        };
                        
                        const result = await docClient.get(paramsFindUserEffectChat).promise();
                        if(result.Item) {
                            const {chatID, ...resultTemp} = result.Item;
                            
                            return {...item, ...resultTemp};
                        } else {
                            return {...item}
                        }
                    }));
                    // ghép với massage
                    let listChatAddMessageConvert = await Promise.all(listChatConvert.map(async (item, index) => {
                        const paramsAddMessage = {
                            TableName: MESSAGE_TABLE,
                            IndexName: "chatID-time-index",
                            KeyConditionExpression: "#chatID = :cid",
                            ExpressionAttributeNames: {
                              "#chatID": "chatID"
                            },
                            ExpressionAttributeValues: {
                              ":cid": item.chatID
                            },
                            ScanIndexForward: false, // lấy mới nhất trước
                            Limit: 10
                        };
                        const paramsPinnedMessages = {
                            TableName: MESSAGE_TABLE,
                            IndexName: "chatID-time-index", // GSI hiện tại
                            KeyConditionExpression: "#chatID = :cid",
                            FilterExpression: "#isPinned = :pinned",
                            ExpressionAttributeNames: {
                              "#chatID": "chatID",
                              "#isPinned": "isPinned"
                            },
                            ExpressionAttributeValues: {
                              ":cid": item.chatID,
                              ":pinned": true
                            },
                            ScanIndexForward: false,
                            Limit: 10
                        };
                          
                        const resultAddMessage = await docClient.query(paramsAddMessage).promise();
                        const resultPinMessage = await docClient.query(paramsPinnedMessages).promise();
                        return {...item, listMessage: resultAddMessage.Items, listMessagePin: resultPinMessage.Items};
                    }));
                    // ghép thông tin của các member
                    listChatAddMessageConvert = await Promise.all(listChatAddMessageConvert.map(async (item) => {
                        item.member = await Promise.all(item.member.map(async (itemMember) => {
                            return await getUserDetailByPhone(itemMember);
                        }));
                        item.memberWaitApproval = await Promise.all(item.memberWaitApproval.map(async (itemMemberWaitApproval) => {
                            return await getUserDetailByPhone(itemMemberWaitApproval);
                        }));
                        item.listMessage = await Promise.all(item.listMessage.map(async (message) => {
                            if(message.replyMessageID) {
                                message.replyMessageID = await MessageService.findMessageById(message.replyMessageID);
                                const phoneDetail = await getUserDetailByPhone(message.replyMessageID.phoneSender);
                                message.replyMessageID.phoneSender = phoneDetail;
                            }
                            message.phoneSender = await getUserDetailByPhone(message.phoneSender);
                            const phoneMemberReactConvert = await Promise.all(message.phoneMemberReact.map(async (memberReact) => {
                                return await getUserDetailByPhone(memberReact);
                            }));
                            message.phoneMemberReact = phoneMemberReactConvert;
                            return message;
                        }));
                        item.listMessagePin = await Promise.all(item.listMessagePin.map(async (message) => {
                            if(message.replyMessageID) {
                                message.replyMessageID = await MessageService.findMessageById(message.replyMessageID);
                            }
                            message.phoneSender = await getUserDetailByPhone(message.phoneSender);
                            const phoneMemberReactConvert = await Promise.all(message.phoneMemberReact.map(async (memberReact) => {
                                return await getUserDetailByPhone(memberReact);
                            }));
                            message.phoneMemberReact = phoneMemberReactConvert;
                            return message;
                        }));
                        return item;
                    }));
                    return resolve({
                        status: "OK",
                        listChat: listChatAddMessageConvert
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
    getIdGroupChat(userID) {
            return new Promise(async (resolve, reject) => {
                try {
                    const findAccount = await axios.get(`${USER_SERVICE}user/getDetailUser/${userID}`);
                    const phone = findAccount.data.data.phone;
                    
                    const params = {
                        TableName: CHAT_TABLE,
                        FilterExpression: "contains (#member, :phone)",
                        ExpressionAttributeNames: {
                        "#member": "member"
                        },
                        ExpressionAttributeValues: {
                        ":phone": phone
                        }
                    };
                    const result = await docClient.scan(params).promise();
                    resolve({status: "OK",
                        message: "Get id chat successfully",
                        data: result.Items.map((item) => item.chatID)
                    })
                } catch (e) {
                    console.log(e);
                    reject(e)
                }
            })
    }
    getMessageChat({chatID, phoneSender, skipItem}) {
            return new Promise(async (resolve, reject) => {
                try {
                    if(skipItem == 0) {
                        const firstParams = {
                            TableName: MESSAGE_TABLE,
                            IndexName: "chatID-time-index",
                            KeyConditionExpression: "#chatID = :cid",
                            ExpressionAttributeNames: {
                                "#chatID": "chatID"
                            },
                            ExpressionAttributeValues: {
                                ":cid": chatID
                            },
                            ScanIndexForward: false, // lấy mới nhất trước
                            Limit: 10
                        };
                        const firstResult = await docClient.query(firstParams).promise();
                        let listChat = firstResult.Items;
                        // ghép thông tin của các member
                        listChat = await Promise.all(listChat.map(async (message) => {
                            if(message.replyMessageID) {
                                message.replyMessageID = await MessageService.findMessageById(message.replyMessageID);
                                const phoneDetail = await getUserDetailByPhone(message.replyMessageID.phoneSender);
                                message.replyMessageID.phoneSender = phoneDetail;
                            }
                            message.phoneSender = await getUserDetailByPhone(message.phoneSender);
                            const phoneMemberReactConvert = await Promise.all(message.phoneMemberReact.map(async (memberReact) => {
                                return await getUserDetailByPhone(memberReact);
                            }));
                            message.phoneMemberReact = phoneMemberReactConvert;
                            return message;
                        }));
                        return resolve({
                            status: "OK",
                            listChat: listChat
                        });
                    } else {
                        const firstParams = {
                            TableName: MESSAGE_TABLE,
                            IndexName: "chatID-time-index",
                            KeyConditionExpression: "#chatID = :cid",
                            ExpressionAttributeNames: {
                                "#chatID": "chatID"
                            },
                            ExpressionAttributeValues: {
                                ":cid": chatID
                            },
                            ScanIndexForward: false, // lấy mới nhất trước
                            Limit: skipItem
                        };
                        const firstResult = await docClient.query(firstParams).promise();
                        const skipKey = firstResult.LastEvaluatedKey;
                        const secondParams = {
                            ...firstParams,
                            ExclusiveStartKey: skipKey,
                            Limit: 20
                        };
                        if(skipKey) {
                            const secondResult = await docClient.query(secondParams).promise();
                            let listChat = secondResult.Items;
                            // ghép thông tin của các member
                            listChat = await Promise.all(listChat.map(async (message) => {
                                if(message.replyMessageID) {
                                    message.replyMessageID = await MessageService.findMessageById(message.replyMessageID);
                                    const phoneDetail = await getUserDetailByPhone(itemMemberWaitApproval);
                                    message.replyMessageID.phoneSender = phoneDetail;
                                }
                                message.phoneSender = await getUserDetailByPhone(message.phoneSender);
                                const phoneMemberReactConvert = await Promise.all(message.phoneMemberReact.map(async (memberReact) => {
                                    return await getUserDetailByPhone(memberReact);
                                }));
                                message.phoneMemberReact = phoneMemberReactConvert;
                                return message;
                            }));
                            return resolve({
                                status: "OK",
                                listChat: listChat
                            });
                        }
                        return resolve({
                            status: "OK",
                            listChat: []
                        });
                    }
                } catch (e) {
                    console.log(e);
                    reject(e)
                }
            })
    }
    getGroupChatById(chatID) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                      "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                      ":cid": chatID
                    },
                };

                const result = await docClient.query(paramsGetChat).promise();
                
                if (result.Items.length == 0) {
                    return reject({
                        status: "ERR",
                        message: "Group chat not found"
                    });
                }
    
                return resolve({
                    status: "OK",
                    chat: result.Items[0]
                });
            } catch (err) {
                return reject({
                    status: "ERR",
                    message: err.message || "Lỗi không xác định"
                });
            }
        });
    }
    addMemberChat({ chatID, phoneMemberAdd, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                      "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                      ":cid": chatID
                    },
                };

                const result = await docClient.query(paramsGetChat).promise();
                const chatGroupFind = result.Items[0];
                
                const memberList = chatGroupFind.member || [];

                if(memberList.indexOf(phoneMemberAdd) === - 1) {
                    const updateParams = {
                        TableName: CHAT_TABLE,
                        Key: {
                          chatID: chatGroupFind.chatID,
                          updateAt: chatGroupFind.updateAt
                        },
                        UpdateExpression: 'SET #member = list_append(if_not_exists(#member, :emptyList), :newMember)',
                        ExpressionAttributeNames: {
                            '#member': 'member'
                        },
                        ExpressionAttributeValues: {
                          ':newMember': [phoneMemberAdd],
                          ':emptyList': []
                        },
                        ReturnValues: 'ALL_NEW'
                    };
        
                    const result = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Add phoneNumber to member successfully",
                        updatedMessage: result.Attributes
                    });
                }
                return resolve({
                    status: "OK",
                    message: "Add phoneNumber to member successfully",
                    updatedMessage: chatGroupFind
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
                    message: error.message || "Unknown error when add phoneNumber  to member"
                });
            }
        });
    }
    addMemberApprovalChat({ chatID, phoneMemberAdd, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                      "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                      ":cid": chatID
                    },
                };

                const result = await docClient.query(paramsGetChat).promise();
                const chatGroupFind = result.Items[0];
                
                const memberList = chatGroupFind.memberWaitApproval || [];

                if(memberList.indexOf(phoneMemberAdd) === - 1) {
                    const updateParams = {
                        TableName: CHAT_TABLE,
                        Key: {
                          chatID: chatGroupFind.chatID,
                          updateAt: chatGroupFind.updateAt
                        },
                        UpdateExpression: 'SET #memberWaitApproval = list_append(if_not_exists(#memberWaitApproval, :emptyList), :newMember)',
                        ExpressionAttributeNames: {
                            '#memberWaitApproval': 'memberWaitApproval'
                        },
                        ExpressionAttributeValues: {
                          ':newMember': [phoneMemberAdd],
                          ':emptyList': []
                        },
                        ReturnValues: 'ALL_NEW'
                    };
        
                    const result = await docClient.update(updateParams).promise();
                    return resolve({
                        status: "OK",
                        message: "Add phoneNumber to memberApproval successfully",
                        updatedMessage: result.Attributes
                    });
                }
                return resolve({
                    status: "OK",
                    message: "Add phoneNumber to memberApproval successfully",
                    updatedMessage: chatGroupFind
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
                    message: error.message || "Unknown error when add phoneNumber  to memberApproval"
                });
            }
        });
    }
    approvalMemberChat({ chatID, phoneApproval, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                        "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                        ":cid": chatID
                    },
                };
            
                const result = await docClient.query(paramsGetChat).promise();
                const chatGroup = result.Items[0];
            
                const currentMembers = chatGroup.member || [];
                const waitingMembers = chatGroup.memberWaitApproval || [];
            
                if (currentMembers.includes(phoneApproval)) {
                    return resolve({
                        status: "ERR",
                        message: "member is already exist in member of chat"
                    });
                }
            
                if (!waitingMembers.includes(phoneApproval)) {
                    return resolve({
                        status: "ERR",
                        message: "member doesn't exist in memberWaitApproval of chat"
                    });
                }
            
                const updatedWaiting = waitingMembers.filter(phone => phone !== phoneApproval);
                const updatedMembers = [...currentMembers, phoneApproval];

                const updateParams = {
                TableName: CHAT_TABLE,
                Key: {
                    chatID: chatGroup.chatID,
                    updateAt: chatGroup.updateAt
                },
                UpdateExpression: 'SET #members = :members, #memberWaitApproval = :waiting',
                ExpressionAttributeNames: {
                    '#members': 'member',
                    '#memberWaitApproval': 'memberWaitApproval'
                },
                ExpressionAttributeValues: {
                    ':members': updatedMembers,
                    ':waiting': updatedWaiting
                },
                ReturnValues: 'ALL_NEW'
                };
            
                const updateResult = await docClient.update(updateParams).promise();
                return resolve({
                    status: "OK",
                    message: `Approval phone ${phoneApproval} successfully`,
                    updatedMessage: updateResult.Attributes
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
                    message: error.message || "Unknown error when add phoneNumber  to memberApproval"
                });
            }
        });
    }
    deleteMemberChat({ chatID, phoneDelete, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                        "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                        ":cid": chatID
                    },
                };
    
                const result = await docClient.query(paramsGetChat).promise();
                const chatGroup = result.Items[0];
    
                if (!chatGroup) {
                    return resolve({
                        status: "ERR",
                        message: "Chat group not found"
                    });
                }
    
                const members = chatGroup.member || [];
                const phoneLeader = chatGroup.phoneLeader;
    
                if (phoneSender !== phoneLeader) {
                    return resolve({
                        status: "ERR",
                        message: "You are not the group leader"
                    });
                }
    
                if (!members.includes(phoneDelete)) {
                    return resolve({
                        status: "ERR",
                        message: "PhoneDelete number not found in member list"
                    });
                }
    
                const updatedMembers = members.filter(phone => phone !== phoneDelete);
    
                const updateParams = {
                    TableName: CHAT_TABLE,
                    Key: {
                        chatID: chatGroup.chatID,
                        updateAt: chatGroup.updateAt
                    },
                    UpdateExpression: 'SET #member = :updatedMembers',
                    ExpressionAttributeNames: {
                        '#member': 'member'
                    },
                    ExpressionAttributeValues: {
                        ':updatedMembers': updatedMembers
                    },
                    ReturnValues: 'ALL_NEW'
                };
    
                const updateResult = await docClient.update(updateParams).promise();
    
                return resolve({
                    status: "OK",
                    message: `Deleted ${phoneDelete} from member successfully`,
                    updatedChat: updateResult.Attributes
                });
    
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while deleting member"
                });
            }
        });
    }
    leaveChat({ chatID, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                        "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                        ":cid": chatID
                    },
                };
    
                const result = await docClient.query(paramsGetChat).promise();
                const chatGroup = result.Items[0];
    
                const members = chatGroup.member || [];
    
                const updatedMembers = members.filter(phone => phone !== phoneSender);
    
                const updateParams = {
                    TableName: CHAT_TABLE,
                    Key: {
                        chatID: chatGroup.chatID,
                        updateAt: chatGroup.updateAt
                    },
                    UpdateExpression: 'SET #member = :updatedMembers',
                    ExpressionAttributeNames: {
                        '#member': 'member'
                    },
                    ExpressionAttributeValues: {
                        ':updatedMembers': updatedMembers
                    },
                    ReturnValues: 'ALL_NEW'
                };
    
                const updateResult = await docClient.update(updateParams).promise();
    
                return resolve({
                    status: "OK",
                    message: `${phoneSender} leaved from chat successfully`,
                    updatedChat: updateResult.Attributes
                });
    
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while deleting member"
                });
            }
        });
    }
    switchLeader({ chatID, phoneSender, newPhoneLeader, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                        "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                        ":cid": chatID
                    },
                };
    
                const result = await docClient.query(paramsGetChat).promise();
                const chatGroup = result.Items[0];
    
                const updateParams = {
                    TableName: CHAT_TABLE,
                    Key: {
                        chatID: chatGroup.chatID,
                        updateAt: chatGroup.updateAt
                    },
                    UpdateExpression: 'SET #leader = :newLeader',
                    ExpressionAttributeNames: {
                        '#leader': 'phoneLeader'
                    },
                    ExpressionAttributeValues: {
                        ':newLeader': newPhoneLeader
                    },
                    ReturnValues: 'ALL_NEW'
                };
    
                const updateResult = await docClient.update(updateParams).promise();
    
                return resolve({
                    status: "OK",
                    message: `Changed group leader to ${newPhoneLeader} successfully`,
                    updatedChat: updateResult.Attributes
                });
    
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while deleting member"
                });
            }
        });
    }
    deleteChat({ chatID, phoneSender, userID }) {
        return new Promise(async (resolve, reject) => {
            try {
                const paramsGetChat = {
                    TableName: CHAT_TABLE,
                    IndexName: "chatID-index",
                    KeyConditionExpression: "#chatID = :cid",
                    ExpressionAttributeNames: {
                        "#chatID": "chatID"
                    },
                    ExpressionAttributeValues: {
                        ":cid": chatID
                    }
                };
    
                const result = await docClient.query(paramsGetChat).promise();
                const chat = result.Items[0];
    
                const paramsDelete = {
                    TableName: CHAT_TABLE,
                    Key: {
                        chatID: chat.chatID,
                        updateAt: chat.updateAt
                    }
                };
    
                await docClient.delete(paramsDelete).promise(); 
    
                return resolve({
                    status: "OK",
                    message: `Chat ${chatID} has been deleted successfully`
                });
            } catch (error) {
                return reject({
                    status: "ERR",
                    message: error.message || "Unknown error while deleting member"
                });
            }
        });
    }
    
}

module.exports = new ChatService();