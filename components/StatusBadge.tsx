import { Product } from "@/types";

interface StatusBadgeProps {
    status: Product["status"];
    className?: string;
}

export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
    const isInStock = status === "In Stock";
    return (
        <span
            className={`inline-block text-[11px] font-semibold tracking-widest uppercase px-2.5 py-1 border ${isInStock
                    ? "border-black text-black bg-white"
                    : "border-zinc-400 text-zinc-400 bg-zinc-100"
                } ${className}`}
        >
            {status}
        </span>
    );
}
