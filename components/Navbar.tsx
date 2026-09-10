"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { ShoppingBag } from "./icons";

const SHOP_NAME =
    process.env.NEXT_PUBLIC_SHOP_NAME || "i.got.some.cooltshirts";

export default function Navbar() {
    const { itemCount } = useCart();

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-zinc-200">
            <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo / Shop name */}
                <Link
                    href="/"
                    className="text-sm font-semibold tracking-widest uppercase hover:opacity-60 transition-opacity"
                >
                    {SHOP_NAME}
                </Link>

                {/* Right — IG link + Cart */}
                <div className="flex items-center gap-6">
                    <a
                        href={process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "https://www.instagram.com/i.got.some.cooltshirts/"}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram"
                        className="text-zinc-500 hover:text-black transition-colors"
                    >
                        <svg
                            width="20"
                            height="20"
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
                        className="relative text-zinc-700 hover:text-black transition-colors"
                        aria-label="Cart"
                    >
                        <ShoppingBag />
                        {itemCount > 0 && (
                            <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full px-1">
                                {itemCount > 99 ? "99+" : itemCount}
                            </span>
                        )}
                    </Link>
                </div>
            </nav>
        </header>
    );
}
