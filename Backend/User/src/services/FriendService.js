const { Op } = require("sequelize")
const db = require("../../models/index")
const Friend = db.friends
const RequestFriends = db.requestFriends
const UserService = require("./UserService")


class FriendService {
    requestFriend({senderID, receiverID}) {
        return new Promise(async (resolve, reject) => {
            try {
                const findRequest = await RequestFriends.findAll({
                    where: {
                        senderID, receiverID, status: "pending"
                    }
                })
                
                if(findRequest.length != 0) {
                    return resolve({
                        status: "ERR",
                        message: `Request from ${senderID} to ${receiverID} already exists`
                    })
                }
                const response = await RequestFriends.create({
                    senderID,
                    receiverID,
                    status: "pending"
                })
                resolve({
                    status: "OK",
                    message: "Create request friend",
                    senderID,
                    receiverID
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    getFriends({userID}) {
        return new Promise(async (resolve, reject) => {
            try {
                const friendList = await Friend.findAll({
                    where: {
                        [Op.or]: [
                            { userId: userID },
                            { friendId: userID }
                          ]
                    }
                })
                const friendsConvert = await Promise.all(friendList.map(async (item, index) => {
                    
                    const response = await UserService.getDetailUser(userID == item.friendId ? item.userId : item.friendId);
                    return response.data;
                }));
                resolve({
                    status: "OK",
                    message: "Get friends successfully",
                    friends: friendsConvert
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    getAllRequest({userID}) {
        return new Promise(async (resolve, reject) => {
            try {
                const requestList = await RequestFriends.findAll({
                    where: {
                        receiverID: userID,
                        status: "pending"
                    }
                })
                const listConvert = await Promise.all(requestList.map(async (item, index) => {
                    const response = await UserService.getDetailUser(item.senderID);
                    return {sender: response.data, dateSend: item.createdAt, requestId: item.id};
                }));
                resolve({
                    status: "OK",
                    message: "Get requests friend successfully",
                    listRequest: listConvert
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    getRequestBySenderAndReceiver({user1, user2}) {
        return new Promise(async (resolve, reject) => {
            try {
                const requestList1 = await RequestFriends.findAll({
                    where: {
                        receiverID: user1,
                        senderID: user2,
                        status: "pending"
                    }
                })
                const requestList2 = await RequestFriends.findAll({
                    where: {
                        receiverID: user2,
                        senderID: user1,
                        status: "pending"
                    }
                })
                if(requestList1.length == 0 && requestList2.length == 0) {
                    resolve({
                        status: "ERR",
                        message: "Not found request",
                    })
                }
                resolve({
                    status: "OK",
                    message: "Get requests friend successfully",
                    request: requestList1[0] || requestList2[0]
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    getAllRequestSent({userID}) {
        return new Promise(async (resolve, reject) => {
            try {
                const requestList = await RequestFriends.findAll({
                    where: {
                        senderID: userID,
                        status: "pending"
                    }
                })
                const listConvert = await Promise.all(requestList.map(async (item, index) => {
                    const response = await UserService.getDetailUser(item.receiverID);
                    return {receiver: response.data, dateSend: item.createdAt, requestId: item.id};
                }));
                resolve({
                    status: "OK",
                    message: "Get requests friend successfully",
                    listRequest: listConvert
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    acceptFriend({userID, requestId}) {
        return new Promise(async (resolve, reject) => {
            try {
                const findRequest = await RequestFriends.findByPk(requestId)
                
                
                if(!findRequest) {
                    return resolve({
                        status: "ERR",
                        message: `Request doesn't exists`
                    })
                }
                if(findRequest.receiverID != userID) {
                    return resolve({
                        status: "ERR",
                        message: "UserId not match with receiverID",
                    })
                }
                
                const response = await RequestFriends.update({
                    status: "accepted"
                }, {
                    where: {
                        id: requestId
                    }
                })
                const findFriend1 = await Friend.findAll({
                    where: {
                        userId: Number(userID),
                        friendId: findRequest.senderID
                    }
                });
                const findFriend2 = await Friend.findAll({
                    where: {
                        userId: findRequest.senderID,
                        friendId: Number(userID)
                    }
                });
                if(findFriend1.length == 0 && findFriend2.length == 0) {
                    const responseFriend = await Friend.create({
                        userId: Number(userID),
                        friendId: findRequest.senderID
                    })
                }
                resolve({
                    status: "OK",
                    message: `${userID} accepted request of ${findRequest.senderID}`,
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    cancleRequest({userID, requestId}) {
        return new Promise(async (resolve, reject) => {
            try {
                const findRequest = await RequestFriends.findByPk(requestId)
                
                
                if(!findRequest) {
                    return resolve({
                        status: "ERR",
                        message: `Request doesn't exists`
                    })
                }
                if(findRequest.senderID != userID) {
                    return resolve({
                        status: "ERR",
                        message: "UserId not match with senderID",
                    })
                }
                
                const response = await RequestFriends.update({
                    status: "declined"
                }, {
                    where: {
                        id: requestId
                    }
                })
                resolve({
                    status: "OK",
                    message: `${userID} calcle request to ${findRequest.receiverID}`,
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    declineFriend({userID, requestId}) {
        return new Promise(async (resolve, reject) => {
            try {
                const findRequest = await RequestFriends.findByPk(requestId)
                
                if(!findRequest) {
                    return resolve({
                        status: "ERR",
                        message: `Request doesn't exists`
                    })
                }
                if(findRequest.receiverID != userID) {
                    return resolve({
                        status: "ERR",
                        message: "UserId not match with receiverID",
                    })
                }
                
                const response = await RequestFriends.update({
                    status: "declined"
                }, {
                    where: {
                        id: requestId
                    }
                })
                resolve({
                    status: "OK",
                    message: `${userID} declined request of ${findRequest.senderID}`,
                })
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    // updateUser(user) {
    //     return new Promise(async (resolve, reject) => {
    //         try {
    //             const {userName, avtUrl, bgrUrl, bio, dob, gender, userID} = user;
                
    //             const userFind = await User.findByPk(userID);
    //             if(!userFind) {
    //                 resolve({
    //                     status: "ERR",
    //                     message: "User not found",
    //                 })
    //             } else {
    //                 // Chỉ lấy các field được truyền vào
    //                 const updateData = {};
    //                 if (userName) updateData.name = userName;
    //                 if (avtUrl) updateData.avatar = avtUrl;
    //                 if (bgrUrl) updateData.background = bgrUrl;
    //                 if (bio) updateData.bio = bio;
    //                 if (dob) updateData.dob = dob;
    //                 if (typeof gender === 'boolean'|| gender === "true" || gender === "false") updateData.gender = gender;

    //                 if (Object.keys(updateData).length === 0) {
    //                     resolve({
    //                         status: "ERR",
    //                         message: "Nothing to update",
    //                     })
    //                 }
                    
    //                 // Cập nhật
    //                 await User.update(updateData, { where: { userID } });
    //                 const userNew = await User.findOne({ where: { userID } });;
    //                 resolve({
    //                     status: "OK",
    //                     message: "Update account successfully",
    //                     userNew
    //                 })
    //             }
    //         } catch(e) {
    //             console.log(e);
    //             reject(e)
    //         }
    //     })
    // }
}

module.exports = new FriendService();