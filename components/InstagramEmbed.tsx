"use client";

import { useEffect } from "react";

interface InstagramEmbedProps {
    postUrl: string;
}

export default function InstagramEmbed({ postUrl }: InstagramEmbedProps) {
    useEffect(() => {
        // Load or re-process Instagram embed script
        if (typeof window !== "undefined") {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const win = window as any;
            if (win.instgrm) {
                win.instgrm.Embeds.process();
            } else {
                const script = document.createElement("script");
                script.src = "//www.instagram.com/embeds.js";
                script.async = true;
                document.body.appendChild(script);
            }
        }
    }, [postUrl]);

    // Normalize URL — strip trailing slash, ensure it ends with /
    const normalizedUrl = postUrl.replace(/\/$/, "") + "/";
    const isSpecificPost =
        normalizedUrl.includes("/p/") || normalizedUrl.includes("/reel/");

    if (!isSpecificPost) {
        return (
            <div className="w-full aspect-square bg-zinc-100 border border-zinc-200 flex flex-col items-center justify-center gap-3">
                <svg
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-zinc-400"
                >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="3" />
                    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
                </svg>
                <a
                    href={postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm underline text-zinc-500 hover:text-black transition-colors"
                >
                    View on Instagram
                </a>
            </div>
        );
    }

    return (
        <div className="w-full overflow-hidden">
            <blockquote
                className="instagram-media"
                data-instgrm-captioned
                data-instgrm-permalink={normalizedUrl}
                data-instgrm-version="14"
                style={{
                    background: "#FFF",
                    border: "0",
                    borderRadius: "0",
                    boxShadow: "none",
                    display: "block",
                    margin: "0 auto",
                    minWidth: "326px",
                    padding: "0",
                    width: "100%",
                }}
            />
        </div>
    );
}
