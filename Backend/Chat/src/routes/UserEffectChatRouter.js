const express = require("express");
const UserEffectChatController = require("../controller/UserEffectChatController");
const router = express.Router();

router.get("/", (req, res) => {
    res.send("this is chat router")
})

router.post("/create-usereffect-chat", UserEffectChatController.createUserEffectChat)

module.exports = router;