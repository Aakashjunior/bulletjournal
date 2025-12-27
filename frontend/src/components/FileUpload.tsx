import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface FileUploadProps {
    onFileSelect: (file: File) => void;
    disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            onFileSelect(acceptedFiles[0]);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
        accept: { 'image/*': [] }
    });

    return (
        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'} ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
            <input {...getInputProps()} />
            {isDragActive ? (
                <p className="text-blue-600">Drop the journal page here...</p>
            ) : (
                <div className="space-y-2">
                    <p className="text-lg font-medium text-gray-700">Drag & Drop Journal Page</p>
                    <p className="text-sm text-gray-500">or click to browse files</p>
                </div>
            )}
        </div>
    );
};
