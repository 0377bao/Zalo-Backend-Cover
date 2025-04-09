const {SNSClient} = require("@aws-sdk/client-sns")

const sns = new SNSClient({
    region:"ap-southeast-2",
    credentials: {
        accessKeyId: "AKIAS2VS4BZATAGL2XBI",
        secretAccessKey: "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"
    }
})
module.exports = {sns}