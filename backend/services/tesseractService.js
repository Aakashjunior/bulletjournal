const tesseract = require('tesseract.js');
const { cleanText } = require('./ocrCleanService');

exports.processImage = async (imagePath) => {
    try {
        const { data } = await tesseract.recognize(imagePath, 'eng');

        const lines = data.lines.map(line => ({
            text: cleanText(line.text),
            bbox: line.bbox, // {x0, y0, x1, y1}
            confidence: line.confidence
        })).filter(l => l.text.length > 0);

        return {
            text: data.text,
            lines
        };
    } catch (err) {
        console.error("Tesseract Error:", err);
        throw new Error("OCR Processing Failed");
    }
};
