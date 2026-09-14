import { Product } from "@/types";

interface StatusBadgeProps {
    status: Product["status"];
    className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
    const isInStock = status === "In Stock";
    return (
        <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase px-2.5 py-1 border transition-colors ${
                isInStock
                    ? "border-[#CCFF00]/40 text-[#CCFF00] bg-[#CCFF00]/10"
                    : "border-white/10 text-neutral-400 bg-white/5"
            } ${className}`}
        >
            <span
                className={`w-1.5 h-1.5 rounded-full ${
                    isInStock ? "bg-[#CCFF00] animate-pulse" : "bg-neutral-500"
                }`}
            />
            {status}
        </span>
    );
}
