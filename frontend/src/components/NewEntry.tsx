import React, { useState } from 'react';
import { createEntry } from '../api/journalApi';
import { useUpload } from '../hooks/useUpload';
import { useProcess } from '../hooks/useProcess';

export default function NewEntry() {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [type, setType] = useState<'note' | 'task' | 'event' | 'bullet_journal'>('note');
    const [saving, setSaving] = useState(false);

    const { uploadFile, uploading } = useUpload();
    const { processUpload, processing } = useProcess();

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const res = await uploadFile(file);
        if (res && res.success) {
            const processed = await processUpload(res.uploadId);
            if (processed && processed.success && processed.entries.length > 0) {
                // Append OCR text to content
                const ocrText = processed.entries.map((en: any) => en.content || en.raw).join('\n');
                setContent(prev => prev ? prev + '\n\n' + ocrText : ocrText);
            }
        }
    };

    const handleSave = async () => {
        if (!title && !content) return;
        setSaving(true);
        try {
            await createEntry({ title, content, date, type });
            alert('Entry saved!');
            // Reset form?
            setTitle('');
            setContent('');
            setType('note');
        } catch (err: any) {
            console.error(err);
            const msg = err.response?.data?.error || err.message || "Unknown error";
            alert(`Failed to save: ${msg}`);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="h-full flex flex-col p-6 md:p-12 relative overflow-hidden">
            <h2 className="text-3xl font-serif text-ink mb-6 border-b border-ink/10 pb-2">New Entry</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Entry Title"
                    className="p-2 border-b border-ink/20 bg-transparent font-serif text-xl focus:border-ink outline-none"
                />
                <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="p-2 border-b border-ink/20 bg-transparent font-serif text-ink/70 outline-none"
                />
            </div>

            <div className="flex gap-4 mb-4 items-center">
                <select
                    value={type}
                    onChange={e => setType(e.target.value as any)}
                    className="p-2 bg-transparent border-b border-ink/20 font-serif text-ink outline-none"
                >
                    <option value="note">Note</option>
                    <option value="task">Task</option>
                    <option value="event">Event</option>
                    <option value="progress">Progress</option>
                    <option value="bullet_journal">Bullet Journal</option>
                </select>

                <div className="relative">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        disabled={uploading || processing}
                    />
                    <button className="text-sm font-serif text-ink/60 hover:text-ink underline" disabled={uploading || processing}>
                        {uploading || processing ? 'Scanning...' : 'Upload & Scan Image'}
                    </button>
                </div>
            </div>

            <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Write your entry here..."
                className="flex-1 w-full bg-transparent resize-none outline-none font-serif text-lg leading-relaxed border p-4 border-ink/10 rounded-lg focus:border-ink/30"
            />

            <div className="mt-4 flex justify-end">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-ink text-paper px-6 py-2 rounded font-serif shadow hover:bg-ink/90 transition-colors"
                >
                    {saving ? 'Saving...' : 'Save Entry'}
                </button>
            </div>
        </div>
    );
}
