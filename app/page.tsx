import { getProducts } from "@/lib/sheets";
import CatalogClient from "@/components/CatalogClient";

export const revalidate = 60;

export default async function HomePage() {
  const products = await getProducts();

  const inStock = products.filter((p) => p.status === "In Stock").length;

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      {/* Hero header */}
      <header className="mb-12 border-b border-zinc-200 pb-8">
        <p className="text-[10px] tracking-[0.4em] uppercase text-zinc-400 mb-3">
          Est. 2024
        </p>
        <h1 className="text-3xl md:text-5xl font-light tracking-tight text-black mb-4">
          i.got.some.cooltshirts
        </h1>
        <p className="text-sm text-zinc-500 max-w-md leading-relaxed">
          Minimal drops. Limited stock. Browse, add to cart, and we'll sort the
          rest over WhatsApp.
        </p>
        <p className="text-xs text-zinc-400 mt-3">
          {inStock} items in stock
        </p>
      </header>

      <CatalogClient products={products} />
    </main>
  );
}
