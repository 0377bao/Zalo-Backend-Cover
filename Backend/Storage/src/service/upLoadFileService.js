const { s3 } = require("../utils/aws.helper");
const FILE_TYPE_MATCH = [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp"
]

class UpLoadFileService {
    upLoadImage(file) {
        return new Promise(async (resolve, reject) => {
            try {
                const pathFile = `${new Date().getTime()}-${file.originalname}`;
                if(FILE_TYPE_MATCH.indexOf(file.mimetype) == -1) {
                    throw new Error("mimetype is invalid")
                } else {
                    const upLoadParams = {
                        Bucket: process.env.BUCKET_NAME,
                        Body: file.buffer,
                        Key: pathFile,
                        ContentType: file.mimetype
                    }
                    try {
                        const data = await s3.upload(upLoadParams).promise();
                        console.log("upload successfully");
                        const imageUrl = data.Location;
                        
                        resolve({
                            status: "OK",
                            message: "Upload image successfully",
                            imageUrl: imageUrl
                        })
                    } catch(err) {
                        console.log(err);
                        resolve({
                            status: "ERR",
                            message: "Upload image fail",
                            err
                        })
                    }
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new UpLoadFileService();