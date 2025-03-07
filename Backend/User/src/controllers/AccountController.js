const AccountService = require("../services/AccountService");

class AccountController {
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
}

module.exports = new AccountController();