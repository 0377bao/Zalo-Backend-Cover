const express = require("express");
const MessageController = require("../controller/MessageController");
const { authUser } = require("../middleware/AuthMiddleware");
const router = express.Router();

router.post("/create-message/:id", authUser, MessageController.createMessage)
router.post("/revoke-message/:id", authUser, MessageController.revokeMessage)

module.exports = router;