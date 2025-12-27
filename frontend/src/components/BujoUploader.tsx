import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utilitiy for tailwind classes
function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

type Line = {
    _id: string;
    line_id: string;
    bbox: [number, number, number, number];
    text: string;
    symbol: string;
    type: string;
    status: string;
    ocr_confidence: number;
};

type JobResult = {
    status: 'queued' | 'processing' | 'done' | 'failed';
    result?: {
        items: Line[];
        dashboardSummary: {
            todo: number;
            in_progress: number;
            completed: number;
            events_pending: number;
            events_done: number;
        };
        exportPaths: { taskpaper: string; markdown: string };
    };
    error?: string;
};

export default function BujoUploader() {
    const [jobId, setJobId] = useState<string | null>(null);
    const [lines, setLines] = useState<Line[]>([]);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [showBoxes, setShowBoxes] = useState(true);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Poll for job status
    const { data: jobData, isFetching } = useQuery<JobResult>({
        queryKey: ['job', jobId],
        queryFn: async () => {
            const res = await axios.get(`http://localhost:3000/job/${jobId}`);
            return res.data as JobResult;
        },
        enabled: !!jobId,
        refetchInterval: (query) => {
            const data = query.state.data;
            return (data?.status === 'done' || data?.status === 'failed' ? false : 2000);
        },
    });

    // Update local state when job is done
    useEffect(() => {
        if (jobData?.status === 'done' && jobData.result) {
            setLines(jobData.result.items);
        }
    }, [jobData]);

    // Draw BBoxes
    useEffect(() => {
        if (!imageSrc || !lines.length || !canvasRef.current) return;
        const img = new Image();
        img.src = imageSrc;
        img.onload = () => {
            const canvas = canvasRef.current!;
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(img, 0, 0);

            if (showBoxes) {
                lines.forEach((line) => {
                    const [x, y, w, h] = line.bbox;
                    ctx.strokeStyle = 'rgba(0, 123, 255, 0.6)';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(x, y, w, h);
                });
            }
        };
    }, [imageSrc, lines, showBoxes]);

    // Upload Mutation
    const uploadMutation = useMutation({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append('file', file);
            const res = await axios.post('http://localhost:3000/upload', formData);
            return res.data; // { jobId, status }
        },
        onSuccess: (data, variables) => {
            setJobId(data.jobId);
            setImageSrc(URL.createObjectURL(variables)); // Preview uploaded image
        },
    });

    // Save Mutation
    const saveMutation = useMutation({
        mutationFn: async (corrections: Line[]) => {
            await axios.post(`http://localhost:3000/job/${jobId}/confirm`, { corrections });
        },
        onSuccess: () => {
            alert("Saved and exports regenerated!");
        }
    });

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: (acceptedFiles: File[]) => {
            if (acceptedFiles.length > 0) uploadMutation.mutate(acceptedFiles[0]);
        },
        accept: { 'image/*': ['.png', '.jpeg', '.jpg'] },
        multiple: false
    });

    const handleLineChange = (index: number, field: keyof Line, value: any) => {
        const newLines = [...lines];
        newLines[index] = { ...newLines[index], [field]: value };
        setLines(newLines);
    };

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-4">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <header className="mb-8">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                                Joural AI
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                Digitize your bullet journal — upload a page and we’ll extract bullets.
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <a
                                className="hidden sm:inline-block text-sm px-3 py-2 border rounded-md hover:bg-slate-100"
                                href="#"
                            >
                                Docs
                            </a>
                            <button
                                onClick={() => { /* optional: open example images */ }}
                                className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm rounded-md shadow-sm hover:bg-blue-700"
                            >
                                Upload example
                            </button>
                        </div>
                    </div>
                </header>

                {/* Main Card */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Upload / Preview */}
                    <div className="space-y-6">
                        {/* Upload area / Dropzone card */}
                        {!jobId && (
                            <div
                                {...getRootProps()}
                                className={cn(
                                    "rounded-2xl border-2 border-dashed p-8 bg-white shadow-sm flex flex-col items-center justify-center text-center transition-all",
                                    isDragActive ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-blue-300"
                                )}
                                style={{ minHeight: 220 }}
                            >
                                <input {...getInputProps()} />
                                <svg className="w-12 h-12 text-slate-400 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                    <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M12 3v12" />
                                    <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M8 7l4-4 4 4" />
                                    <path strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" d="M21 21H3" />
                                </svg>
                                <h3 className="text-lg font-medium text-slate-900">Drop a journal page here</h3>
                                <p className="text-sm text-slate-500 mt-1">PNG / JPG — single page. Or click to select a file.</p>
                                <button
                                    type="button"
                                    onClick={() => {/* fallback click if needed */ }}
                                    className="mt-4 px-4 py-2 text-sm bg-white border rounded-md hover:bg-slate-50"
                                >
                                    Choose file
                                </button>
                            </div>
                        )}

                        {/* While processing — skeleton card / spinner */}
                        {jobId && jobData?.status !== 'done' && (
                            <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 text-center">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="animate-spin w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full"></div>
                                    <div className="text-sm text-slate-700">
                                        Processing your page...
                                        <div className="text-xs text-slate-500 mt-1">{jobData?.status}</div>
                                    </div>

                                    <div className="w-full max-w-sm mt-4">
                                        {/* small placeholder preview */}
                                        <div className="h-40 bg-slate-100 rounded-lg animate-pulse" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Completed: Image preview + toolbar */}
                        {jobData?.status === 'done' && (
                            <div className="rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                                {/* Toolbar */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <button
                                            className="px-3 py-1 text-sm bg-slate-100 rounded hover:bg-slate-200"
                                            onClick={() => {
                                                setShowBoxes(prev => !prev)
                                            }}
                                        >
                                            {showBoxes ? "Hide Boxes" : "Show Boxes"}
                                        </button>
                                        <button
                                            className="px-3 py-1 text-sm bg-slate-100 rounded hover:bg-slate-200"
                                            onClick={() => {
                                                // zoom in/out or download
                                            }}
                                        >
                                            Zoom
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {jobData.result?.exportPaths?.taskpaper && (
                                            <a
                                                href={`http://localhost:3000/${jobData.result.exportPaths.taskpaper}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-sm text-blue-600 underline"
                                            >
                                                Download TaskPaper
                                            </a>
                                        )}
                                        <button
                                            onClick={() => {
                                                setJobId(null);
                                                setLines([]);
                                                setImageSrc(null);
                                            }}
                                            className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100"
                                        >
                                            New Upload
                                        </button>
                                    </div>
                                </div>

                                {/* Preview + Canvas container */}
                                <div className="w-full rounded-lg border border-gray-100 overflow-hidden bg-slate-50">
                                    <div className="relative w-full" style={{ minHeight: 420, maxHeight: 720 }}>
                                        {/* The image for sizing - keep it visually contained */}
                                        {imageSrc && (
                                            <img
                                                src={imageSrc}
                                                alt="uploaded preview"
                                                className="w-full h-full object-contain bg-white"
                                            />
                                        )}

                                        {/* Canvas stacked on top (absolute) */}
                                        <div className="pointer-events-none absolute inset-0 flex items-start justify-start p-2">
                                            <canvas
                                                ref={canvasRef}
                                                className="w-full h-full"
                                                style={{ imageRendering: 'crisp-edges' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right: Extracted lines editor */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-slate-900">Extracted Items</h2>
                            <div className="text-sm text-slate-500">{lines.length} items</div>
                        </div>

                        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm max-h-[640px] overflow-auto">
                            {lines.length === 0 && jobData?.status !== 'done' && (
                                <div className="text-sm text-slate-500">No items yet — upload a page to get started.</div>
                            )}

                            {lines.map((line, idx) => (
                                <div key={line._id || idx} className="flex items-start gap-3 py-3 border-b last:border-b-0">
                                    <select
                                        value={line.symbol}
                                        onChange={(e) => handleLineChange(idx, 'symbol', e.target.value)}
                                        className="mt-1 p-1 border rounded bg-white text-sm"
                                    >
                                        <option value=".">.</option>
                                        <option value="O">O</option>
                                        <option value="filled_o">●</option>
                                        <option value="X">X</option>
                                        <option value="/">/</option>
                                        <option value="none">note</option>
                                    </select>

                                    <div className="flex-1">
                                        <input
                                            value={line.text}
                                            onChange={(e) => handleLineChange(idx, 'text', e.target.value)}
                                            className="w-full text-sm bg-transparent border-b border-gray-100 focus:border-blue-300 outline-none py-1"
                                        />
                                        <div className="flex items-center justify-between mt-1">
                                            <div className="text-xs text-slate-400">
                                                OCR: {Math.round(line.ocr_confidence * 100) / 100}
                                            </div>
                                            <div className="text-xs">
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded text-xs",
                                                    line.status === 'open' ? "bg-red-100 text-red-700" :
                                                        line.status === 'completed' ? "bg-green-100 text-green-700" :
                                                            "bg-gray-100 text-gray-700"
                                                )}>
                                                    {line.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-center gap-2">
                                        <button
                                            onClick={() => {
                                                // Optionally focus/highlight bounding box — you can implement a state to highlight.
                                            }}
                                            className="text-xs px-2 py-1 bg-slate-100 rounded hover:bg-slate-200"
                                        >
                                            Focus
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Save / Actions */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => saveMutation.mutate(lines)}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            >
                                Save Corrections
                            </button>
                            <button
                                onClick={() => {
                                    // optional: export preview as image
                                }}
                                className="px-4 py-2 border rounded-md hover:bg-slate-50"
                            >
                                Export PNG
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
