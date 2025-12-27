import React, { useState, useEffect } from 'react';
import { getEntryById, updateEntry, JournalEntry } from '../api/journalApi';

export default function EditEntry({ entryId, onNavigate }: { entryId: string, onNavigate: (page: any, id?: string) => void }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [date, setDate] = useState('');
    const [type, setType] = useState<string>('note');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (entryId) loadEntry();
    }, [entryId]);

    const loadEntry = async () => {
        setLoading(true);
        try {
            const data = await getEntryById(entryId);
            const entry = data.data;
            setTitle(entry.title || '');
            setContent(entry.content || '');
            setDate(entry.date ? new Date(entry.date).toISOString().split('T')[0] : '');
            setType(entry.symbol || 'note');
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await updateEntry(entryId, {
                title,
                content,
                date,
                type: type as any
            });
            alert('Entry updated!');
            onNavigate('view_entry', entryId);
        } catch (err) {
            console.error(err);
            alert('Failed to update.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-12 text-center font-serif text-ink/50">Loading...</div>;

    return (
        <div className="h-full flex flex-col p-6 md:p-12 relative overflow-hidden">
            <h2 className="text-3xl font-serif text-ink mb-6 border-b border-ink/10 pb-2">Edit Entry</h2>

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

            <div className="flex gap-4 mb-4">
                <select
                    value={type}
                    onChange={e => setType(e.target.value)}
                    className="p-2 bg-transparent border-b border-ink/20 font-serif text-ink outline-none"
                >
                    <option value="note">Note</option>
                    <option value="task">Task</option>
                    <option value="event">Event</option>
                    <option value="progress">Progress</option>
                    <option value="bullet_journal">Bullet Journal</option>
                </select>
            </div>

            <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="flex-1 w-full bg-transparent resize-none outline-none font-serif text-lg leading-relaxed border p-4 border-ink/10 rounded-lg focus:border-ink/30"
            />

            <div className="mt-4 flex justify-end gap-4">
                <button
                    onClick={() => onNavigate('view_entry', entryId)}
                    className="px-6 py-2 rounded font-serif text-ink/60 hover:text-ink"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-ink text-paper px-6 py-2 rounded font-serif shadow hover:bg-ink/90 transition-colors"
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </div>
    );
}
