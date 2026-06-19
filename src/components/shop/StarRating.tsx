"use client";

interface StarRatingProps {
  value: number;
  max?: number;
  size?: "sm" | "md";
  showValue?: boolean;
}

export function StarRating({
  value,
  max = 5,
  size = "sm",
  showValue = false,
}: StarRatingProps) {
  const starSize = size === "sm" ? "text-sm" : "text-lg";
  const clamped = Math.min(max, Math.max(0, value));

  return (
    <div className="inline-flex items-center gap-1">
      <span className={`inline-flex ${starSize} text-brand`} aria-hidden>
        {Array.from({ length: max }, (_, i) => {
          const filled = i + 1 <= Math.floor(clamped);
          const half = !filled && i + 0.5 <= clamped;
          return (
            <span key={i} className={filled || half ? "text-brand" : "text-zinc-300"}>
              {filled || half ? "★" : "☆"}
            </span>
          );
        })}
      </span>
      {showValue && clamped > 0 && (
        <span className="text-xs font-semibold text-muted">
          {clamped.toFixed(1)}
        </span>
      )}
    </div>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function StarRatingInput({ value, onChange, disabled }: StarRatingInputProps) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onClick={() => onChange(star)}
          className={`text-2xl transition hover:scale-110 disabled:opacity-50 ${
            star <= value ? "text-brand" : "text-zinc-300"
          }`}
          aria-label={`${star} bintang`}
        >
          {star <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}
