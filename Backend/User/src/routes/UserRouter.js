const express = require('express');
const UserController = require('../controllers/UserController');
const { uploadUpdateUser } = require('../middleware/upLoad');
const { authUser } = require('../middleware/AuthMiddleware');
const router = express.Router();
router.get("/", (req, res) => {
    return res.send("User")
})
router.get("/getDetailUser/:userId", UserController.getDetailUser);
router.get("/getDetailUserByPhone/:phone", UserController.getDetailUserByPhone);
router.post("/update/:id",authUser, uploadUpdateUser, UserController.updateUser)
module.exports = router;