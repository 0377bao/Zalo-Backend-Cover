const express = require("express");
const ChatController = require("../controller/ChatController");
const { authUser } = require("../middleware/AuthMiddleware");
const router = express.Router();

router.get("/", (req, res) => {
    res.send("this is chat router")
})

router.post("/create-group-chat", ChatController.createGroupChat)
router.get("/get-group-chat/:phone", ChatController.getGroupChat)
router.get("/getId-group-chat/:userId", ChatController.getIdGroupChat)
router.post("/get-message-chat/:id", authUser, ChatController.getMessageChat)

module.exports = router;