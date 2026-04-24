"use client";

import { useState, useRef } from "react";

interface TranscriptResult {
    id: string;
    fileName: string;
    transcript: string;
    fileSize: number | null;
    createdAt: string;
}

interface UploadFormProps {
    onTranscribed: (result: TranscriptResult) => void;
}

export default function UploadForm({ onTranscribed }: UploadFormProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [dragOver, setDragOver] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFile = (selected: File | null) => {
        setError("");
        if (!selected) return;

        const validTypes = [
            "audio/mpeg", "audio/mp3", "audio/wav", "audio/webm",
            "audio/ogg", "audio/mp4", "audio/x-m4a", "audio/aac",
        ];
        const validExt = /\.(mp3|wav|webm|ogg|m4a|aac|mp4)$/i;

        if (!validTypes.includes(selected.type) && !selected.name.match(validExt)) {
            setError("Unsupported format. Use MP3, WAV, WebM, OGG, M4A, or AAC.");
            return;
        }

        if (selected.size > 10 * 1024 * 1024) {
            setError("File too large. Maximum 10MB.");
            return;
        }

        setFile(selected);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const dropped = e.dataTransfer.files[0];
        handleFile(dropped);
    };

    const handleSubmit = async () => {
        if (!file) return;

        setUploading(true);
        setError("");

        try {
            const formData = new FormData();
            formData.append("audio", file);

            const res = await fetch("/api/transcribe", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Something went wrong.");
                setUploading(false);
                return;
            }

            onTranscribed(data);
            setFile(null);
            if (inputRef.current) inputRef.current.value = "";
        } catch {
            setError("Network error. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Upload Audio</h2>
            <p className="text-sm text-gray-500 mb-5">
                Upload a short audio file (under 1 minute) to transcribe
            </p>

            <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`
          border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
          ${dragOver
                        ? "border-indigo-400 bg-indigo-50"
                        : file
                            ? "border-green-300 bg-green-50"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }
        `}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0] || null)}
                />

                {file ? (
                    <div className="space-y-2">
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-gray-900">{file.name}</p>
                        <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setFile(null);
                                if (inputRef.current) inputRef.current.value = "";
                            }}
                            className="text-xs text-red-500 hover:text-red-700 font-medium mt-1"
                        >
                            Remove
                        </button>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                            </svg>
                        </div>
                        <p className="text-sm text-gray-600">
                            <span className="font-medium text-indigo-600">Click to browse</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-400">MP3, WAV, WebM, OGG, M4A, AAC — Max 10MB</p>
                    </div>
                )}
            </div>

            {error && (
                <div className="mt-4 bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl border border-red-100">
                    {error}
                </div>
            )}

            <button
                onClick={handleSubmit}
                disabled={!file || uploading}
                className="mt-5 w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-2.5 rounded-xl
                   text-sm font-semibold hover:from-indigo-600 hover:to-purple-700
                   focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-2
                   disabled:opacity-40 disabled:cursor-not-allowed transition-all
                   shadow-sm shadow-indigo-500/20"
            >
                {uploading ? (
                    <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Transcribing...
                    </span>
                ) : (
                    "Transcribe Audio"
                )}
            </button>
        </div>
    );
}