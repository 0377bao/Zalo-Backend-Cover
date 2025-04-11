const {SNSClient} = require("@aws-sdk/client-sns")

const sns = new SNSClient({
    region:"ap-southeast-2",
    credentials: {
        accessKeyId: "AKIAS2VS4BZATAGL2XBI",
        secretAccessKey: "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"
    }
})

// const sns = new SNSClient({
//     region:"us-east-1",
//     credentials: {
//         accessKeyId: "AKIATNVEVXGVZT7JFDR3",
//         secretAccessKey: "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"
//     }
// })
module.exports = {sns}