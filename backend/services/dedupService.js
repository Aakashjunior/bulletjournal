const sharp = require('sharp');
const Page = require('../models/Page');
const Line = require('../models/Line');
// simple pHash implementation or use a library if preferred. 
// Using blockhash-core as requested in package.json
// But blockhash-core expects image data. Sharp provides raw data.
const blockhash = require('blockhash-core');

function levenshtein(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) { matrix[i] = [i]; }
    for (let j = 0; j <= a.length; j++) { matrix[0][j] = j; }
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) == a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1));
            }
        }
    }
    return matrix[b.length][a.length];
}

function normalized_levenshtein(a, b) {
    if (a.length === 0 && b.length === 0) return 1.0;
    if (a.length === 0 || b.length === 0) return 0.0;
    const dist = levenshtein(a, b);
    const maxLen = Math.max(a.length, b.length);
    return 1.0 - (dist / maxLen);
}

// Intersection over Union
function iou(bbox1, bbox2) {
    // bbox: [x, y, w, h]
    const x1 = Math.max(bbox1[0], bbox2[0]);
    const y1 = Math.max(bbox1[1], bbox2[1]);
    const x2 = Math.min(bbox1[0] + bbox1[2], bbox2[0] + bbox2[2]);
    const y2 = Math.min(bbox1[1] + bbox1[3], bbox2[1] + bbox2[3]);

    if (x2 < x1 || y2 < y1) return 0.0;

    const intersection = (x2 - x1) * (y2 - y1);
    const area1 = bbox1[2] * bbox1[3];
    const area2 = bbox2[2] * bbox2[3];

    return intersection / (area1 + area2 - intersection);
}

// Compute pHash for an image path
async function computePHash(imagePath) {
    try {
        const { data, info } = await sharp(imagePath)
            .resize(32, 32)
            .grayscale()
            .raw()
            .toBuffer({ resolveWithObject: true });

        // blockhash-core usage
        const hash = blockhash.bmvbhash(data, info.width);
        return hash;
        // Note: blockhash.bmvbhash returns a hex string usually.
    } catch (e) {
        console.error("pHash error", e);
        return null;
    }
}

// Hamming distance for hex strings
function hammingDistance(hash1, hash2) {
    if (!hash1 || !hash2 || hash1.length !== hash2.length) return 1000;
    let dist = 0;
    for (let i = 0; i < hash1.length; i++) {
        const v1 = parseInt(hash1[i], 16);
        const v2 = parseInt(hash2[i], 16);
        let x = v1 ^ v2;
        while (x > 0) {
            dist += x & 1;
            x >>= 1;
        }
    }
    return dist;
}

async function findDuplicatePage(newHash) {
    // In a real app with many pages, you'd use a BK-Tree or specialized index.
    // For now, linear scan is fine for prototype.
    if (!newHash) return null;

    const pages = await Page.find({ pHash: { $exists: true } });
    for (const p of pages) {
        const dist = hammingDistance(p.pHash, newHash);
        if (dist < 8) { // Threshold from prompt
            return p;
        }
    }
    return null;
}

// Logic to match and update lines
async function match_and_upsert_lines(pageId, newLines) {
    const existingLines = await Line.find({ pageId });

    const updatedIds = [];
    const insertedIds = [];
    const conflicts = []; // Not strictly creating conflict records, just reporting

    // Simple greedy matching
    // For each new line, find best match in existing lines
    // If multiple new lines match the same existing line, take the best one.

    // We'll track which existing lines have been matched
    const matchedExistingIds = new Set();

    for (const newLine of newLines) {
        let bestMatch = null;
        let bestScore = 0;

        for (const existing of existingLines) {
            if (matchedExistingIds.has(existing._id.toString())) continue;

            const textSim = normalized_levenshtein(existing.normalized_text || '', newLine.normalized_text || '');
            const bboxOverlap = iou(existing.bbox, newLine.bbox);
            const combinedScore = 0.7 * textSim + 0.3 * bboxOverlap;

            if (combinedScore >= 0.8 && combinedScore > bestScore) {
                bestScore = combinedScore;
                bestMatch = existing;
            }
        }

        if (bestMatch) {
            // Update existing
            bestMatch.text = newLine.text;
            bestMatch.normalized_text = newLine.normalized_text;
            bestMatch.symbol = newLine.symbol;
            bestMatch.status = newLine.status; // Update status or keep existing? Prompt says update.
            bestMatch.updatedAt = new Date();
            bestMatch.bbox = newLine.bbox; // Update bbox too? usually yes if rescan

            await bestMatch.save();
            updatedIds.push(bestMatch._id);
            matchedExistingIds.add(bestMatch._id.toString());
        } else {
            // Insert new
            const line = new Line({
                ...newLine,
                pageId: pageId
            });
            await line.save();
            insertedIds.push(line._id);
        }
    }

    return { updated: updatedIds, inserted: insertedIds };
}

module.exports = { computePHash, findDuplicatePage, match_and_upsert_lines };
