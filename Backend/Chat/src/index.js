const dotenv = require('dotenv');
const express = require('express');

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();

app.get('/', (req, res) => {
    return res.send(`Hello from ${nameService}`)
})

app.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})