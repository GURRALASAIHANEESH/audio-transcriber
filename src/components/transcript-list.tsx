"use client";

interface Transcript {
    id: string;
    fileName: string;
    transcript: string;
    fileSize: number | null;
    createdAt: string;
}

interface TranscriptListProps {
    transcripts: Transcript[];
    loading: boolean;
}

export default function TranscriptList({ transcripts, loading }: TranscriptListProps) {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    };

    const formatSize = (bytes: number | null) => {
        if (!bytes) return "";
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    if (loading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-5">Transcripts</h2>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                            <div className="h-4 bg-gray-100 rounded-lg w-1/3 mb-2" />
                            <div className="h-3 bg-gray-100 rounded-lg w-full mb-1" />
                            <div className="h-3 bg-gray-100 rounded-lg w-2/3" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-gray-900">Transcripts</h2>
                {transcripts.length > 0 && (
                    <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full">
                        {transcripts.length}
                    </span>
                )}
            </div>

            {transcripts.length === 0 ? (
                <div className="text-center py-12">
                    <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <svg className="w-7 h-7 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                        </svg>
                    </div>
                    <p className="text-sm text-gray-500">No transcripts yet</p>
                    <p className="text-xs text-gray-400 mt-1">Upload an audio file to get started</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {transcripts.map((t) => (
                        <div
                            key={t.id}
                            className="border border-gray-100 rounded-xl p-4 hover:border-gray-200 transition-colors"
                        >
                            <div className="flex items-start justify-between gap-4 mb-2">
                                <div className="flex items-center gap-2 min-w-0">
                                    <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                                        </svg>
                                    </div>
                                    <span className="text-sm font-medium text-gray-900 truncate">
                                        {t.fileName}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    {t.fileSize && (
                                        <span className="text-xs text-gray-400">{formatSize(t.fileSize)}</span>
                                    )}
                                </div>
                            </div>

                            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap pl-10">
                                {t.transcript}
                            </p>

                            <p className="text-xs text-gray-400 mt-3 pl-10">
                                {formatDate(t.createdAt)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}