require('dotenv').config();
const mongoose = require('mongoose');
const JournalEntry = require('../models/JournalEntry');

const seedData = [
    { "_id": "6757f9c0e5b0a1b2c3d4e5f0", "uploadId": "u1", "symbol": "dot", "raw": "• Buy Milk", "content": "Buy Milk", "createdAt": "2025-12-10T09:00:00.000Z" },
    { "_id": "6757f9c0e5b0a1b2c3d4e5f1", "uploadId": "u1", "symbol": "completed", "raw": "✗ Finish homework", "content": "Finish homework", "createdAt": "2025-12-10T10:00:00.000Z" },
    { "_id": "6757f9c0e5b0a1b2c3d4e5f2", "uploadId": "u1", "symbol": "task", "raw": "1 clean the room", "content": "Clean the room", "createdAt": "2025-12-10T11:00:00.000Z" },
    { "_id": "6757f9c0e5b0a1b2c3d4e5f3", "uploadId": "u1", "symbol": "task", "raw": "- Meeting at 5pm", "content": "Meeting at 5pm", "createdAt": "2025-12-10T12:00:00.000Z" },
    { "_id": "6757f9c0e5b0a1b2c3d4e5f4", "uploadId": "u1", "symbol": "event", "raw": "o Birthday event completed", "content": "Birthday event completed", "createdAt": "2025-12-10T13:00:00.000Z" },
    { "_id": "6757f9c0e5b0a1b2c3d4e5f5", "uploadId": "u1", "symbol": "note", "raw": "Note: Today was productive.", "content": "Today was productive.", "createdAt": "2025-12-10T14:00:00.000Z" }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Clear existing (optional, maybe just upsert?)
        // await JournalEntry.deleteMany({});

        for (const entry of seedData) {
            // Upsert to avoid duplicates if run multiple times
            await JournalEntry.findByIdAndUpdate(entry._id, entry, { upsert: true, new: true });
        }

        console.log('Database Seeded Successfully');
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.disconnect();
    }
};

seedDB();
