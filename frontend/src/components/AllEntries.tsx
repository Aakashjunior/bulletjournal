import React, { useEffect, useState } from 'react';
import { getAllEntries, deleteEntry } from '../api/journalApi';
import { JournalEntry } from '../types/journal';
import { EntryList } from './EntryList';
import ConfirmationModal from './ConfirmationModal';

export default function AllEntries({ onNavigate }: { onNavigate: (page: any, id?: string) => void }) {
    const [entries, setEntries] = useState<JournalEntry[]>([]);
    const [filterType, setFilterType] = useState<string>('');
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [entryToDelete, setEntryToDelete] = useState<string | null>(null);

    useEffect(() => {
        fetchEntries();
    }, [filterType]);

    const fetchEntries = async () => {
        setLoading(true);
        try {
            const data = await getAllEntries(filterType ? { type: filterType } : undefined);
            setEntries(data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (id: string) => {
        onNavigate('edit_entry', id);
    };

    const confirmDelete = (id: string) => {
        setEntryToDelete(id);
        setIsModalOpen(true);
    };

    const handleDelete = async () => {
        if (!entryToDelete) return;
        try {
            await deleteEntry(entryToDelete);
            setEntries(prev => prev.filter(e => e._id !== entryToDelete));
            setEntryToDelete(null);
        } catch (err) {
            console.error("Failed to delete", err);
            alert("Could not delete entry.");
        }
    };

    return (
        <div className="h-full flex flex-col p-6 md:p-12 relative">
            <div className="flex justify-between items-center mb-6 border-b border-ink/10 pb-2">
                <h2 className="text-3xl font-serif text-ink">All Entries</h2>
                <select
                    value={filterType}
                    onChange={e => setFilterType(e.target.value)}
                    className="p-2 bg-transparent border border-ink/20 rounded font-serif text-sm focus:outline-none"
                >
                    <option value="">All Types</option>
                    <option value="note">Notes</option>
                    <option value="task">Tasks</option>
                    <option value="event">Events</option>
                    <option value="progress">Progress</option>
                </select>
            </div>

            {loading ? (
                <div className="text-center font-serif text-ink/50 mt-10">Loading...</div>
            ) : (
                <div className="flex-1 overflow-auto custom-scrollbar">
                    <EntryList
                        entries={entries}
                        onUpdate={(id) => handleEdit(id)}
                        onDelete={(id) => confirmDelete(id)}
                        onView={(id) => onNavigate('view_entry', id)}
                    />
                </div>
            )}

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
