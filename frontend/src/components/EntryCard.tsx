import React from 'react';

// Refined EntryCard to match the "Activity List" style
// Long, rounded pill shape, striped texture, bujo symbol on left.

export default function EntryCard({ entry, onEdit, onDelete, onView }: { entry: any, onEdit: Function, onDelete: Function, onView?: Function }) {

    const getSymbolIcon = (s: string) => {
        switch (s) {
            case 'completed': return '✗';
            case 'task': return '•';
            case 'event': return '○';
            case 'note': return '–';
            case 'important': return '★';
            case 'migrated': return '>';
            case 'progress': return '◧'; // Half-filled square or similar
            case 'question': return '?';
            default: return '•';
        }
    };

    const isCompleted = entry.symbol === 'completed';

    return (
        <article
            onClick={() => onView && onView(entry._id)}
            className="relative group bg-white border border-stone-200 rounded-full px-4 py-3 shadow-sm hover:shadow-md transition-all flex items-center gap-4 overflow-hidden cursor-pointer"
        >
            {/* Background stripe texture (subtle) */}
            <div className="absolute inset-0 bujo-stripe opacity-[0.03] pointer-events-none"></div>

            {/* Symbol Avatar */}
            <div className={`
                flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center 
                border font-serif font-bold text-lg z-10 bg-white
                ${isCompleted ? 'border-journal-ink text-journal-ink bg-stone-100' : 'border-stone-300 text-stone-600'}
            `}>
                {getSymbolIcon(entry.symbol)}
            </div>

            {/* Text Content */}
            <div className={`flex-1 min-w-0 z-10 ${isCompleted ? 'opacity-60 line-through' : ''}`}>
                <div className="font-serif text-journal-ink truncate font-bold">
                    {entry.title || entry.content || entry.raw}
                </div>
                {entry.title && (
                    <div className="text-xs text-stone-500 truncate">
                        {entry.content}
                    </div>
                )}
            </div>

            {/* Date */}
            <div className="text-xs text-stone-400 font-medium whitespace-nowrap z-10 flex flex-col items-end">
                <span>{new Date(entry.title ? (entry.date || entry.createdAt) : entry.createdAt).toLocaleDateString()}</span>
                <span className="uppercase text-[10px] tracking-wider opacity-50">{entry.symbol}</span>
            </div>

            {/* Actions (Slide in or appear) */}
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(entry._id); }}
                    className="w-8 h-8 rounded-full border border-stone-300 flex items-center justify-center hover:bg-stone-50 text-stone-600"
                    title="Edit"
                >
                    ✎
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(entry._id); }}
                    className="w-8 h-8 rounded-full border border-red-200 flex items-center justify-center hover:bg-red-50 text-red-500"
                    title="Delete"
                >
                    ✕
                </button>
            </div>
        </article>
    );
}
