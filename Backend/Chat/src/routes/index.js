const ChatRouter = require("./ChatRouter")
const UserEffectChatRouter = require("./UserEffectChatRouter")
const MessageRouter = require("./MessageRouter")

const router = (app) => {
    app.use("/api/chat", ChatRouter)
    app.use("/api/userEffectChat", UserEffectChatRouter)
    app.use("/api/message", MessageRouter)
}

module.exports = {router}