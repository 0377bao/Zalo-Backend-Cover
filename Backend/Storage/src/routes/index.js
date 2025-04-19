const ImageRouter = require("./ImageRouter")
const FileRouter = require("./FileRouter")

const router = (app) => {
    app.use("/api/image", ImageRouter)
    app.use("/api/file", FileRouter)
}

module.exports = router