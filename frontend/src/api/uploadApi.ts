import axios from './axiosClient';
import { UploadResponse } from '../types/ocr';

export const uploadApi = {
    uploadPage: async (file: File): Promise<UploadResponse> => {
        const fd = new FormData();
        fd.append('file', file);
        const { data } = await axios.post<UploadResponse>('/api/upload', fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return data;
    }
};
