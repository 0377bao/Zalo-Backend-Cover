const AccountService = require("../services/AccountService");
const validator = require('validator');
const passwordValidator = require('password-validator');
const { refreshToken, generateAccessToken, generateRefreshToken } = require("../services/JwtService");
const jwt = require("jsonwebtoken");
const UserService = require("../services/UserService");
const UploadService = require("../services/UploadService");
const { sns } = require("../utils/aws.hepler");
const { PublishCommand } = require("@aws-sdk/client-sns")
const sessions = {};
const otps= {};
const otpsChangePassword = {}

class AccountController {
    // get /checkPhoneExists/:phoneCheck
    async checkPhoneExists(req, res) {
        try {
            const {phoneCheck} = req.params;
            
            if(!phoneCheck) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is require"
                })
            } else {
                const response = await AccountService.checkPhoneExists(phoneCheck);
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
    // post /sign-up
    async createAccount(req, res) {
        try {
            const {phone, password, confirmPassword, userName, gender, dob} = req.body;
            const image = req.file;
            // schema cho mật khẩu
            var schema = new passwordValidator();
            schema
                .is().min(8, "Mật khẩu phải tối thiểu 8 kí tự")                               
                .is().max(32, "Mật khẩu tối đa thiểu 32 kí tự")                                  
                .has().lowercase(1, "Mật khẩu phải chứa kí tự viết thường")                             
                .has().uppercase(1, "Mật khẩu phải chứa kí tự viết hoa")                              
                .has().digits(1, "Mật khẩu phải chứa kí tự số")
                .has().symbols(1, "Mật khẩu phải chứa kí tự đặc biệt")                           
                .has().not().spaces(1, "Mật khẩu không được chứa khoảng trắng")                           
                .is().not().oneOf(['Passw0rd', 'Password123', "12345678"], "Mật khẩu quá yếu"); 
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is require"
                })
            }
            if(!password) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Password is require"
                })
            }
            if(!userName) {
                return res.status(400).json({
                    status: "ERR",
                    message: "UserName is require"
                })
            }
            if(!confirmPassword) {
                return res.status(400).json({
                    status: "ERR",
                    message: "ConfirmPassword is require"
                })
            }
            if(!validator.isMobilePhone(phone, 'vi-VN')) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is not a phone number"
                })
            }
            if(!image) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Avatar is require"
                })
            }
            if (!typeof gender === 'boolean') {
                return res.status(400).json({
                    status: "ERR",
                    message: "Gender is not boolean"
                })
            }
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
            const checkPassword = schema.validate(password, {details: true});
            if(checkPassword[0]) {
                return res.status(400).json({
                    status: "ERR",
                    message: checkPassword[0].message
                })
            }
            if(password !== confirmPassword) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Xác nhận mật khẩu không khớp"
                })
            }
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
            const responseUploadAvt = await UploadService.upLoadImage(image);
            
            let avatar;
            if(responseUploadAvt.status === "OK") {
                avatar = responseUploadAvt.imageUrl;
            } else {
                avatar = process.env.AVATAR_DEFAULT;
            }
            
            const response = await AccountService.createAccount({...req.body, avatar});
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    // post /change-password
    async changePassword(req, res) {
        try {
            const {phone, password, confirmPassword, otp} = req.body;
            
            if(!otpsChangePassword[phone]) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Otp change password not found or expired"
                })
            }
            if(otpsChangePassword[phone] != otp) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Wrong otp change password"
                })
            }
            // schema cho mật khẩu
            var schema = new passwordValidator();
            schema
                .is().min(8, "Mật khẩu phải tối thiểu 8 kí tự")                               
                .is().max(32, "Mật khẩu tối đa thiểu 32 kí tự")                                  
                .has().lowercase(1, "Mật khẩu phải chứa kí tự viết thường")                             
                .has().uppercase(1, "Mật khẩu phải chứa kí tự viết hoa")                              
                .has().digits(1, "Mật khẩu phải chứa kí tự số")
                .has().symbols(1, "Mật khẩu phải chứa kí tự đặc biệt")                           
                .has().not().spaces(1, "Mật khẩu không được chứa khoảng trắng")                           
                .is().not().oneOf(['Passw0rd', 'Password123', "12345678"], "Mật khẩu quá yếu"); 
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is require"
                })
            }
            if(!password) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Password is require"
                })
            }
            if(!confirmPassword) {
                return res.status(400).json({
                    status: "ERR",
                    message: "ConfirmPassword is require"
                })
            }
            const checkPassword = schema.validate(password, {details: true});
            if(checkPassword[0]) {
                return res.status(400).json({
                    status: "ERR",
                    message: checkPassword[0].message
                })
            }
            if(password !== confirmPassword) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Xác nhận mật khẩu không khớp"
                })
            }
            const response = await AccountService.changePassword({...req.body});
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    // post /change-password-token/:id
    async changePasswordToken(req, res) {
        try {
            const {phone, password, confirmPassword} = req.body;
            // schema cho mật khẩu
            var schema = new passwordValidator();
            schema
                .is().min(8, "Mật khẩu phải tối thiểu 8 kí tự")                               
                .is().max(32, "Mật khẩu tối đa thiểu 32 kí tự")                                  
                .has().lowercase(1, "Mật khẩu phải chứa kí tự viết thường")                             
                .has().uppercase(1, "Mật khẩu phải chứa kí tự viết hoa")                              
                .has().digits(1, "Mật khẩu phải chứa kí tự số")
                .has().symbols(1, "Mật khẩu phải chứa kí tự đặc biệt")                           
                .has().not().spaces(1, "Mật khẩu không được chứa khoảng trắng")                           
                .is().not().oneOf(['Passw0rd', 'Password123', "12345678"], "Mật khẩu quá yếu"); 
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is require"
                })
            }
            if(!password) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Password is require"
                })
            }
            if(!confirmPassword) {
                return res.status(400).json({
                    status: "ERR",
                    message: "ConfirmPassword is require"
                })
            }
            const checkPassword = schema.validate(password, {details: true});
            if(checkPassword[0]) {
                return res.status(400).json({
                    status: "ERR",
                    message: checkPassword[0].message
                })
            }
            if(password !== confirmPassword) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Xác nhận mật khẩu không khớp"
                })
            }
            const response = await AccountService.changePassword({...req.body});
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    // post /sign-in
    async loginAccount(req, res) {
        try {
            const {phone, password} = req.body;
            
            if(!phone || !password) {
                res.status(404).json({
                    status: "ERR",
                    message: "Phone and password is require"
                })
            }
            const response = await AccountService.loginAccount(req.body);
            return res.status(200).json(response)
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    // post /refreshToken
    async refreshToken(req, res) {
        try {
            const token = req.headers.token;
            if(token) {
                const response = await refreshToken(token);
                return res.status(200).json(response)
            } else {
                return res.status(400).json({
                    status: "ERR",
                    message: "Authentication failed"
                })
            }
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    async generateQR(req, res) {
        try {
            const sessionId = Math.random().toString(36).substr(2, 9);
            sessions[sessionId] = { status: "pending" };
            
            return res.status(200).json({ 
                status: "OK",
                message: "GenerateQR successfully",
                sessionId
             });
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    // post /send-otp
    async sendOtp(req, res) {
        try {
            const {toPhone} = req.body;
            const convertPhoneToVn = "+84" + toPhone.slice(1);
            
            if(!toPhone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is require"
                })
            } else {
                const otp = Math.floor(100000 + Math.random() * 900000).toString();
                otps[toPhone] = { status: "pending", otp };

                const params = {
                    Message: `Your OTP code is: ${otp}`,
                    PhoneNumber: convertPhoneToVn,
                    MessageAttributes: {
                        "AWS.SNS.SMS.SenderID": {
                            "DataType": "String",
                            "StringValue": "String"
                        }
                    }
                };
                // Hủy otp sau 5 phút
                setTimeout(() => {
                    if (otps[toPhone] && otps[toPhone].status === "pending") {
                        delete otps[toPhone];
                        req.io.emit(`otp-expired-${toPhone}`, { message: "otp expired" });
                    }
                }, 5 * 60 * 1000);
                const command = new PublishCommand(params);
                const message = await sns.send(command);
                
                return res.status(200).json({ status: "OK", message: "Send otp successfully", messageData: message});
            }
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    // post /confirm-otp
    async confirmOtp(req, res) {
        try {
            const {phone, otp} = req.body;
            
            if(!phone) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Phone is require"
                })
            } 
            if (!otp) {
                return res.status(400).json({
                    status: "ERR",
                    message: "otp is require"
                })
            } 
            if(!otps[phone]) {
                return res.status(404).json({  
                    status: "ERR",
                    message: "Otp not found or expired"
                })
            }
            
            if(otps[phone].otp != otp) {
                return res.status(404).json({  
                    status: "ERR",
                    message: "Wrong otp"
                })
            }
            delete otps[phone];
            const otpChangePassword = Math.floor(100000 + Math.random() * 900000).toString();
            otpsChangePassword[phone] = otpChangePassword;
            return res.status(200).json({ status: "OK", message: "Confirm otp successfully", otpChangePassword });
        } catch(e) {
            console.log(e);
            return res.status(404).json({
                status: "ERR",
                message: e
            })
        }
    }
    async scanQR(req, res) {
        try {
            const { sessionId, userId } = req.body;
            if (!sessionId || !userId) return res.status(400).json({ 
                status: "ERR",
                message: "sessionId and userId is require"
            });

            if (!sessions[sessionId]) return res.status(404).json({  
                status: "ERR",
                message: "Session not found or expired"
            });
            // Hủy session sau 2 phút nếu không quét
            setTimeout(() => {
                if (sessions[sessionId] && sessions[sessionId].status === "pending") {
                    delete sessions[sessionId];
                    req.io.emit(`session-expired-${sessionId}`, { message: "Session expired" });
                }
            }, 0.5 * 60 * 1000);
            const user = await UserService.getDetailUser(userId);

            req.io.emit(`scan-success-${sessionId}`, {user: user.data});

            res.json({ status: "OK", message: "ScanQR successfully" });
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
    async loginScanQR(req, res) {
        try {
            const { sessionId } = req.body;
            let token = req.headers.token;
            if (!sessionId || !token) return res.status(400).json({ 
                status: "ERR",
                message: "sessionId and token is require"
            });
            token = token.split(" ")[1];
            jwt.verify(token, process.env.ACCESS_TOKEN, async (err, user) => {
                if (err) return res.status(403).json({ 
                    status: "ERR",
                    message: "Invalid token"
                });

                if (!sessions[sessionId]) return res.status(404).json({  
                    status: "ERR",
                    message: "Session not found or expired"
                });

                sessions[sessionId] = { status: "authenticated", user };
                const accessToken = await generateAccessToken({...user.payload});
                const refreshToken = await generateRefreshToken({...user.payload});

                req.io.emit(`login-success-${sessionId}`, { 
                    accessToken,
                    refreshToken,
                });

                res.json({ status: "OK", message: "Sign in successfully" });
            });
        } catch(e) {
            console.log(e);
            res.status(404).json(e)
        }
    }
}

module.exports = new AccountController();