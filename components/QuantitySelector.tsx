"use client";

interface QuantitySelectorProps {
    value: number;
    min?: number;
    max: number;
    onChange: (value: number) => void;
    disabled?: boolean;
}

export default function QuantitySelector({
    value,
    min = 1,
    max,
    onChange,
    disabled = false,
}: QuantitySelectorProps) {
    return (
        <div className="flex items-center border border-white/20 bg-[#141414] w-fit rounded-sm overflow-hidden">
            <button
                type="button"
                onClick={() => onChange(Math.max(min, value - 1))}
                disabled={disabled || value <= min}
                className="w-10 h-10 flex items-center justify-center text-lg font-light text-neutral-300
                   hover:bg-[#CCFF00] hover:text-black transition-colors
                   disabled:opacity-20 disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
            >
                −
            </button>
            <span className="w-10 h-10 flex items-center justify-center text-sm font-bold text-white border-x border-white/10">
                {value}
            </span>
            <button
                type="button"
                onClick={() => onChange(Math.min(max, value + 1))}
                disabled={disabled || value >= max}
                className="w-10 h-10 flex items-center justify-center text-lg font-light text-neutral-300
                   hover:bg-[#CCFF00] hover:text-black transition-colors
                   disabled:opacity-20 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
            >
                +
            </button>
        </div>
    );
}
