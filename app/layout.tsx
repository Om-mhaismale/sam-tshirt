import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";

const shopName =
  process.env.NEXT_PUBLIC_SHOP_NAME || "i.got.some.cooltshirts";

export const metadata: Metadata = {
  title: {
    default: shopName,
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
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          {children}
          <footer className="border-t border-zinc-200 mt-16 py-8 text-center">
            <p className="text-xs text-zinc-400 tracking-widest uppercase">
              {shopName} — All orders via WhatsApp
            </p>
            <a
              href="https://www.instagram.com/i.got.some.cooltshirts/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-zinc-400 hover:text-black transition-colors mt-1 inline-block"
            >
              @i.got.some.cooltshirts
            </a>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
