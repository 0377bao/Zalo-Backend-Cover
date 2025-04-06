const express = require("express");
const { upload } = require("../middleware/upLoad");
const ImageController = require("../controller/ImageController");
const router = express.Router();

router.get("/", (req, res) => {
    res.json({"Edd": "image"})
})

router.post("/post-image", upload, ImageController.postImage)

module.exports = router