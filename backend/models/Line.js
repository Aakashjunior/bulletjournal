const mongoose = require('mongoose');

const LineSchema = new mongoose.Schema({
    pageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Page', required: true, index: true },
    line_id: String, // from OCR "p1_l1"
    bbox: [Number], // [x, y, w, h]
    text: String, // Display text
    normalized_text: { type: String, index: true },
    symbol: String, // ., O, X, /, none
    type: { type: String, enum: ['task', 'event', 'note'] },
    status: { type: String, enum: ['open', 'completed', 'in-progress', 'scheduled', 'none'] },
    ocr_confidence: Number,
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Line', LineSchema);
