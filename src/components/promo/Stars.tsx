import { cn } from "@/lib/utils";

interface StarsProps {
  value: number;
  size?: number;
  className?: string;
}

interface SingleStarProps {
  size?: number;
  filled?: boolean;
  className?: string;
}

// Subtle shadow for natural look
const subtleShadow = "drop-shadow(0 1px 1px hsl(50, 60%, 30%, 0.2))";

/**
 * Single star with gradient fill for use in distribution bars.
 */
export function SingleStar({ size = 16, filled = true, className }: SingleStarProps) {
  const gradientId = `single-star-gradient-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={cn("shrink-0", className)}
      aria-hidden="true"
      style={{
        filter: filled ? subtleShadow : "none",
      }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="hsl(54, 100%, 68%)" />
          <stop offset="50%" stopColor="hsl(52, 100%, 58%)" />
          <stop offset="100%" stopColor="hsl(50, 100%, 50%)" />
        </linearGradient>
      </defs>
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={filled ? `url(#${gradientId})` : "hsl(0, 0%, 85%)"}
        stroke={filled ? "hsl(48, 80%, 42%)" : "hsl(0, 0%, 75%)"}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Renders 5 stars with a vibrant gradient fill effect.
 * Natural look with vivid yellow gradient.
 */
export function Stars({ value, size = 16, className }: StarsProps) {
  const rating = Math.max(0, Math.min(5, value));
  const gradientId = `star-gradient-${size}`;
  const emptyGradientId = `star-empty-gradient-${size}`;

  return (
    <div
      className={cn("flex items-center gap-0.5", className)}
      aria-label={`Avaliação ${value} de 5`}
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          {/* Vivid yellow gradient - natural look */}
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(54, 100%, 68%)" />
            <stop offset="50%" stopColor="hsl(52, 100%, 58%)" />
            <stop offset="100%" stopColor="hsl(50, 100%, 50%)" />
          </linearGradient>
          {/* Empty star gradient - subtle gray */}
          <linearGradient id={emptyGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(0, 0%, 88%)" />
            <stop offset="100%" stopColor="hsl(0, 0%, 82%)" />
          </linearGradient>
        </defs>
      </svg>
      {Array.from({ length: 5 }).map((_, i) => {
        const isFilled = i < Math.round(rating);
        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            className="shrink-0"
            aria-hidden="true"
            style={{
              filter: isFilled ? subtleShadow : "none",
            }}
          >
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill={isFilled ? `url(#${gradientId})` : `url(#${emptyGradientId})`}
              stroke={isFilled ? "hsl(48, 80%, 42%)" : "hsl(0, 0%, 75%)"}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
}

interface InteractiveStarsProps {
  value: number;
  onChange: (rating: number) => void;
  size?: number;
}

/**
 * Interactive star rating for forms.
 * Allows clicking to select a rating.
 */
export function InteractiveStars({ value, onChange, size = 40 }: InteractiveStarsProps) {
  const gradientId = `star-interactive-gradient`;
  const emptyGradientId = `star-interactive-empty`;

  return (
    <div
      className="flex items-center gap-1"
      role="group"
      aria-label="Selecione uma nota de 1 a 5 estrelas"
    >
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(54, 100%, 68%)" />
            <stop offset="50%" stopColor="hsl(52, 100%, 58%)" />
            <stop offset="100%" stopColor="hsl(50, 100%, 50%)" />
          </linearGradient>
          <linearGradient id={emptyGradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(0, 0%, 88%)" />
            <stop offset="100%" stopColor="hsl(0, 0%, 78%)" />
          </linearGradient>
        </defs>
      </svg>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = value >= star;
        return (
          <button
            key={star}
            type="button"
            className="p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={() => onChange(star)}
            aria-label={`${star} estrela${star > 1 ? "s" : ""}`}
            aria-pressed={isFilled}
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              className="shrink-0 transition-all"
              style={{
                filter: isFilled ? subtleShadow : "none",
              }}
            >
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                fill={isFilled ? `url(#${gradientId})` : `url(#${emptyGradientId})`}
                stroke={isFilled ? "hsl(48, 80%, 42%)" : "hsl(0, 0%, 70%)"}
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
