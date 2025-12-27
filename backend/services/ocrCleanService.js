exports.cleanText = (text) => {
    if (!text) return '';
    // Remove multiple spaces, trim, remove weird unicode if needed
    return text.replace(/\s+/g, ' ').trim();
};
