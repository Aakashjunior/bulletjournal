const symbolMap = require('../utils/symbolMap');

exports.detect = (lines) => {
    return lines.map(line => {
        const text = line.text;

        // Very basic detection based on first char or two
        // 1. Check first char
        const firstChar = text.charAt(0);
        const secondChar = text.length > 1 ? text.charAt(1) : '';

        // Detect symbol from map
        let symbol = 'note';
        let content = text;

        // Check exact match on first char
        if (symbolMap[firstChar]) {
            symbol = symbolMap[firstChar];
            content = text.substring(1).trim();
        }
        // fallback - heuristic for "O " or "X "
        else if (text.toLowerCase().startsWith('o ')) {
            symbol = 'event';
            content = text.substring(2).trim();
        }

        // If content became empty (e.g. line was just "."), restore text but keep symbol
        if (!content) content = text;

        return {
            symbol,
            raw: text,
            content,
            bbox: {
                x: line.bbox.x0,
                y: line.bbox.y0,
                w: line.bbox.x1 - line.bbox.x0,
                h: line.bbox.y1 - line.bbox.y0
            },
            y: line.bbox.y0 // helpful for sorting
        };
    });
};
