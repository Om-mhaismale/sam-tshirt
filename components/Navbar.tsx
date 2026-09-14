"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ShoppingBag } from "./icons";

const SHOP_NAME =
    process.env.NEXT_PUBLIC_SHOP_NAME || "i.got.some.cooltshirts";

export default function Navbar() {
    const { itemCount } = useCart();

    return (
        <header className="fixed top-0 left-0 right-0 z-50 pt-3 sm:pt-4 px-3 sm:px-6 w-full pointer-events-none transition-all duration-300">
            <nav className="pointer-events-auto max-w-5xl mx-auto h-14 sm:h-16 px-4 sm:px-6 flex items-center justify-between rounded-full bg-[#0A0A0A]/60 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
                {/* Logo / Shop name */}
                <Link
                    href="/"
                    className="flex items-center gap-2.5 group"
                    aria-label="Home"
                >
                    <span className="text-[#CCFF00] font-black text-lg tracking-tighter leading-none select-none group-hover:scale-105 transition-transform">
                        IGS
                    </span>
                    <span className="text-xs font-semibold tracking-widest uppercase text-white/80 group-hover:text-white transition-colors">
                        {SHOP_NAME}
                    </span>
                </Link>

                {/* Right — Catalog Link + IG link + Cart */}
                <div className="flex items-center gap-2 sm:gap-4">
                    <Link
                        href="/#catalog"
                        className="text-xs font-semibold tracking-widest uppercase text-neutral-400 hover:text-white px-3 py-1.5 rounded-full hover:bg-white/5 transition-all hidden sm:inline-block"
                    >
                        Drops
                    </Link>

                    <a
                        href={process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "https://www.instagram.com/i.got.some.cooltshirts/"}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="p-2 rounded-full text-neutral-400 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center"
                    >
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                    </a>

                    <Link
                        href="/cart"
                        className="relative p-2 rounded-full text-neutral-300 hover:text-white hover:bg-white/5 transition-all flex items-center justify-center"
                        aria-label="Cart"
                    >
                        <ShoppingBag size={20} />
                        {itemCount > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#CCFF00] text-[#0A0A0A] text-[10px] font-black flex items-center justify-center rounded-full px-1 shadow-[0_0_12px_rgba(204,255,0,0.5)]">
                                {itemCount > 99 ? "99+" : itemCount}
                            </span>
                        )}
                    </Link>
                </div>
            </nav>
        </header>
    );
}
