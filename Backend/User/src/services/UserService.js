const db = require("../../models/index")
const User = db.User

class UserService {
    getDetailUser(userId) {
        return new Promise(async (resolve, reject) => {
            try {
                const userFind = await User.findByPk(userId);
                if(userFind) {
                    resolve({
                        status: "OK",
                        message: "Find user successfully",
                        data: userFind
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
                    console.log(typeof gender);
                    
                    
                    console.log(updateData);
                    

                    if (Object.keys(updateData).length === 0) {
                        resolve({
                            status: "ERR",
                            message: "Nothing to update",
                        })
                    }
                    console.log(updateData);
                    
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