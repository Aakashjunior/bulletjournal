import { useState } from 'react';
import axios from '../api/axiosClient';
import { ProcessResponse } from '../types/ocr';

export function useProcess() {
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const processUpload = async (uploadId: string): Promise<ProcessResponse | null> => {
        setProcessing(true);
        setError(null);
        try {
            const { data } = await axios.post<ProcessResponse>(`/api/process/${uploadId}`);
            return data;
        } catch (err: any) {
            setError(err.response?.data?.error || err.message);
            return null;
        } finally {
            setProcessing(false);
        }
    };

    return { processUpload, processing, error };
}
