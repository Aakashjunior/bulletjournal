// src/pages/UploadPage.tsx
import React, { useState } from "react";
import Sidebar from "../components/Sidebar"; // Adjust import path as needed
import { useUpload } from '../hooks/useUpload';
import { useProcess } from '../hooks/useProcess';

export const UploadPage: React.FC = () => {
    const { uploadFile, uploading, error: uploadError } = useUpload();
    const { processUpload, processing, error: processError } = useProcess();

    // UI State
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [parsedEntries, setParsedEntries] = useState<any[]>([]);

    async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        // Local Preview
        setPreviewUrl(URL.createObjectURL(file));

        // Upload
        const res = await uploadFile(file);
        if (res && res.success) {
            // Process
            const processed = await processUpload(res.uploadId);
            if (processed && processed.success) {
                setParsedEntries(processed.entries);
            }
        }
    }

    const isLoading = uploading || processing;
    const error = uploadError || processError;

    return (
        <div className="flex min-h-screen notebook-bg">
            <Sidebar />

            <main className="flex-1 p-4 md:p-8">
                <div className="note-card max-w-5xl mx-auto min-h-[85vh]">
                    <h1 className="note-header text-3xl">OCR Scanner</h1>
                    <p className="text-sm text-notebook-muted mb-6">Digitize your handwritten pages.</p>

                    {/* Upload Box */}
                    <div className="mt-4 border-2 border-dashed border-stone-300 rounded-xl p-8 text-center hover:bg-stone-50 transition-colors">
                        <label className="flex flex-col items-center justify-center cursor-pointer">
                            <input onChange={handleFile} type="file" accept="image/*" className="sr-only" disabled={isLoading} />
                            <div className="w-12 h-12 mb-3 bg-stone-100 rounded-full flex items-center justify-center text-3xl">📷</div>
                            <span className="text-lg font-medium text-notebook-ink">
                                {isLoading ? "Processing..." : "Upload image / scan PNG"}
                            </span>
                            <span className="text-sm text-stone-500 mt-1">
                                {isLoading ? "Reading handwriting..." : "Click to select file"}
                            </span>
                        </label>
                    </div>

                    {error && (
                        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
                            Error: {error}
                        </div>
                    )}

                    {/* Results Area */}
                    {previewUrl && (
                        <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Preview */}
                            <div>
                                <h3 className="font-serif font-bold mb-3">Original Scan</h3>
                                <div className="bg-white rounded-xl p-2 border shadow-sm" style={{ borderColor: "var(--notebook-border)" }}>
                                    <img src={previewUrl} alt="preview" className="w-full rounded opacity-90" />
                                </div>
                            </div>

                            {/* Extracted Data */}
                            <div>
                                <h3 className="font-serif font-bold mb-3">Extracted Bullets</h3>
                                <div className="bg-white rounded-xl p-6 border shadow-sm min-h-[300px]" style={{ borderColor: "var(--notebook-border)" }}>
                                    {isLoading ? (
                                        <div className="space-y-4 animate-pulse">
                                            <div className="h-4 bg-stone-100 rounded w-3/4"></div>
                                            <div className="h-4 bg-stone-100 rounded w-1/2"></div>
                                            <div className="h-4 bg-stone-100 rounded w-5/6"></div>
                                        </div>
                                    ) : (
                                        <>
                                            {parsedEntries.length > 0 ? (
                                                <ul className="space-y-3">
                                                    {parsedEntries.map((entry, idx) => (
                                                        <li key={idx} className="flex items-start gap-3 text-notebook-ink">
                                                            <span className="font-bold font-serif text-lg leading-none mt-0.5">
                                                                {entry.symbol === 'completed' ? '✗' : '•'}
                                                            </span>
                                                            <span className="border-b border-transparent hover:border-stone-200 pb-0.5 transition-colors">
                                                                {entry.content || entry.raw}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <div className="text-stone-400 italic text-sm">
                                                    Extracted text will appear here...
                                                </div>
                                            )}

                                            <div className="mt-8 flex gap-3 pt-4 border-t border-stone-100">
                                                <button
                                                    onClick={() => window.location.reload()}
                                                    className="decor-button"
                                                >
                                                    Discard & New Scan
                                                </button>
                                                <button
                                                    onClick={() => window.alert('Saved to Dashboard!')}
                                                    className="decor-button bg-stone-50"
                                                >
                                                    Save All
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
};
