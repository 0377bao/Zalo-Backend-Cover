const express = require("express");
const UserEffectChatController = require("../controller/UserEffectChatController");
const { authUser } = require("../middleware/AuthMiddleware");
const router = express.Router();

router.post("/create-usereffect-chat", UserEffectChatController.createUserEffectChat)
router.post("/update-timeLastRead/:id", authUser, UserEffectChatController.updateTimeLastRedUserEffectChat)

module.exports = router;