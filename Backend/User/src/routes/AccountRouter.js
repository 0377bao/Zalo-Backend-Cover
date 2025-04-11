const express = require('express');
const AccountController = require('../controllers/AccountController');
const { authUser } = require('../middleware/AuthMiddleware');
const { upload, uploadUpdateUser } = require('../middleware/upLoad');

const router = express.Router();

router.get('/', function (req, res) {
    return res.send("Account");
})
router.post("/sign-up",upload, AccountController.createAccount)
router.post("/send-otp", AccountController.sendOtp)
router.post("/confirm-otp", AccountController.confirmOtp)
router.post("/sign-in", AccountController.loginAccount)
router.post("/refreshToken", AccountController.refreshToken)
router.get("/checkPhoneExists/:phoneCheck", AccountController.checkPhoneExists);
router.get("/generate-qr", AccountController.generateQR);
router.post("/scan-qr", AccountController.scanQR);
router.post("/login-scan-qr", AccountController.loginScanQR);
router.post("/change-password", AccountController.changePassword)
router.post("/change-password-token/:id", authUser, AccountController.changePasswordToken)

module.exports = router;