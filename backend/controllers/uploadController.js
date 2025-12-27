exports.handleUpload = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    // We generated a unique filename in middleware/upload.js
    res.json({
        success: true,
        uploadId: req.file.filename, // Using filename as ID for simplicity
        filename: req.file.filename,
        path: req.file.path
    });
};
