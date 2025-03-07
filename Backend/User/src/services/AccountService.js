const db = require("../../models/index")
const Account = db.Account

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
                        data: accountFind
                    })
                } else {
                    resolve({
                        status: "OK",
                        message: "Phone number does not exist",
                        data: accountFind
                    })
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new AccountService();