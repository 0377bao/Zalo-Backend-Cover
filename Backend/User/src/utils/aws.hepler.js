const {SNSClient} = require("@aws-sdk/client-sns")

const sns = new SNSClient({
    region:"us-east-1",
    credentials: {
        accessKeyId: "AKIATNVEVXGVXFHVJJMS",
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