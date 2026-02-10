import type { PromoProduct } from "@/data/promoProducts";
import { PromoProductCard } from "@/components/promo/PromoProductCard";

type PromoProductGridProps = {
  products: PromoProduct[];
};

export function PromoProductGrid({ products }: PromoProductGridProps) {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 pb-10" aria-label="Produtos em promoção">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <PromoProductCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}
