const mongoose = require('mongoose');

const PageSchema = new mongoose.Schema({
    originalFilename: { type: String, required: true },
    filePath: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    pHash: { type: String, index: true }, // Perceptual hash for deduplication
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Page', default: null }, // If this is a re-scan
    status: { type: String, enum: ['queued', 'processing', 'done', 'failed'], default: 'queued' },
    error: String
});

module.exports = mongoose.model('Page', PageSchema);
