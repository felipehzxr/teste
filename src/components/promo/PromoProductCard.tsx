import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { Stars } from "@/components/promo/Stars";
import type { PromoProduct } from "@/data/promoProducts";

type PromoProductCardProps = {
  product: PromoProduct;
};

export function PromoProductCard({ product }: PromoProductCardProps) {
  return (
    <Link
      to={`/produto/${product.slug}`}
      className={cn(
        "group relative overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        product.size === "large" && "md:col-span-2",
      )}
      aria-label={product.name}
    >
      {product.discountLabel ? (
        <div className="absolute left-4 top-4 z-10">
          <span className="inline-flex items-center rounded-full bg-brand px-3 py-1 text-[11px] font-extrabold leading-none tracking-tight text-brand-foreground shadow-sm">
            {product.discountLabel}
          </span>
        </div>
      ) : null}

      <div className="grid h-[212px] w-full grid-cols-[136px_minmax(0,1fr)] gap-3 p-3 sm:h-auto sm:grid-cols-[180px_1fr] sm:gap-5 sm:p-5">
        <div className="flex items-start justify-center pt-2 sm:items-center sm:pt-0">
          <img
            src={product.imageSrc}
            alt={product.imageAlt}
            className={cn(
              "h-28 w-full max-w-[124px] object-contain transition-transform duration-300 group-hover:scale-[1.04] sm:h-36 sm:max-w-none",
              product.size === "large" && "sm:h-40",
            )}
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="flex min-w-0 flex-col pt-0.5">
          <div className="flex items-start justify-between gap-2">
            <div className="text-[10px] font-extrabold tracking-wide text-foreground sm:text-xs">{product.brand}</div>
            {product.launch ? (
              <span className="inline-flex shrink-0 items-center rounded-full border border-brand bg-transparent px-3 py-1 text-[11px] font-bold leading-none tracking-wide text-brand text-nowrap">
                LANÇAMENTO
              </span>
            ) : null}
          </div>

          <div className="mt-1 h-[34px] overflow-hidden text-pretty text-[13px] font-medium leading-[17px] text-foreground sm:h-auto sm:text-lg sm:leading-tight">
            {product.name}
          </div>

          <Stars value={5} size={16} className="mt-2 sm:[&_svg]:h-[18px] sm:[&_svg]:w-[18px]" />

          <div className="mt-2.5 flex flex-col">
            <span className="text-[10px] text-muted-foreground line-through sm:text-sm">{product.oldPrice}</span>
            <span className="mt-1 text-[20px] font-extrabold leading-none text-brand sm:text-2xl">{product.newPrice}</span>
          </div>

          <p className="mt-2.5 text-[11px] leading-[16px] text-muted-foreground sm:mt-3 sm:text-sm">{product.desc}</p>
        </div>
      </div>
    </Link>
  );
}

