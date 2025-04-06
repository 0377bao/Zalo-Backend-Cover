const express = require('express');
const UserController = require('../controllers/UserController');
const router = express.Router();
router.get("/", (req, res) => {
    return res.send("User")
})
router.get("/getDetailUser/:userId", UserController.getDetailUser);
module.exports = router;