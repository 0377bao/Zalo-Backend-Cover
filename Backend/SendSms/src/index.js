const dotenv = require('dotenv');
const express = require('express');
const twilio = require("twilio");
const bodyParser = require('body-parser');

const accountSid = "ACf8e2abdc8b552c0748cb0d96284b5073"
const authToken = "7cdd560ceb77e4205376272f4faae652"
const client = twilio(accountSid, authToken);

dotenv.config();

const port = process.env.PORT;
const nameService = process.env.NAME_SERVICE

const app = express();
// Parser data from tag form
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.get('/', (req, res) => {
    return res.send(`Hello from ${nameService}`)
})

app.post("/send-sms", (req, res) => {
    const {to, body} = req.body;
    
    client.messages.create({
        body,
        to,
        from: "19067294324"
    })
    .then(() => {
        res.status(200).json({message: "SMS send successfully"})
    })
    .catch((err) => {
        console.log(err);
        res.status(500).json({err})
    })
})

app.listen(port, () => {
    console.log(`${nameService} listening on ${port}`)
})