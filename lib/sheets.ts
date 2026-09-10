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
        const res = await fetch(APPS_SCRIPT_URL, {
            next: { revalidate: 60 },
        });

        if (!res.ok) {
            throw new Error("Failed to fetch products");
        }

        const data = await res.json();
        products = data as Product[];
    }

    // Enrich products with Instagram images
    try {
        const instagramMap = await getInstagramMediaMap();
        products = products.map((product) => {
            if (product.instagram_post_url) {
                // Normalize URL for comparison
                const normalizedUrl = product.instagram_post_url.replace(/\/$/, "");
                const imageUrl = instagramMap[normalizedUrl];

                if (imageUrl) {
                    return { ...product, image_url: imageUrl };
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
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) {
        return getMockProducts();
    }

    const res = await fetch(APPS_SCRIPT_URL, { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to fetch products");
    return res.json();
}

export async function submitOrder(items: OrderItem[]): Promise<OrderResult> {
    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) {
        // Mock success in dev mode
        return { success: true, failed: [] };
    }

    const res = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
    });

    if (!res.ok) throw new Error("Order submission failed");
    return res.json();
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
