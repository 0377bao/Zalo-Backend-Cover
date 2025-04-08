const multer = require("multer");
const storage = multer.memoryStorage({
    destination: function(req, file, cb) {
        cb(null, "/")
    }
})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5
    }
}).single("image");

const uploadUpdateUser = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5
    }
}).fields([
    { name: "avatar", maxCount: 1 },
    { name: "background", maxCount: 1 }
]);

module.exports = {upload, uploadUpdateUser}