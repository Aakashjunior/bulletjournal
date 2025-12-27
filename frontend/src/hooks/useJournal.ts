import { useState, useCallback, useEffect } from 'react';
import axios from '../api/axiosClient';
import { JournalEntry, PagedResponse, GroupedCounts } from '../types/journal';

interface UseJournalState {
    entries: JournalEntry[];
    loading: boolean;
    error: string | null;
    page: number;
    hasMore: boolean;
    total: number;
    counts: Record<string, number>;
}

export function useJournal() {
    const [state, setState] = useState<UseJournalState>({
        entries: [],
        loading: false,
        error: null,
        page: 1,
        hasMore: true,
        total: 0,
        counts: {}
    });

    // Fetch filters/counts
    const fetchCounts = useCallback(async () => {
        try {
            const { data } = await axios.get<GroupedCounts>('/api/journal/grouped');
            if (data.success) {
                setState(prev => ({ ...prev, counts: data.counts }));
            }
        } catch (err) {
            console.error("Failed to fetch counts", err);
        }
    }, []);

    // Search / List
    const searchJournal = useCallback(async (q: string, symbols: string[], reset = false) => {
        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            const pageToFetch = reset ? 1 : state.page + 1;
            const params = new URLSearchParams();
            if (q) params.append('q', q);
            if (symbols.length) params.append('symbols', symbols.join(','));
            params.append('page', pageToFetch.toString());
            params.append('limit', '20');

            const { data } = await axios.get<PagedResponse<JournalEntry>>(`/api/journal/search?${params.toString()}`);

            if (data.success) {
                setState(prev => ({
                    ...prev,
                    entries: reset ? data.data : [...prev.entries, ...data.data],
                    page: pageToFetch,
                    hasMore: data.data.length === 20, // Simple heuristic, or check total
                    total: data.total,
                    loading: false
                }));
            }
        } catch (err: any) {
            setState(prev => ({ ...prev, loading: false, error: err.message }));
        }
    }, [state.page]);

    // Update Entry
    const updateEntry = async (id: string, content: string) => {
        try {
            // Optimistic update
            setState(prev => ({
                ...prev,
                entries: prev.entries.map(e => e._id === id ? { ...e, content } : e)
            }));

            await axios.put(`/api/journal/${id}`, { content });
        } catch (err) {
            // Revert on failure? For now just log
            console.error("Update failed", err);
        }
    };

    // Delete Entry
    const deleteEntry = async (id: string) => {
        try {
            setState(prev => ({
                ...prev,
                entries: prev.entries.filter(e => e._id !== id)
            }));
            await axios.delete(`/api/journal/${id}`);
            // Refetch counts to stay in sync
            fetchCounts();
        } catch (err: any) {
            console.error(err);
        }
    };

    return {
        ...state,
        fetchCounts,
        searchJournal,
        updateEntry,
        deleteEntry
    };
}
