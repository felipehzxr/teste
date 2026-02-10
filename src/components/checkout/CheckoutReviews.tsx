import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useCart } from "@/contexts/CartContext";
import { getProductDetail } from "@/data/productDetails";

export function CheckoutReviews() {
  const { items } = useCart();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Get reviews from first product in cart
  const firstProduct = items[0]?.product;
  const detail = firstProduct ? getProductDetail(firstProduct.slug) : undefined;
  const reviews = detail?.reviews ?? [];
  const rating = detail?.rating?.average ?? 4.9;
  const count = detail?.rating?.count ?? 578;

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
  }, [reviews]);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const scrollAmount = 280;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (reviews.length === 0) return null;

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 fill-rating text-rating" />
          <span className="text-xl font-bold text-foreground">
            {rating.toFixed(1).replace(".", ",")}
          </span>
          <span className="text-sm text-muted-foreground">
            ({count} avaliações)
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className="flex h-8 w-8 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className="flex h-8 w-8 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30"
            aria-label="Próximo"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {reviews.slice(0, 6).map((review, idx) => (
          <div
            key={idx}
            className="w-[180px] shrink-0 rounded-xl border bg-background p-3"
            style={{ scrollSnapAlign: "start" }}
          >
            {review.images?.[0] && (
              <div className="mb-3 aspect-square w-full overflow-hidden rounded-lg bg-muted">
                <img
                  src={review.images[0]}
                  alt={`Foto de ${review.author}`}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="flex gap-0.5 mb-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < review.rating
                      ? "fill-rating text-rating"
                      : "fill-muted text-muted"
                  }`}
                />
              ))}
            </div>

            <p className="text-xs text-foreground line-clamp-3 leading-relaxed">
              "{review.text}"
            </p>

            <p className="mt-2 text-xs text-muted-foreground">{review.author}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
