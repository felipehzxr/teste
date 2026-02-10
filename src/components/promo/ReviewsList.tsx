import { useState } from "react";
import { Star } from "lucide-react";
import { ReviewCard } from "@/components/promo/ReviewCard";
import { ReviewDialog } from "@/components/promo/ReviewDialog";
import { Button } from "@/components/ui/button";
import type { ProductReview } from "@/data/productDetails";

interface ReviewsListProps {
  reviews: ProductReview[];
  productName: string;
  initialDisplayCount?: number;
}

export function ReviewsList({ reviews, productName, initialDisplayCount = 3 }: ReviewsListProps) {
  const [displayCount, setDisplayCount] = useState(initialDisplayCount);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);

  const visibleReviews = reviews.slice(0, displayCount);
  const remainingCount = reviews.length - displayCount;
  const hasMore = remainingCount > 0;

  const handleShowMore = () => {
    setDisplayCount((prev) => Math.min(prev + 5, reviews.length));
  };

  return (
    <div className="mt-6">
      <div className="divide-y divide-border">
        {visibleReviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>

      {hasMore && (
        <Button
          variant="outline"
          className="mt-6 h-14 w-full rounded-xl border-border text-base font-semibold"
          onClick={handleShowMore}
        >
          Ver mais avaliações ({remainingCount} restantes)
        </Button>
      )}

      <button
        type="button"
        onClick={() => setReviewDialogOpen(true)}
        className="mt-6 flex h-16 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/30 text-muted-foreground transition-colors hover:border-brand hover:text-brand"
      >
        <Star className="h-5 w-5" />
        <span className="text-base font-medium">Deixar minha avaliação</span>
      </button>

      <ReviewDialog
        open={reviewDialogOpen}
        onOpenChange={setReviewDialogOpen}
        productName={productName}
      />
    </div>
  );
}
