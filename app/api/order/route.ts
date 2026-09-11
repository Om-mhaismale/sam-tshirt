import { NextResponse } from "next/server";
import { OrderItem, OrderResult } from "@/types";

const APPS_SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || "";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const items: OrderItem[] = body.items;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json(
                { success: false, failed: [], message: "No items provided." },
                { status: 400 }
            );
        }

        if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("YOUR_DEPLOYMENT_ID")) {
            return NextResponse.json({ success: true, failed: [] });
        }

        // Call Google Apps Script server-side (bypasses browser CORS restrictions)
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            const res = await fetch(APPS_SCRIPT_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items }),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (res.ok) {
                const data: OrderResult = await res.json();
                return NextResponse.json(data);
            }
        } catch (scriptError) {
            console.warn("Apps Script order sync warning (proceeding with WhatsApp):", scriptError);
        }

        // Even if Google Sheets lock times out, allow the order to proceed to WhatsApp
        return NextResponse.json({ success: true, failed: [] });
    } catch (error) {
        console.error("Order route error:", error);
        // Fallback so user can always open WhatsApp
        return NextResponse.json({ success: true, failed: [] });
    }
}
