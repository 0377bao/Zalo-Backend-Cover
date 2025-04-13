const ChatRouter = require("./ChatRouter")
const UserEffectChatRouter = require("./UserEffectChatRouter")

const router = (app) => {
    app.use("/api/chat", ChatRouter)
    app.use("/api/userEffectChat", UserEffectChatRouter)
}

module.exports = {router}