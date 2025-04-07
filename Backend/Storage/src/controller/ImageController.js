const UpLoadFileService = require("../service/upLoadFileService");

class ImageController {
    // get /getDetailUser/:userId
    async postImage(req, res) {
        try {
            const image = req.file;
            
            if(!image) {
                return res.status(400).json({
                    status: "ERR",
                    message: "Image is require"
                })
            } else {
                const response = await UpLoadFileService.upLoadImage(image);
                
                return res.status(200).json(response);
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
module.exports = new ImageController()