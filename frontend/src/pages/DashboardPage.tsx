import React, { useEffect, useState } from 'react';
import { useJournal } from '../hooks/useJournal';
import { EntryList } from '../components/EntryList';
import SearchBar from '../components/SearchBar';
import FilterChips from '../components/FilterChips';
import { useDebounce } from '../hooks/useDebounce';

export const DashboardPage: React.FC = () => {
    const {
        entries, counts, loading, error, hasMore,
        fetchCounts, searchJournal, updateEntry, deleteEntry
    } = useJournal();

    const [selectedSymbols, setSelectedSymbols] = useState<string[]>([]);
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
    const [currentQuery, setCurrentQuery] = useState('');

    // Debounced search logic
    const debouncedQuery = useDebounce(currentQuery, 300);

    useEffect(() => {
        // Trigger search when debounced query or symbols change
        searchJournal(debouncedQuery, selectedSymbols, true);
    }, [debouncedQuery, selectedSymbols, searchJournal]); // Added deps

    // Only update local state on input
    const handleSearchInput = (val: string) => {
        setCurrentQuery(val);
    };

    const handleToggleSymbol = (symbol: string) => {
        const newSymbols = selectedSymbols.includes(symbol)
            ? selectedSymbols.filter(s => s !== symbol)
            : [...selectedSymbols, symbol];
        setSelectedSymbols(newSymbols);
        // Effect will trigger search
    };

    const handleLoadMore = () => {
        searchJournal(currentQuery, selectedSymbols, false);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-6 space-y-8 animate-in fade-in duration-500">
            <div className="mb-8">
                <h1 className="text-4xl font-serif mb-2 text-gray-900">My Journal</h1>
                <p className="text-gray-600">Your digital bullet collection.</p>
            </div>

            {/* Controls */}
            <div className="space-y-4">
                <SearchBar value={currentQuery} onChange={handleSearchInput} />
                <FilterChips
                    counts={counts}
                    selected={selectedSymbols}
                    onToggle={handleToggleSymbol}
                />
            </div>

            {/* Error */}
            {error && (
                <div role="alert" className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-2">
                    <span>⚠️</span>
                    {error}
                </div>
            )}

            {/* Content */}
            <main className="min-h-[50vh] pb-12">
                <EntryList
                    entries={entries}
                    viewMode={viewMode}
                    onUpdate={updateEntry}
                    onDelete={deleteEntry}
                />

                {/* Load More */}
                {hasMore && (
                    <div className="mt-12 flex justify-center">
                        <button
                            onClick={handleLoadMore}
                            disabled={loading}
                            className="px-8 py-3 bg-white border border-stone-200 shadow-sm text-stone-600 font-medium rounded-full hover:bg-stone-50 hover:text-stone-900 disabled:opacity-50 transition-all active:scale-95"
                        >
                            {loading ? 'Loading...' : 'Load More entries'}
                        </button>
                    </div>
                )}

                {!hasMore && entries.length > 0 && (
                    <div className="mt-12 text-center">
                        <p className="text-stone-400 font-serif italic">You're all caught up ✨</p>
                    </div>
                )}
            </main>
        </div>
    );
};
