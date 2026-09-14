"use client";

import { useState } from "react";
import { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import QuantitySelector from "@/components/QuantitySelector";
import { Check } from "@/components/icons";
import Link from "next/link";

interface AddToCartSectionProps {
    product: Product;
}

export default function AddToCartSection({ product }: AddToCartSectionProps) {
    const { addItem } = useCart();
    const [qty, setQty] = useState(1);
    const [added, setAdded] = useState(false);
    const isSoldOut = product.status === "Sold Out";

    const handleAdd = () => {
        if (isSoldOut) return;
        addItem(product, qty);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    if (isSoldOut) {
        return (
            <div className="space-y-3">
                <button
                    disabled
                    className="w-full py-4 border border-white/10 text-neutral-500 text-sm font-semibold tracking-widest uppercase cursor-not-allowed bg-[#121212]"
                >
                    Sold Out
                </button>
                <p className="text-xs text-neutral-400 text-center">
                    Check back later or{" "}
                    <a
                        href={`https://wa.me/919082725395?text=${encodeURIComponent(
                            `Hi! I'd like to be notified when "${product.name}" is back in stock.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline text-[#CCFF00] hover:text-white transition-colors"
                    >
                        message us on WhatsApp
                    </a>{" "}
                    to be notified.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <QuantitySelector value={qty} max={product.available} onChange={setQty} />
                <span className="text-xs text-neutral-400">
                    {product.available <= 3
                        ? `Only ${product.available} left in stock!`
                        : `Max ${product.available}`}
                </span>
            </div>

            <button
                onClick={handleAdd}
                className={`w-full py-4 text-sm font-black tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                    added
                        ? "bg-white text-black"
                        : "bg-[#CCFF00] hover:bg-white text-[#0A0A0A] shadow-[0_0_20px_rgba(204,255,0,0.2)]"
                }`}
            >
                {added ? (
                    <>
                        <Check size={16} /> Added to Cart
                    </>
                ) : (
                    "Add to Cart"
                )}
            </button>

            {added && (
                <div className="border border-white/10 bg-[#141414] p-3 flex items-center justify-between gap-3 animate-in fade-in duration-200 rounded-sm">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 bg-[#1b1b1f] border border-white/10 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-sm">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-xl" role="img" aria-label={product.category}>
                                    {product.category === "T-Shirt" ? "👕" : "🧦"}
                                </span>
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{product.name}</p>
                            <p className="text-[11px] text-[#CCFF00]">Added to Cart ({qty})</p>
                        </div>
                    </div>
                    <Link
                        href="/cart"
                        className="text-xs font-bold uppercase tracking-wider text-white hover:text-[#CCFF00] transition-colors whitespace-nowrap flex-shrink-0"
                    >
                        View Cart →
                    </Link>
                </div>
            )}
        </div>
    );
}
