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
        <div>
            {/* Filter + Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                {/* Category pills */}
                <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-1.5 text-sm font-medium tracking-wide border transition-all duration-200 ${activeCategory === cat
                                    ? "bg-black text-white border-black"
                                    : "bg-white text-zinc-600 border-zinc-300 hover:border-black hover:text-black"
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Sort dropdown */}
                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortOption)}
                    className="text-sm border border-zinc-300 hover:border-black px-3 py-1.5 bg-white text-zinc-700 focus:outline-none focus:border-black transition-colors cursor-pointer"
                >
                    <option value="default">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Name: A–Z</option>
                </select>
            </div>

            {/* Count */}
            <p className="text-xs text-zinc-400 tracking-widest uppercase mb-6">
                {filtered.length} {filtered.length === 1 ? "item" : "items"}
            </p>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-24 text-zinc-400">
                    No products found.
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {filtered.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
}
