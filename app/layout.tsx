import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";

const shopName =
  process.env.NEXT_PUBLIC_SHOP_NAME || "i.got.some.cooltshirts";

export const metadata: Metadata = {
  title: {
    default: `${shopName} — Minimal Drops. Maximum Edge.`,
    template: `%s | ${shopName}`,
  },
  description:
    "Minimal drops. Limited stock. Browse t-shirts and socks, add to cart, and order over WhatsApp.",
  openGraph: {
    siteName: shopName,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-[#0A0A0A] text-[#FAFAFA] min-h-screen flex flex-col selection:bg-[#CCFF00] selection:text-black">
        <CartProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <footer className="border-t border-white/10 mt-20 py-10 bg-[#0A0A0A] text-center">
            <p className="text-xs text-neutral-400 tracking-widest uppercase font-semibold">
              {shopName} — All orders via WhatsApp
            </p>
            <div className="flex items-center justify-center gap-4 mt-3">
              <a
                href={process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "https://www.instagram.com/i.got.some.cooltshirts/"}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-neutral-400 hover:text-[#CCFF00] transition-colors"
              >
                @i.got.some.cooltshirts
              </a>
              <span className="text-neutral-600">·</span>
              <span className="text-xs text-neutral-500 tracking-wider">
                Est. 2024
              </span>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
