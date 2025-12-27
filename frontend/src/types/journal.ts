export type JournalSymbol = 'task' | 'dot' | 'completed' | 'migrated' | 'event' | 'priority' | 'important' | 'question' | 'note' | 'none' | 'progress';

export interface JournalEntry {
    _id: string;
    uploadId: string;
    symbol: JournalSymbol;
    raw: string;
    content: string;
    title?: string;
    date?: string;
    bbox?: { x: number, y: number, w: number, h: number };
    y?: number;
    createdAt: string;
}

export interface PagedResponse<T> {
    success: boolean;
    data: T[];
    page: number;
    limit: number;
    total: number;
}

export interface GroupedCounts {
    success: boolean;
    counts: Record<string, number>;
}
