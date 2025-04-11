const db = require("../../models/index")
const bcrypt = require("bcrypt")
const { generateAccessToken, generateRefreshToken } = require("./JwtService")
const UserService = require("./UserService")
const Account = db.Account
const User = db.User

class AccountService {
    checkPhoneExists(phone) {
        return new Promise(async (resolve, reject) => {
            try {
                const accountFind = await Account.findAll({
                    where: {
                        phone,
                    },
                });
                if(accountFind.length !== 0) {
                    resolve({
                        status: "OK",
                        message: "Phone number already exists",
                    })
                } else {
                    resolve({
                        status: "OK",
                        message: "Phone number does not exist",
                    })
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    createAccount(newAccount) {
        return new Promise(async (resolve, reject) => {
            try {
                const {phone, password, userName, avatar, dob, gender} = newAccount;
                
                const accountFind = await Account.findAll({
                    where: {
                        phone,
                    },
                });
                if(accountFind.length !== 0) {
                    resolve({
                        status: "ERR",
                        message: "Phone number already exists",
                    })
                } else {
                    const hash = bcrypt.hashSync(password, 10);
                    const user = await User.create({
                        name: userName,
                        avatar,
                        dob,
                        gender
                    })

                    const accessToken = await generateAccessToken({
                        userID: user.userID,
                        phone
                    })

                    const refreshToken = await generateRefreshToken({
                        userID: user.userID,
                        phone,
                    })
                    
                    const account = await Account.create({
                        phone,
                        password: hash,
                        refreshToken,
                        userID: user.userID
                    })
                    resolve({
                        status: "OK",
                        message: "Create account successfully",
                        accessToken,
                        refreshToken
                    })
                }
            } catch(e) {
                console.log(e);
                reject(e)
            }
        })
    }
    changePassword(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const {phone, password} = data;
                
                const accountFind = await Account.findAll({
                    where: {
                        phone,
                    },
                });
                if(accountFind.length === 0) {
                    resolve({
                        status: "ERR",
                        message: "Phone number doesn't exists",
                    })
                } else {
                    const hash = bcrypt.hashSync(password, 10);

                    const accessToken = await generateAccessToken({
                        userID: accountFind[0].userID,
                        phone
                    })

                    const refreshToken = await generateRefreshToken({
                        userID: accountFind[0].userID,
                        phone,
                    })
                    
                    await Account.update({ password: hash }, {
                        where: { phone }
                    });

                    resolve({
                        status: "OK",
                        message: "Change password for account successfully",
                        accessToken,
                        refreshToken
                    })
                }
            } catch(e) {
                console.log(e);
                reject(e)
            }
        })
    }
    loginAccount(accountLogin) {
        return new Promise(async (resolve, reject) => {
            try {
                const {phone, password} = accountLogin;
                const accountFind = await Account.findAll({
                    where: {
                        phone,
                    },
                });
                if(accountFind.length === 0) {
                    resolve({
                        status: "ERR",
                        message: "Phone number does not exists",
                    })
                } else {
                    const comparePassword = await bcrypt.compare(password, accountFind[0].password)
                    if(!comparePassword) {
                        resolve({
                            status: "ERR",
                            message: "Incorrect password",
                        })
                    } else {
                        const accessToken = await generateAccessToken({
                            userID: accountFind[0].userID,
                            phone
                        })

                        const refreshToken = await generateRefreshToken({
                            userID: accountFind[0].userID,
                            phone
                        })
                        resolve({
                            status: "OK",
                            message: "Login successfully",
                            accessToken,
                            refreshToken
                        })
                    }
                }
            } catch(e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new AccountService();