const express = require("express")
const router = express.Router();

router.get("/", (req, res) => {
    res.json({"Edd": "image"})
})

module.exports = router