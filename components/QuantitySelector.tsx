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
        <div className="flex items-center border border-black w-fit">
            <button
                onClick={() => onChange(Math.max(min, value - 1))}
                disabled={disabled || value <= min}
                className="w-10 h-10 flex items-center justify-center text-lg font-light
                   hover:bg-black hover:text-white transition-colors
                   disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
            >
                −
            </button>
            <span className="w-10 h-10 flex items-center justify-center text-sm font-medium border-x border-black">
                {value}
            </span>
            <button
                onClick={() => onChange(Math.min(max, value + 1))}
                disabled={disabled || value >= max}
                className="w-10 h-10 flex items-center justify-center text-lg font-light
                   hover:bg-black hover:text-white transition-colors
                   disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Increase quantity"
            >
                +
            </button>
        </div>
    );
}
