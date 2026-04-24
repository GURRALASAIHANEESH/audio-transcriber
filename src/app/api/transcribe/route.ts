import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { transcript } from "@/lib/schema";
import { validateAudioFile, transcribeAudio } from "@/lib/gemini";

export async function POST(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const formData = await request.formData();
        const file = formData.get("audio") as File | null;

        if (!file) {
            return NextResponse.json(
                { error: "No audio file provided." },
                { status: 400 }
            );
        }

        const validationError = validateAudioFile(file);
        if (validationError) {
            return NextResponse.json({ error: validationError }, { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const transcriptText = await transcribeAudio(buffer, file.type, file.name);

        const [saved] = await db
            .insert(transcript)
            .values({
                fileName: file.name,
                transcript: transcriptText,
                fileSize: file.size,
            })
            .returning();

        return NextResponse.json({
            id: saved.id,
            fileName: saved.fileName,
            transcript: saved.transcript,
            createdAt: saved.createdAt,
        });
    } catch (error) {
        console.error("Transcription failed:", error);

        const message =
            error instanceof Error ? error.message : "Transcription failed.";

        return NextResponse.json(
            { error: `Transcription failed: ${message}` },
            { status: 500 }
        );
    }
}