const {SNSClient} = require("@aws-sdk/client-sns")

const sns = new SNSClient({
    region:process.env.REGION,
    credentials: {
        accessKeyId: process.env.ACCESS_KEY,
        secretAccessKey: process.env.SECRET_KEY
    }
})
module.exports = {sns}