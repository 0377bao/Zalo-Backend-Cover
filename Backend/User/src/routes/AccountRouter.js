const express = require('express');
const AccountController = require('../controllers/AccountController');

const router = express.Router();

router.get('/', function (req, res) {
    return res.send("Account");
})

router.get("/checkPhoneExists/:phoneCheck", AccountController.checkPhoneExists);

module.exports = router;