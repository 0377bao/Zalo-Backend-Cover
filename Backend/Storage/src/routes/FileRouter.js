const express = require("express");
const { uploadFile } = require("../middleware/upLoad");
const FileController = require("../controller/FileController");
const router = express.Router();

router.post("/post-file", uploadFile, FileController.postFile)

module.exports = router