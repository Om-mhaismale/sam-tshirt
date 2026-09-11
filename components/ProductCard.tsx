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
            className={`group block relative border border-zinc-200 hover:border-black transition-all duration-300 ${isSoldOut ? "pointer-events-none" : ""
                }`}
            tabIndex={isSoldOut ? -1 : 0}
        >
            {/* Image area */}
            <div className="relative w-full aspect-square overflow-hidden bg-zinc-100">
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
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 group-hover:from-zinc-200 group-hover:to-zinc-300 transition-all duration-500">
                        <span className="text-6xl font-extralight text-zinc-300 select-none group-hover:scale-110 transition-transform duration-500">
                            {product.category === "T-Shirt" ? "👕" : "🧦"}
                        </span>
                    </div>
                )}

                {/* Sold-out overlay */}
                {isSoldOut && (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                        <span className="text-xs font-bold tracking-[0.3em] uppercase text-zinc-400">
                            Sold Out
                        </span>
                    </div>
                )}

                {/* Available indicator — last few */}
                {!isSoldOut && product.available <= 3 && (
                    <div className="absolute top-2 left-2 z-10">
                        <span className="text-[10px] font-semibold tracking-wider uppercase bg-black text-white px-2 py-0.5">
                            Only {product.available} left
                        </span>
                    </div>
                )}

                {/* Quick Add to Cart button on hover */}
                {!isSoldOut && (
                    <div className="absolute inset-x-2 bottom-2 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                        <button
                            type="button"
                            onClick={handleQuickAdd}
                            className={`w-full py-2.5 text-xs font-semibold tracking-wider uppercase backdrop-blur-md transition-all duration-200 flex items-center justify-center gap-1.5 shadow-sm ${added
                                ? "bg-white text-black border border-black"
                                : "bg-black/90 hover:bg-black text-white"
                            }`}
                        >
                            {added ? (
                                <>
                                    <Check size={14} /> Added
                                </>
                            ) : (
                                "Add to Cart"
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                    <h3
                        className={`text-sm font-medium leading-snug ${isSoldOut ? "text-zinc-400" : "text-black"
                            }`}
                    >
                        {product.name}
                    </h3>
                    <StatusBadge status={product.status} />
                </div>
                <p className="text-xs text-zinc-500 line-clamp-2">
                    {product.description}
                </p>
                <p
                    className={`text-base font-semibold ${isSoldOut ? "text-zinc-400" : "text-black"
                        }`}
                >
                    ₹{product.price.toLocaleString("en-IN")}
                </p>
            </div>

            {/* Hover reveal bar */}
            {!isSoldOut && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            )}
        </Link>
    );
}
