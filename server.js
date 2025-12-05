const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_TOKEN = process.env.PAGE_TOKEN;

// --- WEBHOOK VERIFY ---
app.get("/webhook", (req, res) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
        return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
});

// --- MESSAGE RECEIVE ---
app.post("/webhook", async (req, res) => {
    const body = req.body;
    
    if (body.object === "page") {
        body.entry.forEach(async entry => {
            const event = entry.messaging[0];

            if (event.message && event.sender.id) {
                const sender = event.sender.id;
                const text = event.message.text;

                // AUTO REPLY
                await sendMessage(sender, `سڵاو! وەنامەکەت گەیشت: ${text}`);
            }
        });

        return res.status(200).send("OK");
    } 
    res.sendStatus(404);
});

// --- SEND MESSAGE FUNCTION ---
async function sendMessage(userId, text) {
    await axios.post(
        `https://graph.facebook.com/v18.0/me/messages?access_token=${PAGE_TOKEN}`,
        {
            recipient: { id: userId },
            message: { text }
        }
    );
}

app.listen(3000, () => console.log("Bot is running on :3000"));
