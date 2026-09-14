"use client";

import { useState } from "react";
import { Product } from "@/types";
import StatusBadge from "./StatusBadge";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Check } from "./icons";

interface ProductCardProps {
    product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
    const { addItem } = useCart();
    const [imageError, setImageError] = useState(false);
    const [added, setAdded] = useState(false);
    const isSoldOut = product.status === "Sold Out";

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isSoldOut) return;
        addItem(product, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 1800);
    };

    const hasValidImage = Boolean(product.image_url && product.image_url.trim() !== "" && !imageError);

    return (
        <Link
            href={`/product/${product.id}`}
            className={`group block relative bg-[#121212] border border-white/10 hover:border-[#CCFF00]/80 transition-all duration-300 rounded-sm overflow-hidden flex flex-col justify-between hover:shadow-[0_0_24px_rgba(204,255,0,0.14)] ${
                isSoldOut ? "opacity-60 cursor-not-allowed" : ""
            }`}
            tabIndex={isSoldOut ? -1 : 0}
        >
            {/* Image area */}
            <div className="relative w-full aspect-square overflow-hidden bg-[#18181b]">
                {hasValidImage ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setImageError(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-900 group-hover:bg-neutral-800 transition-colors duration-300">
                        <span className="text-5xl select-none group-hover:scale-110 transition-transform duration-300">
                            {product.category === "T-Shirt" ? "👕" : "🧦"}
                        </span>
                        <span className="text-[10px] tracking-[0.2em] uppercase text-neutral-500 mt-2">
                            {product.category}
                        </span>
                    </div>
                )}

                {/* Sold-out overlay */}
                {isSoldOut && (
                    <div className="absolute inset-0 bg-[#0A0A0A]/85 backdrop-blur-[2px] flex items-center justify-center z-10">
                        <span className="text-xs font-bold tracking-[0.3em] uppercase text-neutral-400 border border-white/20 px-3 py-1 bg-black/60">
                            Sold Out
                        </span>
                    </div>
                )}

                {/* Available indicator — last few */}
                {!isSoldOut && product.available > 0 && product.available <= 3 && (
                    <div className="absolute top-2.5 left-2.5 z-10">
                        <span className="text-[10px] font-black tracking-wider uppercase bg-[#CCFF00] text-[#0A0A0A] px-2 py-0.5 shadow-sm">
                            Only {product.available} left
                        </span>
                    </div>
                )}

                {/* Quick Add to Cart button on hover */}
                {!isSoldOut && (
                    <div className="absolute inset-x-2.5 bottom-2.5 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 translate-y-2 group-hover:translate-y-0">
                        <button
                            type="button"
                            onClick={handleQuickAdd}
                            className={`w-full py-2.5 text-xs font-bold tracking-widest uppercase transition-all duration-200 flex items-center justify-center gap-1.5 shadow-md ${
                                added
                                    ? "bg-white text-black"
                                    : "bg-[#CCFF00] hover:bg-white text-[#0A0A0A]"
                            }`}
                        >
                            {added ? (
                                <>
                                    <Check size={14} /> Added to Bag
                                </>
                            ) : (
                                "Quick Add"
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h3
                            className={`text-sm font-semibold tracking-tight leading-snug transition-colors group-hover:text-[#CCFF00] ${
                                isSoldOut ? "text-neutral-500" : "text-white"
                            }`}
                        >
                            {product.name}
                        </h3>
                        <StatusBadge status={product.status} />
                    </div>
                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                        {product.description}
                    </p>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-white/5">
                    <p
                        className={`text-base font-black tracking-tight ${
                            isSoldOut ? "text-neutral-500" : "text-white"
                        }`}
                    >
                        ₹{product.price.toLocaleString("en-IN")}
                    </p>
                    <span className="text-[10px] uppercase tracking-widest text-neutral-500 group-hover:text-[#CCFF00] transition-colors">
                        View &rarr;
                    </span>
                </div>
            </div>

            {/* Bottom accent border indicator */}
            {!isSoldOut && (
                <div className="h-[2px] w-full bg-[#CCFF00] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            )}
        </Link>
    );
}
