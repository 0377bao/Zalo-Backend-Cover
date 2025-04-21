const express = require("express");
const ChatController = require("../controller/ChatController");
const { authUser } = require("../middleware/AuthMiddleware");
const router = express.Router();

router.get("/", (req, res) => {
    res.send("this is chat router")
})

router.post("/create-group-chat", ChatController.createGroupChat)
router.post("/update-avatar-chat/:id", authUser, ChatController.updateAvatarChat)
router.post("/update-name-chat/:id", authUser, ChatController.updateNameChat)
router.post("/update-background-chat/:id", authUser, ChatController.updateBackgroundChat)
router.post("/update-type-chat/:id", authUser, ChatController.updateTypeChat)
router.get("/get-group-chat/:phone", ChatController.getGroupChat)
router.get("/get-group-chat-byID/:chatID", ChatController.getGroupChatByID)
router.get("/getId-group-chat/:userId", ChatController.getIdGroupChat)
router.post("/get-message-chat/:id", authUser, ChatController.getMessageChat)
router.post("/add-member/:id", authUser, ChatController.addMemberChat)
router.post("/add-member-approval/:id", authUser, ChatController.addMemberApprovalChat)
router.post("/approval-member/:id", authUser, ChatController.approvalMemberChat)
router.post("/delete-member/:id", authUser, ChatController.deleteMemberChat)
router.post("/leave-chat/:id", authUser, ChatController.leaveChat)
router.post("/switch-leader/:id", authUser, ChatController.switchLeader)
router.post("/delete-chat/:id", authUser, ChatController.deleteChat)

module.exports = router;