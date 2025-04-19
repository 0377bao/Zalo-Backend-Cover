const multer = require("multer");
const storage = multer.memoryStorage({
    destination: function(req, file, cb) {
        cb(null, "/")
    }
})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 20
    }
}).single("image");

const uploadFile = multer({
    storage: storage,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
}).single("file")

module.exports = {upload, uploadFile}