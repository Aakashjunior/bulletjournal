import React from 'react';

export default function UploadDropzone({ onFile }: { onFile: (f: File) => void }) {
    return (
        <label className="block max-w-xl mx-auto p-8 border-2 border-dashed rounded-lg text-center cursor-pointer bg-white">
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) onFile(e.target.files[0]) }} />
            <div className="text-2xl font-serif mb-2">Digitize Your Journal</div>
            <div className="text-gray-600">Drag & Drop Journal Page or click to browse files</div>
        </label>
    );
}
