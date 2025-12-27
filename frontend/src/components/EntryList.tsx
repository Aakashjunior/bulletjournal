import React, { memo } from 'react';
import { JournalEntry } from '../types/journal';
import EntryCard from './EntryCard';

interface EntryListProps {
    entries: JournalEntry[];
    onUpdate?: (id: string, content: string) => void;
    onDelete?: (id: string) => void;
    onView?: (id: string) => void;
    viewMode?: 'list' | 'grid';
}

export const EntryList: React.FC<EntryListProps> = memo(({ entries, onUpdate, onDelete, onView, viewMode = 'list' }) => {
    if (entries.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                <p>No entries found matching your filters.</p>
            </div>
        );
    }

    const gridClasses = viewMode === 'grid'
        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
        : 'space-y-3';

    return (
        <div className={gridClasses}>
            {entries.map(entry => (
                <EntryCard
                    key={entry._id}
                    entry={entry}
                    onEdit={onUpdate || (() => { })}
                    onDelete={onDelete || (() => { })}
                    onView={onView}
                />
            ))}
        </div>
    );
});
