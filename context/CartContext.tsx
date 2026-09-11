"use client";

import { CartItem, Product } from "@/types";
import {
    createContext,
    useContext,
    useEffect,
    useReducer,
    ReactNode,
} from "react";

type CartAction =
    | { type: "ADD_ITEM"; product: Product; quantity: number }
    | { type: "REMOVE_ITEM"; productId: string }
    | { type: "UPDATE_QTY"; productId: string; quantity: number }
    | { type: "SYNC_STOCK"; products: Product[] }
    | { type: "CLEAR_CART" }
    | { type: "HYDRATE"; items: CartItem[] };

interface CartState {
    items: CartItem[];
}

function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case "ADD_ITEM": {
            const existing = state.items.find(
                (ci) => ci.product.id === action.product.id
            );
            if (existing) {
                return {
                    items: state.items.map((ci) =>
                        ci.product.id === action.product.id
                            ? {
                                ...ci,
                                product: {
                                    ...action.product,
                                    image_url:
                                        (action.product.image_url && action.product.image_url.trim() !== "")
                                            ? action.product.image_url
                                            : ci.product.image_url,
                                },
                                quantity: Math.min(
                                    ci.quantity + action.quantity,
                                    action.product.available
                                ),
                            }
                            : ci
                    ),
                };
            }
            return {
                items: [
                    ...state.items,
                    { product: action.product, quantity: action.quantity },
                ],
            };
        }
        case "REMOVE_ITEM":
            return {
                items: state.items.filter((ci) => ci.product.id !== action.productId),
            };
        case "UPDATE_QTY":
            if (action.quantity <= 0) {
                return {
                    items: state.items.filter(
                        (ci) => ci.product.id !== action.productId
                    ),
                };
            }
            return {
                items: state.items.map((ci) =>
                    ci.product.id === action.productId
                        ? { ...ci, quantity: action.quantity }
                        : ci
                ),
            };
        case "SYNC_STOCK": {
            const productMap = new Map(action.products.map((p) => [p.id, p]));
            const synced = state.items
                .map((ci) => {
                    const fresh = productMap.get(ci.product.id);
                    if (!fresh || fresh.status === "Sold Out" || fresh.available <= 0) {
                        return null;
                    }
                    const resolvedImage =
                        (fresh.image_url && fresh.image_url.trim() !== "")
                            ? fresh.image_url
                            : ci.product.image_url;
                    return {
                        product: {
                            ...fresh,
                            image_url: resolvedImage,
                        },
                        quantity: Math.min(ci.quantity, fresh.available),
                    };
                })
                .filter(Boolean) as CartItem[];
            return { items: synced };
        }
        case "CLEAR_CART":
            return { items: [] };
        case "HYDRATE":
            return { items: action.items };
        default:
            return state;
    }
}

interface CartContextValue {
    cartItems: CartItem[];
    itemCount: number;
    cartTotal: number;
    addItem: (product: Product, quantity: number) => void;
    removeItem: (productId: string) => void;
    updateQty: (productId: string, quantity: number) => void;
    syncStock: (products: Product[]) => void;
    clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "igshop_cart";

export function CartProvider({ children }: { children: ReactNode }) {
    const [state, dispatch] = useReducer(cartReducer, { items: [] });

    // Hydrate from localStorage on mount
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as CartItem[];
                dispatch({ type: "HYDRATE", items: parsed });
            }
        } catch {
            // ignore
        }
    }, []);

    // Persist to localStorage on changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
        } catch {
            // ignore
        }
    }, [state.items]);

    const cartTotal = state.items.reduce(
        (sum, ci) => sum + ci.product.price * ci.quantity,
        0
    );

    const itemCount = state.items.reduce((sum, ci) => sum + ci.quantity, 0);

    const value: CartContextValue = {
        cartItems: state.items,
        itemCount,
        cartTotal,
        addItem: (product, quantity) =>
            dispatch({ type: "ADD_ITEM", product, quantity }),
        removeItem: (productId) => dispatch({ type: "REMOVE_ITEM", productId }),
        updateQty: (productId, quantity) =>
            dispatch({ type: "UPDATE_QTY", productId, quantity }),
        syncStock: (products) => dispatch({ type: "SYNC_STOCK", products }),
        clearCart: () => dispatch({ type: "CLEAR_CART" }),
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used within CartProvider");
    return ctx;
}
