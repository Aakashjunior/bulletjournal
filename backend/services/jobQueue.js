// Simple in-memory job status tracker
// In production, use Redis/Bull
const jobs = {};

const createJob = (id, data) => {
    jobs[id] = {
        id,
        data,
        status: 'queued',
        result: null,
        error: null,
        createdAt: new Date()
    };
    return jobs[id];
};

const updateJob = (id, updates) => {
    if (jobs[id]) {
        jobs[id] = { ...jobs[id], ...updates };
    }
};

const getJob = (id) => jobs[id];

module.exports = { createJob, updateJob, getJob };
