import axiosClient from './axiosClient';

export interface JournalEntry {
    _id?: string;
    title: string;
    date: string;
    type: 'note' | 'task' | 'event' | 'bullet_journal' | 'progress'; // mapped to symbol in backend
    content: string;
    symbol?: string; // backend uses symbol
    createdAt?: string;
}

export const createEntry = async (entry: JournalEntry) => {
    const payload = {
        ...entry,
        symbol: entry.type === 'bullet_journal' ? 'note' : entry.type, // Map bullet_journal to note or whatever default
        date: entry.date || new Date().toISOString()
    };
    const response = await axiosClient.post('/api/journal', payload);
    return response.data;
};

export const getAllEntries = async (filters?: { type?: string }) => {
    let url = '/api/journal/search';
    if (filters?.type) {
        // Backend expects 'symbols' query param
        const symbol = filters.type === 'bullet_journal' ? 'note' : filters.type;
        url += `?symbols=${symbol}`;
    }
    const response = await axiosClient.get(url);
    return response.data;
};

export const getEntryById = async (id: string) => {
    const response = await axiosClient.get(`/api/journal/${id}`);
    return response.data;
};

export const updateEntry = async (id: string, entry: Partial<JournalEntry>) => {
    const payload = {
        ...entry,
        symbol: entry.type ? (entry.type === 'bullet_journal' ? 'note' : entry.type) : undefined
    };
    const response = await axiosClient.put(`/api/journal/${id}`, payload);
    return response.data;
};

export const deleteEntry = async (id: string) => {
    const response = await axiosClient.delete(`/api/journal/${id}`);
    return response.data;
};
