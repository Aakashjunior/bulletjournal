export interface UploadResponse {
    success: boolean;
    uploadId: string;
    filename: string;
    path: string;
    error?: string;
}

export interface ProcessResponse {
    success: boolean;
    entries: any[];
    summary: { [key: string]: number };
    error?: string;
}
