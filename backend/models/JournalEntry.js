const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema({
    uploadId: { type: String, default: 'manual' },
    symbol: {
        type: String,
        enum: ['task', 'dot', 'completed', 'migrated', 'event', 'priority', 'important', 'question', 'note', 'none', 'progress'],
        default: 'note'
    },
    title: { type: String },
    date: { type: Date, default: Date.now },
    raw: { type: String, required: true },
    content: { type: String, required: true },
    bbox: {
        x: Number,
        y: Number,
        w: Number,
        h: Number
    },
    y: Number, // For sorting by vertical position
    createdAt: { type: Date, default: Date.now }
});

// Text index for search
journalEntrySchema.index({ content: 'text', raw: 'text' });

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
