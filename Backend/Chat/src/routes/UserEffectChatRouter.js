const express = require("express");
const UserEffectChatController = require("../controller/UserEffectChatController");
const { authUser } = require("../middleware/AuthMiddleware");
const router = express.Router();

router.post("/create-usereffect-chat", UserEffectChatController.createUserEffectChat)
router.post("/update-timeLastRead/:id", authUser, UserEffectChatController.updateTimeLastRedUserEffectChat)
router.post("/pin-chat/:id", authUser, UserEffectChatController.pinChat)
router.post("/unPin-chat/:id", authUser, UserEffectChatController.unPinChat)
router.post("/hidden-chat/:id", authUser, UserEffectChatController.hiddenChat)
router.post("/unHidden-chat/:id", authUser, UserEffectChatController.unHiddenChat)
router.post("/delete-chat/:id", authUser, UserEffectChatController.deleteChat)

module.exports = router;