const { getJob, updateJob } = require('../services/jobQueue');
const Page = require('../models/Page'); // Although JobQueue handles data, we might need Page model for direct DB check if needed
const Line = require('../models/Line');
const { generate_exports } = require('../services/exportService');

// GET /job/:jobId
exports.getJobStatus = async (req, res) => {
    const job = getJob(req.params.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
};

// POST /job/:jobId/confirm
exports.confirmCorrections = async (req, res) => {
    const { corrections } = req.body; // Array of { _id, text, symbol, status ... }
    const jobId = req.params.jobId;
    const job = getJob(jobId);

    if (!job || !job.result || !job.result.pageId) {
        return res.status(400).json({ error: 'Job not done or invalid' });
    }

    try {
        const pageId = job.result.pageId;

        if (corrections && Array.isArray(corrections)) {
            for (const correction of corrections) {
                if (correction._id) {
                    await Line.findByIdAndUpdate(correction._id, {
                        text: correction.text,
                        normalized_text: (correction.text || '').toLowerCase().trim(),
                        symbol: correction.symbol,
                        status: correction.status
                    });
                }
            }
        }

        // Re-generate exports
        const exportPaths = await generate_exports(pageId);

        // Update the job result in memory too so subsequent gets reflect it? 
        // Or just return it here.
        // Usually good to update the job state if it's acting as a cache, 
        // but for this simple queue, returning is enough.

        res.json({ status: 'ok', exportPaths });

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
};
