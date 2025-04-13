const validator = require('validator');
const UploadService = require("../services/UploadService");
const UserService = require('../services/UserService');

class UserController {
    // get /getDetailUser/:userId
    async getDetailUser(req, res) {
        try {
            const {userId} = req.params;
            
            if(!userId) {
                return res.status(400).json({
                    status: "ERR",
                    message: "userId is require"
                })
            } else {
                const response = await UserService.getDetailUser(userId);
                return res.status(200).json(response)
            }
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // get /getDetailUserByPhone/:phone
    async getDetailUserByPhone(req, res) {
        try {
            const {phone} = req.params;
            
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "phone is require"
                })
            } else {
                const response = await UserService.getDetailUserByPhone(phone);
                return res.status(200).json(response)
            }
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // post /update
    async updateUser(req, res) {
        try {
            const userID = req.params.id;
            const {userName, gender, dob, bio} = req.body;
            let avtUrl;
            let bgrUrl;
            let avatarFile;
            let backgroundFile;
            if(req.files) {
                avatarFile = req.files['avatar']?.[0];
                backgroundFile = req.files['background']?.[0];
            }
            if (!typeof gender === 'boolean' && !gender === "true" && !gender === "false") {
                return res.status(400).json({
                    status: "ERR", 
                    message: "Gender is not boolean"
                })
            }
            if(dob) {
                const isValidDate = (dateStr) => {
                    const date = new Date(dateStr);
                    return !isNaN(date.getTime());
                };
                if (!isValidDate(dob)) {
                    return res.status(400).json({
                        status: "ERR",
                        message: "Dob invalid"
                    })
                }
                // So sánh với ngày hiện tại
                const now = new Date();
                const inputDate = new Date(dob);
    
                if (inputDate > now) {
                    return res.status(400).json({
                        status: "ERR",
                        message: "Dob cannot be greater than current date"
                    })
                }
            }
            if(userName) {
                if (!validator.isLength(userName, { min: 3, max: 30 })) {
                    return res.status(400).json({
                        status: "ERR",
                        message: "Tên phải từ 3 đến 30 ký tự"
                    })
                }
                if (!/^[\p{L}\s]+$/u.test(userName)) {
                    return res.status(400).json({
                        status: "ERR",
                        message: "Tên chỉ được chứa chữ và khoảng trắng"
                    })
                }
            }
            if(avatarFile) {
                const responseAvt = await UploadService.upLoadImage(avatarFile);
                if(responseAvt.status === "OK") {
                    avtUrl = responseAvt.imageUrl;
                } else {
                    avtUrl = process.env.AVATAR_DEFAULT;
                }
            }
            if(backgroundFile) {
                const responseBgr = await UploadService.upLoadImage(backgroundFile);
                if(responseBgr.status === "OK") {
                    bgrUrl = responseBgr.imageUrl;
                } else {
                    bgrUrl = process.env.AVATAR_DEFAULT;
                }
            }
            
            const response = await UserService.updateUser({...req.body, avtUrl,bgrUrl, userID});
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
}

module.exports = new UserController();