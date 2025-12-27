const JournalEntry = require('../models/JournalEntry');

// POST /api/journal
exports.createEntry = async (req, res, next) => {
    try {
        const { content, symbol, title, date } = req.body;
        if (!content) {
            return res.status(400).json({ success: false, error: "Content is required" });
        }

        const entry = new JournalEntry({
            content,
            raw: content,
            symbol: symbol || 'note',
            title: title || '',
            date: date || new Date(),
            uploadId: 'manual',
            y: 0
        });

        await entry.save();
        res.status(201).json({ success: true, data: entry });
    } catch (err) {
        next(err);
    }
    
};

// GET /api/journal/grouped
exports.getGroupedEntries = async (req, res, next) => {
    try {
        // Aggregate counts by symbol
        const stats = await JournalEntry.aggregate([
            { $group: { _id: "$symbol", count: { $sum: 1 } } }
        ]);

        const counts = stats.reduce((acc, curr) => {
            acc[curr._id] = curr.count;
            return acc;
        }, {});

        // Ensure all known symbols have 0 if not found
        const allSymbols = ['task', 'event', 'note', 'completed', 'migrated', 'priority', 'important', 'question', 'dot'];
        allSymbols.forEach(s => {
            if (!counts[s]) counts[s] = 0;
        });

        res.json({ success: true, counts });
    } catch (err) {
        next(err);
    }
};

// GET /api/journal/search?q=&symbols=&page=1&limit=20
exports.searchEntries = async (req, res, next) => {
    try {
        const { q, symbols, page = 1, limit = 20 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        let query = {};

        // 1. Text Search
        if (q && q.trim()) {
            query.$text = { $search: q };
        }

        // 2. Symbol Filter
        if (symbols) {
            const symbolList = symbols.split(',').map(s => s.trim()).filter(Boolean);
            if (symbolList.length > 0) {
                query.symbol = { $in: symbolList };
            }
        }

        // Execute Query
        const [entries, total] = await Promise.all([
            JournalEntry.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum),
            JournalEntry.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: entries,
            page: pageNum,
            limit: limitNum,
            total
        });
    } catch (err) {
        next(err);
    }
};

// PUT /api/journal/:id
exports.updateEntry = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { content, title, date, symbol } = req.body;

        const updateData = { content };
        if (title !== undefined) updateData.title = title;
        if (date !== undefined) updateData.date = date;
        if (symbol !== undefined) updateData.symbol = symbol;

        const entry = await JournalEntry.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        );

        if (!entry) {
            return res.status(404).json({ success: false, error: "Entry not found" });
        }

        res.json({ success: true, updated: entry });
    } catch (err) {
        next(err);
    }
};

// GET /api/journal/:id
exports.getEntryById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const entry = await JournalEntry.findById(id);

        if (!entry) {
            return res.status(404).json({ success: false, error: "Entry not found" });
        }

        res.json({ success: true, data: entry });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/journal/:id
exports.deleteEntry = async (req, res, next) => {
    try {
        const { id } = req.params;
        await JournalEntry.findByIdAndDelete(id);
        res.json({ success: true, id });
    } catch (err) {
        next(err);
    }
};
