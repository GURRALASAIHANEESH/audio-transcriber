"use client";

import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { useState } from "react";

export default function Navbar() {
    const router = useRouter();
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = async () => {
        setLoggingOut(true);
        await signOut({
            fetchOptions: {
                onSuccess: () => {
                    router.push("/login");
                },
            },
        });
    };

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <svg
                            className="w-5 h-5 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                            />
                        </svg>
                    </div>
                    <span className="text-lg font-semibold text-gray-900 tracking-tight">
                        Transcriber
                    </span>
                </div>

                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="text-sm font-medium text-gray-500 hover:text-gray-900 
                     bg-gray-50 hover:bg-gray-100 px-4 py-2 rounded-lg 
                     transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loggingOut ? "Logging out..." : "Log out"}
                </button>
            </div>
        </nav>
    );
}