const ChatRouter = require("./ChatRouter")

const router = (app) => {
    app.use("/api/chat", ChatRouter)
}

module.exports = {router}