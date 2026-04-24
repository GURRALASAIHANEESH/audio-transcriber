import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "Audio Transcriber",
    description: "Admin audio transcription tool",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}