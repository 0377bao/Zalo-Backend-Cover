const express = require('express');
const router = express.Router();
const FriendController = require("../controllers/FriendController");
const { authUser } = require('../middleware/AuthMiddleware');
router.get("/", (req, res) => {
    return res.send("Friend")
})
router.post("/requestFriend/:id", authUser, FriendController.requestFriend)
router.post("/declineFriend/:id", authUser, FriendController.declineFriend)
router.post("/acceptFriend/:id", authUser, FriendController.acceptFriend)
router.post("/cancleFriend/:id", authUser, FriendController.cancleRequest)
router.get("/getFriends/:id", FriendController.getFriends)
router.get("/getAllRequest/:id", FriendController.getAllRequest)
router.get("/getRequestBySenderAndReceiver", FriendController.getRequestBySenderAndReceiver)
router.get("/getAllRequestSent/:id", FriendController.getAllRequestSent)
module.exports = router;