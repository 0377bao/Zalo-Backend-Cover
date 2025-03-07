const dotenv = require('dotenv');
const express = require('express');
const {createProxyMiddleware} = require('http-proxy-middleware')

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();

const configPathGateway = (namePath, targetPath) => {
    const pathRewrite = {};
    namePath = `^${namePath}`;
    pathRewrite[namePath] = "";
    
    app.use(namePath, createProxyMiddleware({
        target: targetPath,
        pathRewrite: pathRewrite
    }))
}

// http://127.0.0.1:3000/user-service => http://127.0.0.1:3001/
configPathGateway("/user-service", "http://127.0.0.1:3001/")
// http://127.0.0.1:3000/chat-service => http://127.0.0.1:3002/
configPathGateway("/chat-service", "http://127.0.0.1:3002/")
// http://127.0.0.1:3000/call-service => http://127.0.0.1:3003/
configPathGateway("/call-service", "http://127.0.0.1:3003/")
// http://127.0.0.1:3000/notification-service => http://127.0.0.1:3004/
configPathGateway("/notification-service", "http://127.0.0.1:3004/")
// http://127.0.0.1:3000/newfeed-service => http://127.0.0.1:3005/
configPathGateway("/newfeed-service", "http://127.0.0.1:3005/")
// http://127.0.0.1:3000/storage-service => http://127.0.0.1:3006/
configPathGateway("/storage-service", "http://127.0.0.1:3006/")
app.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})