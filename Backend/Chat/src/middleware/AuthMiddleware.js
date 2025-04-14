const jwt = require("jsonwebtoken")
const dotenv = require("dotenv")
dotenv.config();

const authUser = async (req, res, next) => {
    try {
        const userID = req.params.id;
        const {phoneSender} = req.body;
        const token = req.headers.token;
        if(token) {
            const accessToken = token.split(" ")[1];
            jwt.verify(accessToken, process.env.ACCESS_TOKEN, (err, user) => {
                if(err) {
                    return res.status(400).json({
                        status: "ERR",
                        message: err
                    })
                } else if(userID != user.payload.userID){
                    return res.status(400).json({
                        status: "ERR",
                        message: "Authentication failed"
                    })
                } else if(phoneSender != user.payload.phone) {
                    return res.status(400).json({
                        status: "ERR",
                        message: "Phone sender not match with phone of token"
                    })
                } else {
                    next();
                }
            })
        } else {
            return res.status(400).json({
                status: "ERR",
                message: "Token is require"
            })
        }
    } catch(e) {
        console.log(e);
        return res.status(400).json({
            status: "ERR",
            message: e
        })
    }
}

module.exports = {authUser}