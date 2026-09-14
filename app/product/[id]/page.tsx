import { getProducts } from "@/lib/sheets";
import { notFound } from "next/navigation";
import AddToCartSection from "./AddToCartSection";
import StatusBadge from "@/components/StatusBadge";
import Link from "next/link";
import { ChevronLeft } from "@/components/icons";
import CarouselSlider from "@/components/CarouselSlider";

export const revalidate = 60;

export async function generateStaticParams() {
    const products = await getProducts();
    return products.map((p) => ({ id: p.id }));
}

interface Props {
    params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: Props) {
    const { id } = await params;
    const products = await getProducts();
    const product = products.find((p) => p.id === id);

    if (!product) notFound();

    const isSoldOut = product.status === "Sold Out";

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-12">
            {/* Back link */}
            <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-neutral-400 hover:text-[#CCFF00] transition-colors mb-8 group"
            >
                <span className="group-hover:-translate-x-1 transition-transform">
                    <ChevronLeft size={14} />
                </span>
                Back to catalog
            </Link>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
                {/* Left — Product Image */}
                <div className="w-full">
                    {/* Image / Carousel */}
                    <div className="relative w-full aspect-square bg-[#141414] border border-white/10 rounded-sm overflow-hidden shadow-xl">
                        {product.image_urls && product.image_urls.length > 0 ? (
                            <CarouselSlider
                                images={product.image_urls}
                                alt={product.name}
                            />
                        ) : product.image_url ? (
                            <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-4 bg-neutral-900">
                                <span className="text-7xl select-none">
                                    {product.category === "T-Shirt" ? "👕" : "🧦"}
                                </span>
                                <span className="text-xs uppercase tracking-widest text-neutral-500">
                                    {product.category}
                                </span>
                            </div>
                        )}

                        {isSoldOut && (
                            <div className="absolute inset-0 bg-black/80 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
                                <span className="text-base font-black tracking-[0.3em] uppercase text-neutral-300 border border-white/20 px-4 py-2 bg-black/70">
                                    Sold Out
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Instagram link */}
                    {product.instagram_post_url && (
                        <a
                            href={product.instagram_post_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 mt-4 text-xs font-medium text-neutral-400 hover:text-[#CCFF00] transition-colors"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="flex-shrink-0"
                            >
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                <circle cx="12" cy="12" r="3" />
                                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
                            </svg>
                            View original post on Instagram
                        </a>
                    )}
                </div>

                {/* Right — Product info */}
                <div className="flex flex-col">
                    {/* Category */}
                    <p className="text-[11px] tracking-[0.3em] uppercase text-[#CCFF00] font-bold mb-3">
                        {product.category}
                    </p>

                    {/* Name + badge */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                            {product.name}
                        </h1>
                        <StatusBadge status={product.status} className="flex-shrink-0 mt-1" />
                    </div>

                    {/* Price */}
                    <p className="text-3xl font-black text-white mb-6">
                        ₹{product.price.toLocaleString("en-IN")}
                    </p>

                    {/* Description */}
                    <p className="text-sm text-neutral-400 leading-relaxed mb-6 border-t border-b border-white/10 py-5">
                        {product.description}
                    </p>

                    {/* Stock info */}
                    <p className="text-xs text-neutral-400 mb-6">
                        {isSoldOut
                            ? "This item is currently sold out."
                            : `${product.available} unit${product.available === 1 ? "" : "s"} available in stock`}
                    </p>

                    {/* Add to cart — client island */}
                    <AddToCartSection product={product} />

                    {/* Footer note */}
                    <div className="mt-8 p-4 rounded-sm bg-[#121212] border border-white/5">
                        <p className="text-xs text-neutral-400 leading-relaxed">
                            <strong className="text-neutral-200">How ordering works:</strong> No complicated forms. Add to cart, proceed to WhatsApp, and we'll confirm your size, payment, and fast courier dispatch directly with you.
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
