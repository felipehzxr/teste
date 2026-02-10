import { useState } from "react";
import { ThumbsUp } from "lucide-react";
import { Stars } from "@/components/promo/Stars";
import type { ProductReview } from "@/data/productDetails";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

interface ReviewCardProps {
  review: ProductReview;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(review.helpfulCount);

  const handleLikeToggle = () => {
    if (isLiked) {
      setLikeCount((prev) => prev - 1);
    } else {
      setLikeCount((prev) => prev + 1);
    }
    setIsLiked(!isLiked);
  };

  return (
    <>
      <article className="border-b border-border py-6 last:border-b-0">
        <div className="flex items-center gap-3">
          <Stars value={review.rating} size={20} />
          <span className="text-sm text-muted-foreground">{review.date}</span>
        </div>

        <p className="mt-3 text-base leading-relaxed text-foreground">{review.text}</p>

        {review.images && review.images.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {review.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImage(img)}
                className="relative h-20 w-20 overflow-hidden rounded-lg border border-border transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <img
                  src={img}
                  alt={`Foto ${idx + 1} da avaliação de ${review.author}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">{review.author}</span>
          <button
            type="button"
            onClick={handleLikeToggle}
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              isLiked
                ? "text-red-500 font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label={`Marcar como útil, ${likeCount} pessoas acharam útil`}
            aria-pressed={isLiked}
          >
            <ThumbsUp className={`h-4 w-4 ${isLiked ? "fill-red-500" : ""}`} />
            <span>Útil ({likeCount})</span>
          </button>
        </div>
      </article>

      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-2xl border-none bg-transparent p-0 shadow-none">
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Foto ampliada da avaliação"
              className="h-auto w-full rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
