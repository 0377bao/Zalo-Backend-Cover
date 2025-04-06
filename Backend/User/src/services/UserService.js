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
}

module.exports = new UserService();