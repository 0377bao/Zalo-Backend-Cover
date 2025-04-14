const express = require("express");
const UserEffectChatController = require("../controller/UserEffectChatController");
const router = express.Router();

router.post("/create-usereffect-chat", UserEffectChatController.createUserEffectChat)

module.exports = router;