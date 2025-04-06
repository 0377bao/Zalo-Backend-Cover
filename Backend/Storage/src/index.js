const dotenv = require('dotenv');
const express = require('express');
const cors = require("cors");
const router = require('./routes');
const bodyParser = require("body-parser")

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();
// Parser data from tag form
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

router(app);

app.get('/', (req, res) => {
    return res.send(`Hello from ${nameService}`)
})

app.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})