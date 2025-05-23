const express = require("express");
const MessageController = require("../controller/MessageController");
const { authUser } = require("../middleware/AuthMiddleware");
const router = express.Router();

router.post("/create-message/:id", authUser, MessageController.createMessage)
router.post("/revoke-message/:id", authUser, MessageController.revokeMessage)
router.post("/pin-message/:id", authUser, MessageController.pinMessage)
router.post("/remove-message/:id", authUser, MessageController.removeMessage)
router.post("/unpin-message/:id", authUser, MessageController.unPinMessage)
router.post("/react-message/:id", authUser, MessageController.reactMessage)
router.post("/unreact-message/:id", authUser, MessageController.unReactMessage)
router.post("/get-message/:id", authUser, MessageController.getMessage)
router.post("/search-message/:id", authUser, MessageController.searchMessage)

module.exports = router;