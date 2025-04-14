const { where } = require("sequelize");
const db = require("../../models/index")
const User = db.User
const Account = db.Account

class UserService {
    getDetailUser(userId) {
        return new Promise(async (resolve, reject) => {
            try {
                const userFind = await User.findByPk(userId);
                const accountFind = await Account.findAll({
                    where: {
                        userID: userFind.userID
                    }
                });
                if(userFind) {
                    resolve({
                        status: "OK",
                        message: "Find user successfully",
                        data: {...userFind.dataValues, phone: accountFind[0].phone}
                    })
                } else {
                    resolve({
                        status: "ERR",
                        message: "User does not exist",
                    })
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    getDetailUserByPhone(phone) {
        return new Promise(async (resolve, reject) => {
            try {
                const accountFind = await Account.findAll({
                    where: {
                        phone
                    }
                });
                
                
                if(accountFind.length === 0) {
                    return resolve({
                        status: "ERR",
                        message: "Phone doesn't exists",
                    })
                } else {
                    const userFind = await User.findAll({
                        where: {
                            userID: accountFind[0].userID
                        }
                    })
                    resolve({
                        status: "OK",
                        message: "Find user successfully",
                        data: {...userFind[0].dataValues, phone}
                    })
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    updateUser(user) {
        return new Promise(async (resolve, reject) => {
            try {
                const {userName, avtUrl, bgrUrl, bio, dob, gender, userID} = user;
                
                const userFind = await User.findByPk(userID);
                if(!userFind) {
                    resolve({
                        status: "ERR",
                        message: "User not found",
                    })
                } else {
                    // Chỉ lấy các field được truyền vào
                    const updateData = {};
                    if (userName) updateData.name = userName;
                    if (avtUrl) updateData.avatar = avtUrl;
                    if (bgrUrl) updateData.background = bgrUrl;
                    if (bio) updateData.bio = bio;
                    if (dob) updateData.dob = dob;
                    if (typeof gender === 'boolean'|| gender === "true" || gender === "false") updateData.gender = gender;

                    if (Object.keys(updateData).length === 0) {
                        resolve({
                            status: "ERR",
                            message: "Nothing to update",
                        })
                    }
                    
                    // Cập nhật
                    await User.update(updateData, { where: { userID } });
                    const userNew = await User.findOne({ where: { userID } });;
                    resolve({
                        status: "OK",
                        message: "Update account successfully",
                        userNew
                    })
                }
            } catch(e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new UserService();