const express = require('express');
const router = express.Router();

const upload = require('../middleware/upload');
const uploadController = require('../controllers/uploadController');
const processController = require('../controllers/processController');
const journalController = require('../controllers/journalController');

// Upload
router.post('/upload', upload.single('file'), uploadController.handleUpload);

// Process
router.post('/process/:uploadId', processController.processUpload);

// Journal
router.post('/journal', journalController.createEntry);
router.get('/journal/grouped', journalController.getGroupedEntries);
router.get('/journal/search', journalController.searchEntries); // Unified search/list
router.get('/journal/:id', journalController.getEntryById);
router.put('/journal/:id', journalController.updateEntry);
router.delete('/journal/:id', journalController.deleteEntry);

module.exports = router;
