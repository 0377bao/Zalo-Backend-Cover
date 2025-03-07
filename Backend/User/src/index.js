const dotenv = require('dotenv');
const express = require('express');
const router = require('./routes');

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();

//start router
router(app);

app.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})