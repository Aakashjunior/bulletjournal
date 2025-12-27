const fs = require('fs');
const path = require('path');
const Line = require('../models/Line');

async function generate_exports(pageId) {
    const lines = await Line.find({ pageId }).sort({ 'bbox.1': 1 }); // Sort by Y position (top to bottom)

    // Ensure exports dir exists
    const exportsDir = path.join(__dirname, '../exports');
    if (!fs.existsSync(exportsDir)) {
        fs.mkdirSync(exportsDir);
    }

    // 1. TaskPaper Generation
    // format: - text @status(s)
    let taskpaperContent = "";
    lines.forEach(line => {
        let entry = line.text;

        // TaskPaper syntax
        if (line.type === 'task') {
            entry = `- ${line.text}`;
            if (line.status && line.status !== 'none') {
                entry += ` @status(${line.status})`;
            }
        } else if (line.type === 'event') {
            // Events are also tasks in TaskPaper usually, or just text with tags?
            // "Events use @scheduled"
            entry = `- ${line.text} @scheduled(today)`;
        } else if (line.type === 'note') {
            entry = `${line.text}`; // Notes are just text
        }

        taskpaperContent += entry + "\n";
    });

    const taskpaperFilename = `page_${pageId}.taskpaper`;
    fs.writeFileSync(path.join(exportsDir, taskpaperFilename), taskpaperContent);

    // 2. Markdown Generation
    // Group by Notes and Emotions? Prompt says "Notes and Emotions". 
    // Wait, prompt 1 didn't have "Emotions" type. 
    // Prompt 6 says: "under headings ## Notes and ## Emotions".
    // I don't have emotions extracted yet. I'll just put Notes.
    // And I'll put Tasks/Events under a main section.

    let mdContent = `# Page Export\n\n`;

    const tasks = lines.filter(l => l.type === 'task' || l.type === 'event');
    const notes = lines.filter(l => l.type === 'note');

    if (tasks.length > 0) {
        mdContent += `## Tasks & Events\n`;
        tasks.forEach(l => {
            const checkbox = l.status === 'completed' ? '[x]' : '[ ]';
            mdContent += `- ${checkbox} ${l.text}\n`;
        });
        mdContent += `\n`;
    }

    if (notes.length > 0) {
        mdContent += `## Notes\n`;
        notes.forEach(l => {
            mdContent += `- ${l.text}\n`;
        });
    }

    const mdFilename = `page_${pageId}.md`;
    fs.writeFileSync(path.join(exportsDir, mdFilename), mdContent);

    return {
        taskpaper: path.join('exports', taskpaperFilename),
        markdown: path.join('exports', mdFilename)
    };
}

module.exports = { generate_exports };
