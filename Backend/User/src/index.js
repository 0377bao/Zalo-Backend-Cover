const dotenv = require('dotenv');
const express = require('express');
const router = require('./routes');
const bodyParser = require("body-parser")

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();
// Parser data from tag form
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

//start router
router(app);

app.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})