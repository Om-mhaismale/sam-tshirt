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
        <div className="w-16 h-16 bg-zinc-100 border border-zinc-200 flex-shrink-0 flex items-center justify-center overflow-hidden rounded-sm relative">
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
    const { cartItems, cartTotal, removeItem, updateQty, syncStock, clearCart } =
        useCart();
    const [syncing, setSyncing] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [failedItems, setFailedItems] = useState<string[]>([]);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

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
                        const whatsappUrl = buildWhatsAppUrl(remaining, remaining.reduce((s, ci) => s + ci.product.price * ci.quantity, 0));
                        clearCart();
                        window.location.href = whatsappUrl;
                    }, 2500);
                }
            } else {
                // Full success
                setOrderSuccess(true);
                const url = buildWhatsAppUrl(cartItems, cartTotal);
                clearCart();
                setTimeout(() => {
                    window.location.href = url;
                }, 800);
            }
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (syncing) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-16">
                <div className="flex flex-col items-center gap-4 text-zinc-400">
                    <div className="w-8 h-8 border-2 border-zinc-300 border-t-black rounded-full animate-spin" />
                    <p className="text-sm tracking-wide">Refreshing stock…</p>
                </div>
            </main>
        );
    }

    if (orderSuccess) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-16 text-center">
                <div className="w-16 h-16 border-2 border-black rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check size={28} />
                </div>
                <h2 className="text-2xl font-light mb-2">Order sent!</h2>
                <p className="text-sm text-zinc-500">
                    Redirecting you to WhatsApp to complete your order…
                </p>
            </main>
        );
    }

    if (cartItems.length === 0 && failedItems.length === 0) {
        return (
            <main className="max-w-2xl mx-auto px-4 py-16 text-center">
                <p className="text-zinc-400 text-sm mb-6">Your cart is empty.</p>
                <Link
                    href="/"
                    className="inline-block border border-black px-6 py-3 text-sm font-medium hover:bg-black hover:text-white transition-colors"
                >
                    Browse Products
                </Link>
            </main>
        );
    }

    return (
        <main className="max-w-2xl mx-auto px-4 py-10">
            <h1 className="text-2xl font-light tracking-tight mb-8">Your Cart</h1>

            {/* Failed items notice */}
            {failedItems.length > 0 && (
                <div className="mb-6 border border-zinc-300 bg-zinc-50 p-4 flex gap-3">
                    <AlertTriangle size={18} />
                    <div className="text-sm">
                        <p className="font-medium mb-1">Some items sold out</p>
                        <p className="text-zinc-500">
                            {failedItems.length} item(s) were removed because they sold out
                            while you were shopping. You can proceed with the rest.
                        </p>
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="mb-6 border border-zinc-300 bg-zinc-50 p-4 text-sm text-zinc-700">
                    {error}
                </div>
            )}

            {/* Cart Items */}
            <div className="divide-y divide-zinc-200 mb-8">
                {cartItems.map((ci: CartItem) => (
                    <div key={ci.product.id} className="py-5 flex items-start gap-4">
                        {/* Thumbnail */}
                        <CartItemThumbnail product={ci.product} />

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium leading-snug mb-0.5">
                                {ci.product.name}
                            </p>
                            <p className="text-xs text-zinc-400 mb-3">{ci.product.category}</p>
                            <QuantitySelector
                                value={ci.quantity}
                                max={ci.product.available}
                                onChange={(qty) => updateQty(ci.product.id, qty)}
                            />
                        </div>

                        {/* Price + remove */}
                        <div className="text-right flex-shrink-0">
                            <p className="text-sm font-semibold mb-2">
                                ₹{(ci.product.price * ci.quantity).toLocaleString("en-IN")}
                            </p>
                            <button
                                onClick={() => removeItem(ci.product.id)}
                                className="text-zinc-400 hover:text-black transition-colors"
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
                <div className="border-t border-zinc-200 pt-6">
                    <div className="flex justify-between items-baseline mb-1">
                        <span className="text-sm text-zinc-500">Subtotal</span>
                        <span className="text-xl font-semibold">
                            ₹{cartTotal.toLocaleString("en-IN")}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-400 mb-6">
                        Final price, discounts, and delivery will be agreed over WhatsApp.
                    </p>

                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-3 bg-black text-white py-4 text-sm font-semibold tracking-widest uppercase
                       hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Sending Order…
                            </>
                        ) : (
                            <>
                                <WhatsApp size={18} />
                                Send Order via WhatsApp
                            </>
                        )}
                    </button>

                    <p className="text-center text-xs text-zinc-400 mt-3">
                        No payment here — you'll finalize over WhatsApp.
                    </p>
                </div>
            )}
        </main>
    );
}
