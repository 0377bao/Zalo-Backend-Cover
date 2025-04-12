const dotenv = require('dotenv');
const express = require('express');
const { router } = require('./routes');
const bodyParser = require("body-parser")
const cors = require("cors")
const { Server } = require("socket.io");
const http = require("http");
const initSocket = require('./socket');

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
// Parser data from tag form
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

initSocket(io);

//add io to middleware
app.use((req, res, next) => {
    req.io = io;
    next();
  });

app.get('/', (req, res) => {
    return res.send(`Hello from ${nameService}`)
})

router(app);

server.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})