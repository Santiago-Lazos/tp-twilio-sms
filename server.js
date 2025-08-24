const express = require("express");
const bodyParser = require("body-parser");
const twilio = require("twilio");
require("dotenv").config(); 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

app.get("/", (req, res) => {
  res.send("Servidor Express funcionando!");
});

app.post("/send-sms", async (req, res) => {
  const { to, message } = req.body;

  try {
    const sms = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER, 
      to: to, 
      statusCallback: "https://000caa6476d7.ngrok-free.app/webhook" 
    });

    res.json({ success: true, sid: sms.sid });
  } catch (error) {
    console.error("Error enviando SMS:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post("/webhook", (req, res) => {
  const event = req.body;

  console.log("Evento recibido desde Twilio:", event);

  res.status(200).send("Evento recibido");
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
