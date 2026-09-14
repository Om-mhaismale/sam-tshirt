"use client";

import { useState, useMemo } from "react";
import { Product } from "@/types";
import ProductCard from "./ProductCard";

type Category = "All" | string;
type SortOption = "default" | "price-asc" | "price-desc" | "name-asc";

interface CatalogClientProps {
    products: Product[];
}

export default function CatalogClient({ products }: CatalogClientProps) {
    const [activeCategory, setActiveCategory] = useState<Category>("All");
    const [sort, setSort] = useState<SortOption>("default");

    const categories = useMemo(() => {
        const cats = Array.from(new Set(products.map((p) => p.category)));
        return ["All", ...cats];
    }, [products]);

    const filtered = useMemo(() => {
        let list =
            activeCategory === "All"
                ? products
                : products.filter((p) => p.category === activeCategory);

        switch (sort) {
            case "price-asc":
                list = [...list].sort((a, b) => a.price - b.price);
                break;
            case "price-desc":
                list = [...list].sort((a, b) => b.price - a.price);
                break;
            case "name-asc":
                list = [...list].sort((a, b) => a.name.localeCompare(b.name));
                break;
        }
        return list;
    }, [products, activeCategory, sort]);

    return (
        <section id="catalog" className="scroll-mt-24">
            {/* Catalog Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-4 relative">
                <div>
                    <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-[#CCFF00] font-bold mb-2">
                        <span>●</span> The Collection
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                        Curated Drops
                    </h2>
                </div>
                <div className="text-xs text-neutral-400 tracking-widest uppercase">
                    Showing <span className="text-white font-bold">{filtered.length}</span> {filtered.length === 1 ? "Drop" : "Drops"}
                </div>
                {/* Sleek gradient bottom line */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-[#CCFF00]/40 via-white/10 to-transparent" />
            </div>

            {/* Filter + Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                {/* Category pills */}
                <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                        const isActive = activeCategory === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`px-4 py-2 text-xs font-bold tracking-wider uppercase rounded-sm border transition-all duration-200 ${
                                    isActive
                                        ? "bg-gradient-to-r from-[#CCFF00] to-[#b3e600] text-[#0A0A0A] border-[#CCFF00] shadow-[0_0_18px_rgba(204,255,0,0.35)]"
                                        : "bg-[#141414]/80 backdrop-blur-sm text-neutral-400 border-white/10 hover:border-white/30 hover:text-white"
                                }`}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>

                {/* Sort dropdown */}
                <div className="relative">
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value as SortOption)}
                        aria-label="Sort products"
                        className="text-xs font-medium uppercase tracking-wider border border-white/10 hover:border-white/30 px-3.5 py-2 bg-[#141414] text-neutral-200 focus:outline-none focus:border-[#CCFF00] transition-colors cursor-pointer rounded-sm"
                    >
                        <option value="default" className="bg-[#141414] text-white">Sort: Featured</option>
                        <option value="price-asc" className="bg-[#141414] text-white">Price: Low to High</option>
                        <option value="price-desc" className="bg-[#141414] text-white">Price: High to Low</option>
                        <option value="name-asc" className="bg-[#141414] text-white">Name: A–Z</option>
                    </select>
                </div>
            </div>

            {/* Product Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-28 border border-dashed border-white/10 rounded-sm bg-[#121212]/50">
                    <p className="text-sm font-light text-neutral-400 mb-4">No products found in this category.</p>
                    <button
                        type="button"
                        onClick={() => setActiveCategory("All")}
                        className="text-xs uppercase tracking-widest font-bold text-[#CCFF00] hover:underline"
                    >
                        Reset Filter
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {filtered.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </section>
    );
}
