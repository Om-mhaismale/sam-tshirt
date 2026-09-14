import { Sparkles, ArrowDown, Zap } from "lucide-react";
import Link from "next/link";

interface CompactHeroProps {
    inStockCount: number;
}

export default function CompactHero({ inStockCount }: CompactHeroProps) {
    return (
        <section className=" py-12 md:py-1 mb-12">
            {/* Ambient subtle glow */}
            <div
                className="absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl pointer-events-none"
                style={{ background: "radial-gradient(circle, #CCFF00 0%, #10b981 50%, transparent 80%)" }}
                aria-hidden="true"
            />
            <div
                className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full opacity-10 blur-3xl pointer-events-none"
                style={{ background: "radial-gradient(circle, #06b6d4 0%, #CCFF00 50%, transparent 80%)" }}
                aria-hidden="true"
            />

            <div className="relative max-w-4xl">
                {/* Badge with gradient glow */}
                <div className="inline-flex items-center gap-2 border border-[#CCFF00]/30 bg-gradient-to-r from-[#CCFF00]/15 via-[#CCFF00]/5 to-transparent text-[#CCFF00] text-[11px] font-bold tracking-[0.25em] uppercase px-3.5 py-1.5 mb-6 rounded-full shadow-[0_0_15px_rgba(204,255,0,0.15)]">
                    <Sparkles size={12} strokeWidth={2} />
                    <span>Est. 2024 · Limited Drops</span>
                </div>

                {/* Main Headline with Gradient Effect */}
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[0.95] text-white mb-6">
                    COOL THREADS.
                    <br />
                    <span className="bg-gradient-to-r from-[#CCFF00] via-[#E2FF66] to-[#70FFAF] bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(204,255,0,0.2)]">
                        MAXIMUM EDGE.
                    </span>
                </h1>

                {/* Sub-text */}
                <p className="text-sm md:text-base text-neutral-400 max-w-lg leading-relaxed mb-8">
                    Minimal drops. Curated batches. Browse the pieces below, add to cart,
                    and we'll handle the rest over WhatsApp.
                </p>

                {/* Interactive Action Row */}
                <div className="flex flex-wrap items-center gap-4">
                    <a
                        href="#catalog"
                        id="scroll-to-catalog"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#CCFF00] via-[#D6FF33] to-[#CCFF00] hover:from-white hover:to-neutral-100 text-[#0A0A0A] text-xs font-black tracking-widest uppercase px-6 py-3.5 transition-all duration-200 shadow-[0_0_22px_rgba(204,255,0,0.3)] hover:shadow-[0_0_25px_rgba(255,255,255,0.4)]"
                    >
                        <span>Explore Drops</span>
                        <ArrowDown size={14} strokeWidth={2.5} className="animate-bounce" />
                    </a>

                    <a
                        href={process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "https://www.instagram.com/i.got.some.cooltshirts/"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-white/15 hover:border-white/40 bg-white/[0.02] hover:bg-white/[0.05] text-neutral-300 hover:text-white text-xs font-semibold tracking-widest uppercase px-5 py-3.5 transition-all duration-200"
                    >
                        <span>Instagram Drop Radar</span>
                    </a>
                </div>

                {/* Stats / Highlight Pills with subtle gradient cards */}
                <div className="grid grid-cols-3 gap-3 mt-10 max-w-lg">
                    <div className="flex flex-col bg-gradient-to-b from-white/[0.05] to-white/[0.01] border border-white/10 rounded-xl p-3.5 backdrop-blur-sm">
                        <span className="text-lg font-black text-[#CCFF00]">{inStockCount}</span>
                        <span className="text-[10px] uppercase tracking-wider text-neutral-400">Items Live</span>
                    </div>
                    <div className="flex flex-col bg-gradient-to-b from-white/[0.05] to-white/[0.01] border border-white/10 rounded-xl p-3.5 backdrop-blur-sm">
                        <span className="text-lg font-black text-white">100%</span>
                        <span className="text-[10px] uppercase tracking-wider text-neutral-400">WhatsApp Easy</span>
                    </div>
                    <div className="flex flex-col bg-gradient-to-b from-white/[0.05] to-white/[0.01] border border-white/10 rounded-xl p-3.5 backdrop-blur-sm">
                        <span className="text-lg font-black text-white">24H</span>
                        <span className="text-[10px] uppercase tracking-wider text-neutral-400">Dispatch</span>
                    </div>
                </div>
            </div>

            {/* Gradient Section Divider */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-[#CCFF00]/30 to-transparent mt-12 md:mt-16" />
        </section>
    );
}
