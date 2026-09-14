import { getProducts } from "@/lib/sheets";
import CatalogClient from "@/components/CatalogClient";
import CompactHero from "@/components/CompactHero";

export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts();
  const inStock = products.filter((p) => p.status === "In Stock").length;

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Dynamic Ambient Gradient Atmosphere (Main Page Only) */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {/* Top-center radiant spotlight gradient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[650px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(204,255,0,0.15),rgba(16,185,129,0.08)_40%,transparent_75%)]" />

        {/* Top-right Electric Lime aurora orb */}
        <div className="absolute -top-32 right-[-8%] w-[550px] sm:w-[700px] h-[550px] sm:h-[700px] rounded-full bg-gradient-to-bl from-[#CCFF00]/18 via-emerald-500/10 to-transparent blur-[120px]" />

        {/* Top-left Cyan / Emerald atmospheric glow */}
        <div className="absolute top-24 left-[-12%] w-[450px] sm:w-[600px] h-[450px] sm:h-[600px] rounded-full bg-gradient-to-tr from-emerald-600/12 via-teal-500/8 to-transparent blur-[140px]" />

        {/* Mid-page ambient gradient glow across the catalog section */}
        <div className="absolute top-[52%] left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-gradient-to-r from-emerald-500/6 via-[#CCFF00]/8 to-cyan-500/6 blur-[150px]" />

        {/* Subtle high-tech dot grid pattern with radial fade mask */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_55%_at_50%_18%,black_35%,transparent_85%)]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-8 sm:pb-12 relative z-10">
        {/* Compact sleek landing section */}
        <CompactHero inStockCount={inStock} />

        {/* Product catalogue directly below on the main page */}
        <CatalogClient products={products} />
      </div>
    </main>
  );
}
