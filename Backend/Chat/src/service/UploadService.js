const axios  = require("axios")
const FormData = require('form-data');

class UploadService {
    upLoadImage(image) {
        return new Promise(async (resolve, reject) => {
            try {
                if(!image) {
                    resolve({
                        status: "ERR",
                        message: "Image post is require",
                    })
                } else {
                    const form = new FormData();
                    form.append("image", image.buffer, {
                        filename: image.originalname,
                        contentType: image.mimetype
                    });
                    const response = await axios.post(
                        `http://localhost:3000/storage-service/api/image/post-image`,
                        form,
                        {
                            headers: form.getHeaders()
                        }
                    );
                    resolve(response.data)
                }
            } catch (e) {
                console.log(e);
                reject(e)
            }
        })
    }
}

module.exports = new UploadService();