import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";

import { PromoFooter } from "@/components/promo/PromoFooter";
import { PromoNav } from "@/components/promo/PromoNav";
import { PromoTopBanner } from "@/components/promo/PromoTopBanner";
import { PromoBreadcrumb } from "@/components/promo/PromoBreadcrumb";
import { Stars, SingleStar } from "@/components/promo/Stars";
import { ReviewFormDialog } from "@/components/promo/ReviewFormDialog";
import { Button } from "@/components/ui/button";
import { productDetailsBySlug, type ProductReview } from "@/data/productDetails";
import { promoProducts } from "@/data/promoProducts";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

type ReviewWithProduct = ProductReview & {
  productName: string;
  productSlug: string;
  productImage: string;
};

function formatRating(value: number) {
  return value.toFixed(1).replace(".", ",");
}

const INITIAL_REVIEWS_COUNT = 19;
const LOAD_MORE_COUNT = 15;

export default function Reviews() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_REVIEWS_COUNT);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);

  // Aggregate all reviews from all products
  const allReviews = useMemo(() => {
    const reviews: ReviewWithProduct[] = [];
    
    Object.values(productDetailsBySlug).forEach((detail) => {
      const product = promoProducts.find((p) => p.slug === detail.slug);
      if (product && detail.reviews) {
        detail.reviews.forEach((review) => {
          reviews.push({
            ...review,
            productName: product.name,
            productSlug: product.slug,
            productImage: product.imageSrc,
          });
        });
      }
    });
    
    // Sort by date (most recent first) and helpfulCount
    return reviews.sort((a, b) => b.helpfulCount - a.helpfulCount);
  }, []);

  // Calculate overall stats
  const stats = useMemo(() => {
    const details = Object.values(productDetailsBySlug);
    const totalReviews = details.reduce((sum, d) => sum + d.rating.count, 0);
    const weightedAverage = details.reduce((sum, d) => sum + d.rating.average * d.rating.count, 0) / totalReviews;
    const avgRecommend = details.reduce((sum, d) => sum + d.rating.recommendPercent, 0) / details.length;
    
    // Aggregate distribution
    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const avgPercent = details.reduce((sum, d) => {
        const dist = d.rating.distribution.find((x) => x.stars === stars);
        return sum + (dist?.percent ?? 0);
      }, 0) / details.length;
      return { stars, percent: avgPercent };
    });
    
    return {
      average: weightedAverage,
      count: totalReviews,
      recommendPercent: avgRecommend,
      distribution,
    };
  }, []);

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_COUNT, allReviews.length));
  };

  const remainingReviews = allReviews.length - visibleCount;
  const visibleReviews = allReviews.slice(0, visibleCount);

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Avaliações" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50">
        <PromoTopBanner />
        <PromoNav />
      </div>

      <main>
        <PromoBreadcrumb items={breadcrumbItems} variant="highlighted" />

        <section className="mx-auto w-full max-w-screen-2xl px-4 pt-6 pb-10">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Avaliações dos Clientes
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Veja o que nossos clientes dizem sobre nossos produtos
          </p>

          {/* Stats Card */}
          <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-5xl font-extrabold text-brand">
                {formatRating(stats.average)}
              </span>
              <Stars value={stats.average} size={24} />
            </div>

            <div className="mt-3 space-y-1">
              <p className="text-sm text-foreground">
                <span className="font-bold">{stats.count.toLocaleString("pt-BR")} avaliações</span> no total
              </p>
              <p className="text-sm">
                <span className="font-bold text-brand">{stats.recommendPercent.toFixed(0)}%</span>
                <span className="text-foreground"> dos clientes recomendam nossos produtos</span>
              </p>
            </div>

            <div className="mt-5">
              <p className="text-sm font-bold text-foreground">Distribuição de notas:</p>

              <div className="mt-3 space-y-2">
                {stats.distribution.map((item) => (
                  <div key={item.stars} className="flex items-center gap-2">
                    <span className="w-4 text-sm font-semibold text-foreground">{item.stars}</span>
                    <SingleStar size={16} />
                    <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-rating"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm text-muted-foreground">
                      {item.percent.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Reviews List */}
          <div className="mt-8 space-y-4">
            <h2 className="text-lg font-extrabold tracking-tight text-foreground">
              Todas as avaliações ({allReviews.length})
            </h2>

            {visibleReviews.map((review) => (
              <div
                key={`${review.productSlug}-${review.id}`}
                className="rounded-2xl border bg-card p-4 shadow-sm"
              >
                {/* Product Info */}
                <Link
                  to={`/produto/${review.productSlug}`}
                  className="flex items-center gap-3 mb-3 pb-3 border-b"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img
                      src={review.productImage}
                      alt={review.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="text-sm font-medium text-brand line-clamp-2">
                    {review.productName}
                  </span>
                </Link>

                {/* Review Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">{review.author}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Stars value={review.rating} size={14} />
                      <span className="text-xs text-muted-foreground">{review.date}</span>
                    </div>
                  </div>
                </div>

                {/* Review Text */}
                <p className="mt-3 text-sm leading-relaxed text-foreground">
                  {review.text}
                </p>

                {/* Review Images - Clickable */}
                {review.images && review.images.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {review.images.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImage(img)}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted transition-transform hover:scale-105 focus:outline-none"
                      >
                        <img
                          src={img}
                          alt={`Foto do cliente ${review.author}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Helpful Count */}
                <p className="mt-3 text-xs text-muted-foreground">
                  {review.helpfulCount} pessoas acharam útil
                </p>
              </div>
            ))}

            {/* Ver mais avaliações */}
            {remainingReviews > 0 && (
              <Button
                variant="outline"
                onClick={handleLoadMore}
                className="w-full h-14 rounded-2xl border-2 text-base font-medium"
              >
                Ver mais avaliações ({remainingReviews} restantes)
              </Button>
            )}

            {/* Deixar minha avaliação */}
            <button
              type="button"
              onClick={() => setReviewFormOpen(true)}
              className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-muted-foreground/30 bg-muted/20 py-4 text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:bg-muted/40 active:scale-[0.98]"
            >
              <Star className="h-5 w-5" />
              <span className="text-base font-medium">Deixar minha avaliação</span>
            </button>
          </div>
        </section>
      </main>

      <PromoFooter />

      {/* Image Modal */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-[90vw] max-h-[90vh] p-2 bg-background/95 backdrop-blur-sm">
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Foto do cliente em tamanho grande"
              className="w-full h-full max-h-[80vh] object-contain rounded-lg"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Review Form Modal */}
      <ReviewFormDialog open={reviewFormOpen} onOpenChange={setReviewFormOpen} />
    </div>
  );
}
