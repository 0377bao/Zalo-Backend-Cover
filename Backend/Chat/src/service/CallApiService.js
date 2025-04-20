const { docClient } = require("../utils/aws.hepler");
const USER_SERVICE = process.env.USER_SERVICE;
const axios = require("axios");

const getUserDetailByPhone = async (phone) => {
        try {
            if(!phone) {
                return {
                    status: "ERR",
                    message: "phone is require"
                }
            } else {
                // console.log(`${USER_SERVICE}getDetailUserByPhone/${phone}`);
                
                const userFind = await axios.get(`${USER_SERVICE}user/getDetailUserByPhone/${phone}`);
                if(userFind.data.status != "ERR") {
                    const {dob, gender, background, bio, ...rest} = userFind.data.data;
                    return rest
                } else {
                    return {
                        status: "ERR",
                        message: `Not found user by phone ${phone}`
                    }
                }
            }
        } catch(e) {
            console.log(e);
            return {
                status: "ERR",
                message: e
            }
        }
    }


module.exports = {getUserDetailByPhone};