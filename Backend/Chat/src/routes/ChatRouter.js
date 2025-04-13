const express = require("express");
const ChatController = require("../controller/ChatController");
const router = express.Router();

router.get("/", (req, res) => {
    res.send("this is chat router")
})

router.post("/create-group-chat", ChatController.createGroupChat)

module.exports = router;