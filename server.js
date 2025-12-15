const express = require('express');
const multer = require('multer');
const { google } = require('googleapis');
const fs = require('fs');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());

// YAHAN CHANGE KIYA HAI: Ab hum variables environment se lenge
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REFRESH_TOKEN = process.env.REFRESH_TOKEN;

// Setup Upload Storage (Temp folder fix for Render)
const upload = multer({ dest: '/tmp/' }); // Render par 'tmp' folder use hota hai

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET);
oauth2Client.setCredentials({ refresh_token: REFRESH_TOKEN });

const youtube = google.youtube({ version: 'v3', auth: oauth2Client });

app.get('/', (req, res) => {
    res.send('Dealer Backend is Running! 🚀');
});

app.post('/upload-video', upload.single('video'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).send('No video file found.');
        
        console.log("File received:", req.file.path);

        const response = await youtube.videos.insert({
            part: 'snippet,status',
            requestBody: {
                snippet: {
                    title: req.body.title || "New Property Listing",
                    description: "Uploaded via Dealer Panel",
                },
                status: { privacyStatus: 'unlisted' }
            },
            media: {
                body: fs.createReadStream(req.file.path)
            }
        });

        fs.unlinkSync(req.file.path); // Cleanup

        res.json({
            success: true,
            url: `https://www.youtube.com/embed/${response.data.id}`
        });

    } catch (error) {
        console.error("Upload Error:", error);
        res.status(500).json({ error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));