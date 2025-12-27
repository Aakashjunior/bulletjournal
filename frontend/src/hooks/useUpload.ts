import { useState } from 'react';
import { uploadApi } from '../api/uploadApi';
import { UploadResponse } from '../types/ocr';

export function useUpload() {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const uploadFile = async (file: File): Promise<UploadResponse | null> => {
        setUploading(true);
        setError(null);
        try {
            const data = await uploadApi.uploadPage(file);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.error || err.message);
            return null;
        } finally {
            setUploading(false);
        }
    };

    return { uploadFile, uploading, error };
}
