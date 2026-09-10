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
                    className="w-full py-4 border border-zinc-200 text-zinc-400 text-sm font-semibold tracking-widest uppercase cursor-not-allowed"
                >
                    Sold Out
                </button>
                <p className="text-xs text-zinc-400 text-center">
                    Check back later or{" "}
                    <a
                        href={`https://wa.me/919082725395?text=${encodeURIComponent(
                            `Hi! I'd like to be notified when "${product.name}" is back in stock.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-black transition-colors"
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
                <span className="text-xs text-zinc-400">
                    {product.available <= 3
                        ? `Only ${product.available} left!`
                        : `Max ${product.available}`}
                </span>
            </div>

            <button
                onClick={handleAdd}
                className={`w-full py-4 text-sm font-semibold tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 ${added
                        ? "bg-white border border-black text-black"
                        : "bg-black text-white hover:bg-zinc-800"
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
                <div className="text-center">
                    <Link
                        href="/cart"
                        className="text-xs underline text-zinc-500 hover:text-black transition-colors"
                    >
                        View Cart →
                    </Link>
                </div>
            )}
        </div>
    );
}
