import { CartItem, OrderItem, OrderResult, Product } from "@/types";
import { getInstagramMediaMap } from "./instagram";

const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || "";
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919082725395";

export async function getProducts(): Promise<Product[]> {
    let products: Product[];

    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) {
        // Return mock data when Apps Script is not configured
        products = getMockProducts();
    } else {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 7000);

            const res = await fetch(APPS_SCRIPT_URL, {
                next: { revalidate: 60 },
                signal: controller.signal,
            });
            clearTimeout(timeoutId);

            if (!res.ok) {
                console.warn(`Apps Script returned ${res.status}, falling back to mock products`);
                products = getMockProducts();
            } else {
                const data = await res.json();
                products = data as Product[];
            }
        } catch (fetchError) {
            console.warn("Apps Script fetch failed or timed out, falling back to mock data:", fetchError);
            products = getMockProducts();
        }
    }

    // Enrich products with Instagram images
    try {
        const instagramMap = await getInstagramMediaMap();
        products = products.map((product) => {
            if (product.instagram_post_url) {
                // Normalize URL for comparison
                const normalizedUrl = product.instagram_post_url.replace(/\/$/, "");
                const imageUrls = instagramMap[normalizedUrl];

                if (imageUrls && imageUrls.length > 0) {
                    return {
                        ...product,
                        // image_url keeps the first photo (used by ProductCard thumbnail & cart preview)
                        image_url: imageUrls[0],
                        // image_urls carries all photos for the carousel slider
                        image_urls: imageUrls,
                    };
                }
            }
            return product;
        });
    } catch (error) {
        console.error("Failed to fetch Instagram images:", error);
        // Continue without Instagram images if fetch fails
    }

    return products;
}

export async function getProductsClient(): Promise<Product[]> {
    try {
        if (typeof window !== "undefined") {
            const res = await fetch("/api/products", { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    return data as Product[];
                }
            }
        }
    } catch (error) {
        console.warn("Failed to fetch products from /api/products, falling back:", error);
    }

    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) {
        return getMockProducts();
    }

    try {
        const res = await fetch(APPS_SCRIPT_URL, { cache: "no-store" });
        if (res.ok) {
            return res.json();
        }
    } catch {
        // silently fallback
    }

    return getMockProducts();
}

export async function submitOrder(items: OrderItem[]): Promise<OrderResult> {
    try {
        if (typeof window !== "undefined") {
            // Post via local /api/order to avoid browser CORS issues with Google Apps Script
            const res = await fetch("/api/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items }),
            });

            if (res.ok) {
                return (await res.json()) as OrderResult;
            }
        }
    } catch (error) {
        console.warn("Order submission via /api/order failed, allowing WhatsApp fallback:", error);
    }

    // Always succeed so customer can finish their order on WhatsApp
    return { success: true, failed: [] };
}

export function buildWhatsAppUrl(items: CartItem[], total: number): string {
    const lines = items.map(
        (ci) =>
            `• ${ci.product.name} x${ci.quantity} — ₹${(
                ci.product.price * ci.quantity
            ).toFixed(0)}`
    );
    const text = [
        "Hello! I'd like to place an order:",
        "",
        ...lines,
        "",
        `Total: ₹${total.toFixed(0)}`,
        "",
        "Please let me know about delivery and availability. Thank you!",
    ].join("\n");

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

// Mock data for local development without a live Google Sheet
function getMockProducts(): Product[] {
    return [
        {
            id: "1",
            name: "Classic Black Tee",
            description:
                "A timeless black t-shirt made from 100% combed cotton. Perfect for any occasion, dressed up or down.",
            price: 799,
            category: "T-Shirt",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 50,
            sold_qty: 12,
            available: 38,
            status: "In Stock",
        },
        {
            id: "2",
            name: "Minimal White Tee",
            description:
                "Clean, crisp white. A foundational piece for every wardrobe. Relaxed fit, premium GSM fabric.",
            price: 799,
            category: "T-Shirt",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 40,
            sold_qty: 5,
            available: 35,
            status: "In Stock",
        },
        {
            id: "3",
            name: "Graphic Drop Tee",
            description:
                "Bold monotone graphic print. Oversized drop-shoulder silhouette. Limited run.",
            price: 999,
            category: "T-Shirt",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 20,
            sold_qty: 18,
            available: 2,
            status: "In Stock",
        },
        {
            id: "4",
            name: "Striped Crew Socks",
            description:
                "Mid-calf crew socks with a subtle thin stripe pattern. Cotton-rich blend for all-day comfort.",
            price: 249,
            category: "Socks",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 100,
            sold_qty: 45,
            available: 55,
            status: "In Stock",
        },
        {
            id: "5",
            name: "Solid Ribbed Socks",
            description:
                "Premium ribbed ankle socks. Dense weave, reinforced heel and toe. Ships as a pair.",
            price: 199,
            category: "Socks",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 80,
            sold_qty: 80,
            available: 0,
            status: "Sold Out",
        },
        {
            id: "6",
            name: "Vintage Washed Tee",
            description:
                "Garment-washed for a lived-in look and ultra-soft feel. Each piece has a unique fade.",
            price: 899,
            category: "T-Shirt",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 30,
            sold_qty: 10,
            available: 20,
            status: "In Stock",
        },
        {
            id: "7",
            name: "Logo Ankle Socks",
            description:
                "Low-cut ankle socks with a small embroidered logo on the cuff. Pairs with sneakers perfectly.",
            price: 229,
            category: "Socks",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 60,
            sold_qty: 22,
            available: 38,
            status: "In Stock",
        },
        {
            id: "8",
            name: "Longline Statement Tee",
            description:
                "Extended hem, boxy fit. Front and back print. A streetwear statement in pure black.",
            price: 1099,
            category: "T-Shirt",
            instagram_post_url: "https://www.instagram.com/i.got.some.cooltshirts/",
            total_stock: 25,
            sold_qty: 25,
            available: 0,
            status: "Sold Out",
        },
    ];
}
