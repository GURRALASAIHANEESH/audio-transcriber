"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/navbar";
import UploadForm from "@/components/upload-form";
import TranscriptList from "@/components/transcript-list";

interface Transcript {
    id: string;
    fileName: string;
    transcript: string;
    fileSize: number | null;
    createdAt: string;
}

export default function DashboardPage() {
    const [transcripts, setTranscripts] = useState<Transcript[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTranscripts = async () => {
        try {
            const res = await fetch("/api/transcripts");
            if (res.ok) {
                const data = await res.json();
                setTranscripts(data);
            }
        } catch {
            console.error("Failed to fetch transcripts");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTranscripts();
    }, []);

    const handleTranscribed = (result: Transcript) => {
        setTranscripts((prev) => [result, ...prev]);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <Navbar />
            <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
                <UploadForm onTranscribed={handleTranscribed} />
                <TranscriptList transcripts={transcripts} loading={loading} />
            </main>
        </div>
    );
}