import React, { useEffect, useState } from 'react';
import { getEntryById, deleteEntry } from '../api/journalApi';
import { JournalEntry } from '../types/journal';
import ConfirmationModal from './ConfirmationModal';

export default function ViewEntry({ entryId, onNavigate }: { entryId: string, onNavigate: (page: any, id?: string) => void }) {
    const [entry, setEntry] = useState<JournalEntry | null>(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (!entryId) return;
        loadEntry();
    }, [entryId]);

    const loadEntry = async () => {
        setLoading(true);
        try {
            const data = await getEntryById(entryId);
            setEntry(data.data as JournalEntry);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await deleteEntry(entryId);
            onNavigate('all_entries');
        } catch (err) {
            console.error(err);
            alert("Failed to delete entry.");
        }
    };

    if (loading) return <div className="p-12 text-center font-serif text-ink/50">Loading Entry...</div>;
    if (!entry) return <div className="p-12 text-center font-serif text-ink/50">Entry not found.</div>;

    return (
        <div className="h-full flex flex-col p-6 md:p-12 relative overflow-y-auto">
            <div className="flex justify-between items-start mb-6 border-b border-ink/10 pb-4">
                <div>
                    <h1 className="text-4xl font-serif text-ink mb-2">{entry.title || 'Untitled'}</h1>
                    <div className="flex items-center gap-4 text-sm font-sans tracking-widest text-ink/50 uppercase">
                        <span>{new Date(entry.date || entry.createdAt || new Date()).toDateString()}</span>
                        <span>•</span>
                        <span>{entry.symbol || 'Note'}</span>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2 border border-red-200 text-red-800 rounded hover:bg-red-50 font-serif text-sm"
                    >
                        Delete
                    </button>
                    <button
                        onClick={() => onNavigate('edit_entry', entryId)}
                        className="px-4 py-2 border border-ink/20 rounded hover:bg-black/5 font-serif text-ink text-sm"
                    >
                        Edit
                    </button>
                </div>
            </div>

            <div className="font-serif text-xl leading-relaxed text-ink/80 whitespace-pre-wrap">
                {entry.content}
            </div>

            <div className="mt-8 pt-4 border-t border-ink/5 text-center">
                <button onClick={() => onNavigate('all_entries')} className="text-ink/60 hover:text-ink font-serif underline">
                    Back to List
                </button>
            </div>

            <ConfirmationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleDelete}
                title="Delete Entry?"
                message="Are you sure you want to remove this entry from your journal? This ink cannot be erased."
            />
        </div>
    );
}
