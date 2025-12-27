import React from 'react';

const COLORS: Record<string, string> = {
    task: "bg-blue-100 text-blue-700",
    event: "bg-green-100 text-green-700",
    completed: "bg-gray-100 text-gray-700",
    priority: "bg-rose-100 text-rose-700",
    important: "bg-yellow-100 text-yellow-800",
    question: "bg-indigo-100 text-indigo-700",
    migrated: "bg-orange-100 text-orange-700",
    dot: "bg-slate-100 text-slate-700",
    note: "bg-teal-100 text-teal-700"
};

export default function FilterChips({ counts, selected, onToggle }: { counts: any, selected: string[], onToggle: (s: string) => void }) {
    const keys = Object.keys(COLORS);
    return (
        <div className="flex gap-2 flex-wrap">
            {keys.map(k => {
                const active = selected.includes(k);
                return (
                    <button
                        key={k}
                        onClick={() => onToggle(k)}
                        aria-pressed={active}
                        className={`rounded-full px-3 py-1 text-sm focus:outline-none focus:ring ${COLORS[k]} ${active ? "ring-2 ring-offset-1 scale-105" : "opacity-95"}`}
                    >
                        <span className="capitalize mr-2">{k}</span>
                        <span className="text-xs">{counts?.[k] ?? 0}</span>
                    </button>
                );
            })}
        </div>
    );
}
