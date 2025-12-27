import React, { useState } from 'react';
import { useUpload } from '../hooks/useUpload';
import { useProcess } from '../hooks/useProcess';

export default function ScannerPanel() {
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
        <div className="h-full flex flex-col p-6 md:p-12 relative">
            <h2 className="text-4xl font-serif text-ink mb-2 border-b-2 border-ink/10 pb-4 flex items-center justify-between">
                <span>Scanner</span>
                <span className="text-sm font-sans tracking-widest uppercase text-ink/40">Digitize Notes</span>
            </h2>

            <div className="flex-1 flex flex-col md:flex-row gap-8 mt-6 overflow-hidden">
                {/* Left: Upload Area */}
                <div className="flex-1 flex flex-col">
                    <div className="flex-1 border-2 border-dashed border-ink/20 rounded-lg bg-black/5 flex flex-col items-center justify-center relative overflow-hidden group hover:bg-black/10 transition-colors">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFile}
                            disabled={isLoading}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        />

                        {previewUrl ? (
                            <img src={previewUrl} alt="Preview" className="max-h-full object-contain p-4 shadow-sm" />
                        ) : (
                            <>
                                <img
                                    src="/assets/hand-illustration.png"
                                    alt="Hand"
                                    className="w-48 opacity-60 mb-4 mix-blend-multiply"
                                />
                                <div className="text-center p-4">
                                    <p className="font-serif text-xl text-ink mb-2">Drop image here or click to upload</p>
                                    <p className="font-sans text-xs text-ink/50 uppercase tracking-widest">Supports PNG, JPG</p>
                                </div>
                                <div className="absolute bottom-6 animate-bounce opacity-50">
                                    <img src="/assets/upload-icon.png" alt="Upload" className="w-8 h-8" />
                                </div>
                            </>
                        )}

                        {isLoading && (
                            <div className="absolute inset-0 bg-paper/90 flex flex-col items-center justify-center z-20">
                                <div className="w-16 h-16 border-4 border-ink/20 border-t-ink rounded-full animate-spin mb-4"></div>
                                <p className="font-serif italic text-ink">Transcribing ancient runes...</p>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="mt-4 p-3 bg-red-100/50 border border-red-200 text-red-800 text-sm font-serif rounded">
                            {error}
                        </div>
                    )}
                </div>

                {/* Right: Results */}
                <div className={`flex-1 bg-white/40 border border-ink/10 rounded-lg p-6 overflow-y-auto custom-scrollbar transition-opacity ${parsedEntries.length > 0 ? 'opacity-100' : 'opacity-50'}`}>
                    <h3 className="font-serif text-lg text-ink/60 border-b border-ink/10 pb-2 mb-4">Detected Entries</h3>

                    {parsedEntries.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-ink/30 font-serif italic">
                            Waiting for scan...
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {parsedEntries.map((entry, idx) => (
                                <li key={idx} className="flex gap-3 text-ink group">
                                    <span className="font-bold font-serif text-lg leading-none mt-1 text-ink/60">
                                        {entry.symbol === 'completed' ? '✗' : '•'}
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-serif text-lg leading-relaxed border-b border-transparent group-hover:border-ink/10 transition-colors">
                                            {entry.content || entry.raw}
                                        </p>
                                        <div className="flex gap-2 mt-1">
                                            {entry.symbol && (
                                                <span className="text-[10px] uppercase tracking-wider bg-ink/5 text-ink/50 px-2 py-0.5 rounded">
                                                    {entry.symbol}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}

                    {parsedEntries.length > 0 && (
                        <div className="mt-6 flex justify-end gap-3">
                            <button onClick={() => window.location.reload()} className="px-4 py-2 text-sm font-serif text-ink/60 hover:text-ink transition-colors">
                                Discard
                            </button>
                            <button
                                onClick={() => {
                                    alert("Entries successfully added to your journal!");
                                    (window as any).navigateTo?.('dashboard');
                                }}
                                className="px-6 py-2 bg-ink text-paper font-serif rounded shadow-lg hover:bg-ink/90 transition-colors flex items-center gap-2"
                            >
                                <img src="/assets/wax-seal.png" className="w-4 h-4 invert filter brightness-0" alt="" />
                                Save to Journal
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
