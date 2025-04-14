const FriendService = require('../services/FriendService');

class FriendController {
    // post /requestFriend
    async requestFriend(req, res) {
        try {
            const id = req.params.id;
            const {receiverID} = req.body;
            console.log(receiverID);
            
            
            if(!receiverID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "receiverID is require"
                })
            } else {
                const response = await FriendService.requestFriend({senderID: id, receiverID});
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
    // post /acceptFriend
    async acceptFriend(req, res) {
        try {
            const id = req.params.id;
            const {requestId} = req.body;
            if(!requestId) {
                return res.status(400).json({
                    status: "ERR",
                    message: "requestId is require"
                })
            } else {
                const response = await FriendService.acceptFriend({userID: id, requestId});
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
    // post /cancleRequest
    async cancleRequest(req, res) {
        try {
            const id = req.params.id;
            const {requestId} = req.body;
            if(!requestId) {
                return res.status(400).json({
                    status: "ERR",
                    message: "requestId is require"
                })
            } else {
                const response = await FriendService.cancleRequest({userID: id, requestId});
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
    // post /declineFriend
    async declineFriend(req, res) {
        try {
            const id = req.params.id;
            const {requestId} = req.body;
            if(!requestId) {
                return res.status(400).json({
                    status: "ERR",
                    message: "requestId is require"
                })
            } else {
                const response = await FriendService.declineFriend({userID: id, requestId});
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
    // get /getFriends
    async getFriends(req, res) {
        try {
            const userID = req.params.id;
            if(!userID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "userID is require"
                })
            } else {
                const response = await FriendService.getFriends({userID});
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
    // get /getAllRequest
    async getAllRequest(req, res) {
        try {
            const userID = req.params.id;
            if(!userID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "userID is require"
                })
            } else {
                const response = await FriendService.getAllRequest({userID});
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
    // get /getAllRequest
    async getRequestBySenderAndReceiver(req, res) {
        try {
            const {user1, user2} = req.query;
            
            if(!user1 || !user2) {
                return res.status(400).json({
                    status: "ERR",
                    message: "user1 and user2 is require"
                })
            } else {
                const response = await FriendService.getRequestBySenderAndReceiver({user1, user2});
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
    // get /getAllRequestSent
    async getAllRequestSent(req, res) {
        try {
            const userID = req.params.id;
            if(!userID) {
                return res.status(400).json({
                    status: "ERR",
                    message: "userID is require"
                })
            } else {
                const response = await FriendService.getAllRequestSent({userID});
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

module.exports = new FriendController();