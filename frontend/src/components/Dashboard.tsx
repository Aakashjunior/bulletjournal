// src/components/Dashboard.tsx
import React, { useEffect, useState } from "react";
import axios from '../api/axiosClient';
import ImageCard from "./ImageCard";

type Stat = { title: string; value: number; type: 'task' | 'event' | 'note' };
type EntryType = 'task' | 'event' | 'note';

export default function Dashboard() {
    const [entries, setEntries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<Stat[]>([
        { title: "Active Tasks", value: 0, type: 'task' },
        { title: "Events", value: 0, type: 'event' },
        { title: "Notes", value: 0, type: 'note' },
    ]);

    // Quick Entry State
    const [newEntryContent, setNewEntryContent] = useState('');
    const [newEntryType, setNewEntryType] = useState<EntryType>('task');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchEntries();
    }, []);

    async function fetchEntries() {
        try {
            setLoading(true);
            const res = await fetch("/api/journal/search?limit=5");
            if (!res.ok) throw new Error("Network response not ok");
            const data = await res.json();
            const fetchedEntries = data.data || [];
            setEntries(fetchedEntries);

            // Compute stats (Mock calculation or from separate API)
            // Ideally backend provides stats, but we count here for demo
            setStats([
                { title: "Active Tasks", value: fetchedEntries.filter((e: any) => e.symbol === 'task').length, type: 'task' },
                { title: "Pending Events", value: fetchedEntries.filter((e: any) => e.symbol === 'event').length, type: 'event' },
                { title: "Notes Taken", value: fetchedEntries.filter((e: any) => e.symbol === 'note').length, type: 'note' },
            ]);

        } catch (err) {
            console.error("Failed to load entries", err);
            setEntries([]);
        } finally {
            setLoading(false);
        }
    }

    const handleQuickAdd = async () => {
        if (!newEntryContent.trim()) return;

        try {
            setSaving(true);
            await axios.post('/api/journal', {
                content: newEntryContent,
                symbol: newEntryType
            });

            // Reset form
            setNewEntryContent('');
            setNewEntryType('task');

            // Refresh data
            await fetchEntries();

        } catch (err) {
            console.error("Failed to save entry", err);
            alert("Failed to save entry. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (iso: string) => {
        try {
            return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } catch { return ""; }
    };

    return (
        <div className="h-full flex flex-col p-6 md:p-12 overflow-y-auto custom-scrollbar">
            {/* Header */}
            <header className="mb-8 border-b-2 border-ink/10 pb-6">
                <h1 className="text-4xl md:text-5xl font-serif text-ink mb-2">My Journal</h1>
                <p className="text-ink/60 font-serif italic">"Preserving moments, organizing thoughts."</p>
            </header>

            {/* Summary Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white/40 border border-ink/10 p-6 rounded-lg shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                        <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                            <img src="/assets/flourish-corner.png" className="w-16 rotate-90" alt="" />
                        </div>
                        <h3 className="font-sans text-xs font-bold tracking-[0.2em] text-ink/40 uppercase mb-2">{stat.title}</h3>
                        <p className="font-serif text-5xl text-ink">{stat.value}</p>
                        <div className="mt-4 h-1 w-12 bg-ink/10 rounded-full group-hover:w-full transition-all duration-500"></div>
                    </div>
                ))}
            </section>

            {/* Recent Activity & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Activity List */}
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-serif text-ink">Recent Entries</h2>
                        <img src="/assets/divider.png" className="w-24 opacity-30" alt="" />
                    </div>

                    {loading ? (
                        <div className="text-center py-8 text-ink/30 italic font-serif">Leafing through pages...</div>
                    ) : (
                        <div className="space-y-4">
                            {entries.length === 0 && (
                                <p className="text-ink/40 italic font-serif text-center py-4">The pages are blank.</p>
                            )}
                            {entries.map((entry) => (
                                <article key={entry._id} className="relative pl-6 border-l-2 border-ink/10 pb-6 last:pb-0 hover:border-ink/30 transition-colors">
                                    <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-ink/20 ${entry.symbol === 'task' ? 'bg-transparent' :
                                            entry.symbol === 'event' ? 'bg-ink/10' : 'bg-ink'
                                        }`}></div>
                                    <span className="text-xs font-sans font-bold text-ink/30 uppercase tracking-wider block mb-1">
                                        {formatDate(entry.createdAt)}
                                    </span>
                                    <p className="font-serif text-lg text-ink/80 leading-snug">
                                        {entry.content || entry.raw}
                                    </p>
                                    <div className="mt-2 flex gap-2">
                                        <span className="text-[10px] border border-ink/10 rounded px-2 py-0.5 text-ink/40 uppercase">
                                            {entry.symbol || 'entry'}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* Quick Notes / Right Column */}
                <section className="flex flex-col gap-6">
                    {/* Image Card (Hero) */}
                    <div className="bg-paper p-2 border border-ink/10 shadow-lg transform rotate-1 hover:rotate-0 transition-transform duration-500">
                        <div className="h-48 bg-stone-200 overflow-hidden relative">
                            <ImageCard />
                            <div className="absolute inset-0 bg-sepia mix-blend-multiply opacity-20 pointer-events-none"></div>
                        </div>
                        <div className="p-3 text-center font-handwriting text-2xl text-ink/70">
                            Create something beautiful today.
                        </div>
                    </div>

                    {/* Quick Entry Form */}
                    <div className="bg-paper border border-ink/10 p-6 rounded-lg shadow-xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-[url('/assets/paper-texture.png')] opacity-50 mix-blend-multiply pointer-events-none"></div>
                        <h3 className="font-serif text-2xl mb-4 text-ink relative z-10">Quick Entry</h3>

                        <div className="space-y-4 relative z-10">
                            <textarea
                                value={newEntryContent}
                                onChange={(e) => setNewEntryContent(e.target.value)}
                                placeholder="What's on your mind? (Task, Event, or Note)"
                                className="w-full bg-white/50 border border-ink/10 rounded p-3 font-handwriting text-xl text-ink placeholder:text-ink/30 focus:outline-none focus:border-ink/30 resize-none h-32 backdrop-blur-sm"
                            />

                            <div className="flex items-center justify-between">
                                <div className="flex gap-2">
                                    {(['task', 'event', 'note'] as EntryType[]).map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setNewEntryType(type)}
                                            className={`px-3 py-1 rounded text-xs font-sans font-bold uppercase tracking-wider transition-all ${newEntryType === type
                                                    ? 'bg-ink text-paper shadow-md transform scale-105'
                                                    : 'bg-stone-100/50 text-ink/50 hover:bg-stone-200/50'
                                                }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={handleQuickAdd}
                                    disabled={saving || !newEntryContent.trim()}
                                    className="bg-ink text-paper px-6 py-2 font-serif rounded shadow-md hover:shadow-lg hover:bg-ink/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                                >
                                    {saving ? 'Saving...' : 'Save Entry'}
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}

