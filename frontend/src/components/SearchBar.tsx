import React from 'react';

export default function SearchBar({ value, onChange }: { value: string, onChange: (v: string) => void }) {
    return (
        <div className="flex items-center gap-2">
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search your journal..."
                className="flex-1 rounded-md p-2 border border-gray-200 focus:ring-2 focus:ring-indigo-200"
                aria-label="Search journal"
            />
            <button className="p-2 rounded-md bg-white border border-gray-200 hover:bg-gray-50" aria-label="Search">
                🔍
            </button>
        </div>
    );
}
