import React from 'react';

export const ProcessingStatus: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center p-8 space-y-4 animate-in fade-in zoom-in duration-300">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="text-gray-600 font-medium">Processing your journal page...</p>
            <p className="text-xs text-gray-400">Running OCR & Symbol Detection</p>
        </div>
    );
};
