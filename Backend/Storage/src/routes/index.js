const ImageRouter = require("./ImageRouter")

const router = (app) => {
    app.use("/api/image", ImageRouter)
}

module.exports = router