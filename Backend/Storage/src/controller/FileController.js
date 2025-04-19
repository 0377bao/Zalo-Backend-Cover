const UpLoadFileService = require("../service/upLoadFileService");

class FileController {
    // get /getDetailUser/:userId
    async postFile(req, res) {
        try {
            const file = req.file;
            
            if(!file) {
                return res.status(400).json({
                    status: "ERR",
                    message: "file is require"
                })
            } else {
                const response = await UpLoadFileService.upLoadFile(file);
                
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
module.exports = new FileController()