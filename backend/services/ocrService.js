const { processImage } = require('./tesseractService');
const { parseLine } = require('./detectSymbolService');

async function extract_bujo_elements(imagePath) {
  try {
    // 1. Raw OCR via Facade
    const rawTesseractLines = await processImage(imagePath);

    const results = [];

    // 2. Parse and Workflow via Helper
    rawTesseractLines.forEach((line, index) => {
      const lineText = line.text.trim();
      if (!lineText) return;

      const parsed = parseLine(lineText);
      if (!parsed) return;

      // Add structural IDs for frontend
      results.push({
        _id: `l_${index}_${Date.now()} `, // Temporary ID
        line_id: `l_${index} `,
        bbox: [line.bbox.x0, line.bbox.y0, line.bbox.x1 - line.bbox.x0, line.bbox.y1 - line.bbox.y0],
        ...parsed,
        ocr_confidence: line.confidence
      });
    });

    return results;

  } catch (error) {
    console.error("OCR Workflow Error:", error);
    throw error;
  }
}

module.exports = { extract_bujo_elements };
