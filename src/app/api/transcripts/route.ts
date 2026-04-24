import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { transcript } from "@/lib/schema";
import { desc } from "drizzle-orm";

export async function GET() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const transcripts = await db
        .select({
            id: transcript.id,
            fileName: transcript.fileName,
            transcript: transcript.transcript,
            fileSize: transcript.fileSize,
            createdAt: transcript.createdAt,
        })
        .from(transcript)
        .orderBy(desc(transcript.createdAt));

    return NextResponse.json(transcripts);
}