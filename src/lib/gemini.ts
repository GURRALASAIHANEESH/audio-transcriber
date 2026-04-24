import { AssemblyAI } from "assemblyai";
import { GoogleGenerativeAI } from "@google/generative-ai";

const assemblyClient = process.env.ASSEMBLYAI_API_KEY
    ? new AssemblyAI({ apiKey: process.env.ASSEMBLYAI_API_KEY })
    : null;

const genAI = process.env.GEMINI_API_KEY
    ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    : null;

const SUPPORTED_AUDIO_TYPES = [
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/webm",
    "audio/ogg",
    "audio/mp4",
    "audio/x-m4a",
    "audio/aac",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function validateAudioFile(file: File): string | null {
    if (
        !SUPPORTED_AUDIO_TYPES.includes(file.type) &&
        !file.name.match(/\.(mp3|wav|webm|ogg|m4a|aac|mp4)$/i)
    ) {
        return "Unsupported audio format. Use MP3, WAV, WebM, OGG, M4A, or AAC.";
    }
    if (file.size > MAX_FILE_SIZE) {
        return "File too large. Maximum size is 10MB.";
    }
    return null;
}

async function transcribeWithGemini(
    audioBuffer: Buffer,
    mimeType: string
): Promise<string> {
    if (!genAI) throw new Error("Gemini API key not configured.");

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const audioBase64 = audioBuffer.toString("base64");

    const result = await model.generateContent([
        {
            inlineData: {
                mimeType: mimeType,
                data: audioBase64,
            },
        },
        {
            text: "Transcribe this audio accurately. Return only the transcription text, nothing else. If the audio is silent or unintelligible, respond with '[No speech detected]'.",
        },
    ]);

    const text = result.response.text();
    if (!text || text.trim().length === 0) {
        throw new Error("Gemini returned an empty transcription.");
    }
    return text.trim();
}

async function transcribeWithAssemblyAI(
    audioBuffer: Buffer
): Promise<string> {
    if (!assemblyClient) throw new Error("AssemblyAI API key not configured.");

    const transcript = await assemblyClient.transcripts.transcribe({
        audio: audioBuffer,
        speech_models: ["universal-2"] as any,
    });

    if (transcript.status === "error") {
        throw new Error(transcript.error || "AssemblyAI transcription failed.");
    }

    const text = transcript.text;
    if (!text || text.trim().length === 0) {
        throw new Error("No speech detected in the audio.");
    }
    return text.trim();
}

export async function transcribeAudio(
    audioBuffer: Buffer,
    mimeType: string,
    fileName: string = "audio.mp3"
): Promise<string> {
    // Try Gemini first (free tier)
    if (process.env.GEMINI_API_KEY) {
        try {
            console.log("Attempting transcription with Gemini...");
            const result = await transcribeWithGemini(audioBuffer, mimeType);
            console.log("Gemini transcription successful.");
            return result;
        } catch (err) {
            console.warn("Gemini failed, falling back to AssemblyAI:", (err as Error).message);
        }
    }

    // Fallback to AssemblyAI
    if (process.env.ASSEMBLYAI_API_KEY) {
        try {
            console.log("Attempting transcription with AssemblyAI...");
            const result = await transcribeWithAssemblyAI(audioBuffer);
            console.log("AssemblyAI transcription successful.");
            return result;
        } catch (err) {
            throw new Error(`AssemblyAI also failed: ${(err as Error).message}`);
        }
    }

    throw new Error("No transcription API available. Set GEMINI_API_KEY or ASSEMBLYAI_API_KEY.");
}