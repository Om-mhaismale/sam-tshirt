"use client";

import { useEffect, useState, useCallback } from "react";
import { useCart } from "@/context/CartContext";
import { getProductsClient, submitOrder, buildWhatsAppUrl } from "@/lib/sheets";
import { CartItem, OrderResult } from "@/types";
import QuantitySelector from "@/components/QuantitySelector";
import { X, WhatsApp, AlertTriangle, Check } from "@/components/icons";
import Link from "next/link";
import { Product } from "@/types";

function CartItemThumbnail({ product }: { product: Product }) {
    const [imageError, setImageError] = useState(false);

    return (
        <div className="w-16 h-16 bg-[#18181b] border border-white/10 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-sm relative">
            {product.image_url && !imageError ? (
                <img
                    src={product.image_url}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                />
            ) : (
                <span className="text-2xl select-none" role="img" aria-label={product.category}>
                    {product.category === "T-Shirt" ? "👕" : "🧦"}
                </span>
            )}
        </div>
    );
}

export default function CartPage() {
    const { cartItems, removeItem, updateQty, cartTotal, syncStock } = useCart();
    const [syncing, setSyncing] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [failedItems, setFailedItems] = useState<string[]>([]);
    const [orderSuccess, setOrderSuccess] = useState(false);

    const syncStockFresh = useCallback(async () => {
        setSyncing(true);
        try {
            const fresh = await getProductsClient();
            syncStock(fresh);
        } catch {
            // silently continue with stale data
        } finally {
            setSyncing(false);
        }
    }, [syncStock]);

    useEffect(() => {
        syncStockFresh();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleSubmit = async () => {
        if (cartItems.length === 0) return;
        setSubmitting(true);
        setError(null);
        setFailedItems([]);

        try {
            const orderItems = cartItems.map((ci) => ({
                id: ci.product.id,
                quantity: ci.quantity,
            }));

            const result: OrderResult = await submitOrder(orderItems);

            if (result.failed && result.failed.length > 0) {
                // Some items failed — show which ones and remove from cart
                setFailedItems(result.failed);
                result.failed.forEach((id) => removeItem(id));

                // If all items failed, don't redirect
                const remaining = cartItems.filter(
                    (ci) => !result.failed.includes(ci.product.id)
                );
                if (remaining.length > 0 && result.success) {
                    // Partial success — redirect after short delay
                    setTimeout(() => {
                        const url = buildWhatsAppUrl(cartItems, cartTotal);
                        window.location.href = url;
                    }, 2000);
                } else {
                    setError("Some items in your cart just sold out and were removed.");
                }
            } else if (result.success) {
                setOrderSuccess(true);
                const url = buildWhatsAppUrl(cartItems, cartTotal);
                window.location.href = url;
            } else {
                setError("Failed to place order. Please try again.");
            }
        } catch {
            setError("Network error. Please check your connection and try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (syncing) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-24 text-center">
                <div className="flex flex-col items-center gap-4 text-neutral-400">
                    <div className="w-8 h-8 border-2 border-white/20 border-t-[#CCFF00] rounded-full animate-spin" />
                    <p className="text-xs uppercase tracking-widest text-neutral-400">Refreshing live inventory…</p>
                </div>
            </main>
        );
    }

    if (orderSuccess) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-20 text-center">
                <div className="w-16 h-16 border-2 border-[#CCFF00] bg-[#CCFF00]/10 text-[#CCFF00] rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check size={28} />
                </div>
                <h2 className="text-2xl font-black text-white mb-2">Order Confirmed!</h2>
                <p className="text-sm text-neutral-400">
                    Redirecting you directly to WhatsApp to complete details…
                </p>
            </main>
        );
    }

    if (cartItems.length === 0 && failedItems.length === 0) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-24 text-center">
                <p className="text-neutral-400 text-sm mb-6">Your shopping bag is empty.</p>
                <Link
                    href="/"
                    className="inline-block bg-[#CCFF00] text-[#0A0A0A] px-8 py-3.5 text-xs font-black tracking-widest uppercase hover:bg-white transition-colors"
                >
                    Explore Drops
                </Link>
            </main>
        );
    }

    return (
        <main className="max-w-2xl mx-auto px-4 pt-28 pb-12">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                <h1 className="text-2xl font-black tracking-tight text-white">Your Bag</h1>
                <span className="text-xs font-medium uppercase tracking-wider text-[#CCFF00]">
                    {cartItems.length} {cartItems.length === 1 ? "Drop" : "Drops"}
                </span>
            </div>

            {/* Failed items notice */}
            {failedItems.length > 0 && (
                <div className="mb-6 border border-amber-500/30 bg-amber-500/10 text-amber-300 p-4 flex gap-3 rounded-sm">
                    <AlertTriangle size={18} />
                    <div className="text-sm">
                        <p className="font-bold mb-1">Some items sold out</p>
                        <p className="text-amber-200/80 text-xs">
                            {failedItems.length} item(s) were removed because they sold out
                            while you were shopping. You can proceed with the rest.
                        </p>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="mb-6 border border-red-500/30 bg-red-500/10 text-red-300 p-4 text-xs">
                    {error}
                </div>
            )}

            {/* Cart Items */}
            <div className="divide-y divide-white/10 mb-8">
                {cartItems.map((ci: CartItem) => (
                    <div key={ci.product.id} className="py-5 flex items-start gap-4">
                        {/* Thumbnail */}
                        <CartItemThumbnail product={ci.product} />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white leading-snug mb-1">
                                {ci.product.name}
                            </p>
                            <p className="text-[11px] text-[#CCFF00] tracking-wider uppercase mb-3 font-semibold">
                                {ci.product.category}
                            </p>
                            <QuantitySelector
                                value={ci.quantity}
                                max={ci.product.available}
                                onChange={(qty) => updateQty(ci.product.id, qty)}
                            />
                        </div>

                        {/* Price + remove */}
                        <div className="text-right flex-shrink-0">
                            <p className="text-base font-black text-white mb-2">
                                ₹{(ci.product.price * ci.quantity).toLocaleString("en-IN")}
                            </p>
                            <button
                                onClick={() => removeItem(ci.product.id)}
                                className="text-neutral-500 hover:text-[#CCFF00] transition-colors p-1"
                                aria-label="Remove item"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Summary */}
            {cartItems.length > 0 && (
                <div className="border-t border-white/10 pt-6 bg-[#121212] p-6 rounded-sm">
                    <div className="flex justify-between items-baseline mb-2">
                        <span className="text-xs uppercase tracking-widest text-neutral-400 font-semibold">Estimated Subtotal</span>
                        <span className="text-2xl font-black text-white">
                            ₹{cartTotal.toLocaleString("en-IN")}
                        </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-6">
                        Final courier charges, discounts, and dispatch details will be confirmed directly on WhatsApp.
                    </p>

                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-3 bg-[#CCFF00] text-[#0A0A0A] py-4 text-xs font-black tracking-widest uppercase
                       hover:bg-white transition-all shadow-[0_0_20px_rgba(204,255,0,0.2)] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                Processing…
                            </>
                        ) : (
                            <>
                                <WhatsApp size={18} />
                                Checkout via WhatsApp
                            </>
                        )}
                    </button>

                    <p className="text-center text-[11px] text-neutral-500 mt-3">
                        No credit card required online · Direct chat confirmation
                    </p>
                </div>
            )}
        </main>
    );
}
