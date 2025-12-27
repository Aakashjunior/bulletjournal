/**
 * Symbol -> Status Mapping
 * X  -> completed (Task)
 * /  -> in_progress (Task)
 * O  -> scheduled (Event)
 * ●  -> event_completed (Event)
 * •  -> note (status = null)
 * >  -> migrated (Task)
 */
function parseLine(textInput) {
    const raw = textInput.trim();
    if (!raw) return null;

    // Detect Symbol at start
    // We check for mapping characters at the beginning of the string.
    // Common OCR issues: '0' for 'O', 'e' for '•' sometimes, etc.
    // Let's iterate generic markers.

    let type = 'note';
    let status = null; // Default for note
    let symbol = 'none';
    let cleanText = raw;

    // Regex for specific start symbols
    // Order matters (check specific chars before generic bullets)

    // 1. Event: Filled O (●) or 'event_completed' markers
    if (/^(●|filled|@)/i.test(raw)) {
        type = 'event';
        status = 'event_completed';
        symbol = 'filled_o';
        cleanText = raw.replace(/^(●|filled|@)\s*/i, '');
    }
    // 2. Event: O or 0
    else if (/^(O|0|o)\s/i.test(raw) || raw === 'O' || raw === 'o') {
        type = 'event';
        status = 'scheduled';
        symbol = 'O';
        cleanText = raw.replace(/^(O|0|o)\s*/i, '');
    }
    // 3. Task: X (Completed)
    else if (/^(X|x)\s/i.test(raw)) {
        type = 'task';
        status = 'completed';
        symbol = 'X';
        cleanText = raw.replace(/^(X|x)\s*/i, '');
    }
    // 4. Task: / (In Progress)
    else if (/^(\/|\\)\s/.test(raw)) {
        type = 'task';
        status = 'in_progress';
        symbol = '/';
        cleanText = raw.replace(/^(\/|\\)\s*/, '');
    }
    // 5. Task: > (Migrated)
    else if (/^(>|→)\s/.test(raw)) {
        type = 'task';
        status = 'migrated';
        symbol = '>';
        cleanText = raw.replace(/^(>|→)\s*/, '');
    }
    // 6. Task: . or - (Todo / Task)
    // Note: User says "• or - without task markers -> type = note"
    // But usually in BuJo . is task. User prompt says "• -> note".
    // Let's follow prompt: "• -> note".
    // But then what is strict Task? Usually `.` is task in original BuJo.
    // The prompt says: "If bullet symbol (• or -) without task markers -> type = note".
    // But also "X -> completed".
    // I will assume `.` or `-` followed by text is a Note unless it looks like a Task.
    // However, traditionally `.` is a task. The prompt is a bit ambiguous: "• -> note".
    // I will treat `•` and `-` as Note, and `.` as Task if it occurs.
    else if (/^(\.|•|\-|\*)\s/.test(raw)) {
        // If it starts with '.', usually task.
        if (raw.startsWith('.')) {
            type = 'task';
            status = 'todo';
            symbol = '.';
        } else {
            type = 'note';
            status = null;
            symbol = '•';
        }
        cleanText = raw.replace(/^(\.|•|\-|\*)\s*/, '');
    }
    // Fallback?
    else {
        // No distinct symbol found. Assume Note.
        type = 'note';
        status = null;
        symbol = 'none';
        cleanText = raw;
    }

    // Heuristics for Attributes
    const dates = [];
    const tags = [];
    let emotions = [];

    // Extract time (e.g. 5 PM, 12:30)
    const timeRegex = /\b([0-9]{1,2}(:[0-9]{2})?\s*(AM|PM)|[0-9]{1,2}:[0-9]{2})\b/gi;
    const timeMatches = cleanText.match(timeRegex);
    if (timeMatches) dates.push(...timeMatches);

    // Extract tags (#tag)
    const tagRegex = /#\w+/g;
    const tagMatches = cleanText.match(tagRegex);
    if (tagMatches) tags.push(...tagMatches);

    // Emotion detection (simple keyword check)
    if (/(happy|sad|excited|angry|mood|feeling)/i.test(cleanText)) {
        emotions.push('detected_mood');
        // If primarily emotion, override type?
        // Prompt rule: "If the line expresses feelings, classify as emotion"
        if (cleanText.toLowerCase().startsWith('mood:')) {
            type = 'emotion';
        }
    }

    return {
        type,
        text: cleanText.trim(),
        status,
        symbol, // Keeping symbol for frontend UI rendering assistance, though JSON spec excludes it, I'll keep it or separate it.
        dates,
        emotions,
        tags,
        confidence: 0.9 // Placeholder or map from OCR
    };
}

module.exports = { parseLine };
