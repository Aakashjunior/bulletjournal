const path = require('path');
const tesseractService = require('../services/tesseractService');
const bulletDetectService = require('../services/bulletDetectService');
const JournalEntry = require('../models/JournalEntry');

exports.processUpload = async (req, res, next) => {
    try {
        const { uploadId } = req.params;
        if (!uploadId) throw new Error("Missing uploadId");

        const filePath = path.join(__dirname, '../uploads', uploadId);

        // 1. OCR
        const ocrResult = await tesseractService.processImage(filePath);

        // 2. Detect Bullets
        const entries = bulletDetectService.detect(ocrResult.lines);

        // 3. Save to DB
        const savedEntries = [];
        for (const entry of entries) {
            const newEntry = await JournalEntry.create({
                uploadId,
                ...entry
            });
            savedEntries.push(newEntry);
        }

        // Summary counts
        const summary = savedEntries.reduce((acc, curr) => {
            acc[curr.symbol] = (acc[curr.symbol] || 0) + 1;
            return acc;
        }, {});

        res.json({
            success: true,
            entries: savedEntries,
            summary
        });

    } catch (err) {
        next(err);
    }
};
