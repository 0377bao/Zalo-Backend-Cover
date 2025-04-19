const { s3 } = require("../utils/aws.helper");

class UpLoadFileService {
    upLoadImage(file) {
        return new Promise(async (resolve, reject) => {
            try {
                const pathFile = `${new Date().getTime()}-${file.originalname}`;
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
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
    upLoadFile(file) {
        return new Promise(async (resolve, reject) => {
            try {
                const pathFile = `${new Date().getTime()}-${file.originalname}`;
                const upLoadParams = {
                    Bucket: process.env.BUCKET_NAME,
                    Body: file.buffer,
                    Key: pathFile,
                    ContentType: file.mimetype
                }
                try {
                    const data = await s3.upload(upLoadParams).promise();
                    console.log("upload successfully");
                    const fileUrl = data.Location;
                    
                    resolve({
                        status: "OK",
                        message: "Upload file successfully",
                        fileUrl: fileUrl
                    })
                } catch(err) {
                    console.log(err);
                    resolve({
                        status: "ERR",
                        message: "Upload file fail",
                        err
                    })
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new UpLoadFileService();