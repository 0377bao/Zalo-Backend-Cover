const UserService = require("../services/UserService");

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
}

module.exports = new UserController();