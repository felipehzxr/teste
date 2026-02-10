import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ShoppingBag, ShoppingCart } from "lucide-react";

import { PromoFooter } from "@/components/promo/PromoFooter";
import { PromoNav } from "@/components/promo/PromoNav";
import { PromoTopBanner } from "@/components/promo/PromoTopBanner";
import { PromoBreadcrumb } from "@/components/promo/PromoBreadcrumb";
import { ReviewDialog } from "@/components/promo/ReviewDialog";
import { ReviewsList } from "@/components/promo/ReviewsList";
import { Stars, SingleStar } from "@/components/promo/Stars";
import { CartDrawer } from "@/components/promo/CartDrawer";
import { DownsellDialog } from "@/components/promo/DownsellDialog";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { promoProducts } from "@/data/promoProducts";
import { getProductDetail } from "@/data/productDetails";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";
import { cn } from "@/lib/utils";

function clampRating(value: number) {
  return Math.max(0, Math.min(5, value));
}

function formatRating(value: number) {
  return value.toFixed(1).replace(".", ",");
}

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addItem } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [downsellOpen, setDownsellOpen] = useState(false);
  const [downsellShown, setDownsellShown] = useState(false);
  
  const product = useMemo(() => promoProducts.find((p) => p.slug === slug), [slug]);
  const detail = useMemo(() => (slug ? getProductDetail(slug) : undefined), [slug]);

  // Track visitor on product page
  useVisitorTracking('product', {
    productName: product?.name,
    productSlug: slug,
  });

  const images = useMemo(() => {
    const base = product?.imageSrc
      ? [{ src: product.imageSrc, alt: product.imageAlt || product.name }]
      : [];

    const extra = detail?.images?.filter((i) => i.src)?.map((i) => ({ src: i.src, alt: i.alt })) ?? [];

    const merged = [...base, ...extra];
    return merged.length ? merged : [{ src: product?.imageSrc ?? "", alt: product?.name ?? "Produto" }];
  }, [detail?.images, product?.imageAlt, product?.imageSrc, product?.name]);

  const [carouselApi, setCarouselApi] = useState<CarouselApi | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleAddToCart = () => {
    if (product) {
      const isNew = addItem(product);
      if (isNew) {
        toast({
          title: "Produto adicionado ao carrinho!",
          duration: 2500,
        });
      } else {
        toast({
          title: "Produto já está no carrinho!",
          variant: "destructive",
          duration: 2500,
        });
      }
    }
  };

  const handleBuyNow = () => {
    if (product) {
      addItem(product);
      navigate("/checkout");
    }
  };

  // sync dots
  useEffect(() => {
    if (!carouselApi) return;

    const onSelect = () => setActiveIndex(carouselApi.selectedScrollSnap());
    onSelect();

    carouselApi.on("select", onSelect);
    carouselApi.on("reInit", onSelect);

    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  // Intercept back navigation for downsell
  useEffect(() => {
    if (!product || downsellShown) return;

    const handlePopState = (e: PopStateEvent) => {
      // Push state back to prevent leaving
      window.history.pushState(null, "", window.location.href);
      setDownsellOpen(true);
      setDownsellShown(true);
    };

    // Push an extra history entry so we can intercept "back"
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [product, downsellShown]);

  if (!product || !slug) {
    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-50">
          <PromoTopBanner />
          <PromoNav />
        </div>
        <main className="mx-auto w-full max-w-screen-2xl px-4 py-10">
          <h1 className="text-lg font-extrabold tracking-tight text-foreground">Produto não encontrado</h1>
          <p className="mt-2 text-sm text-muted-foreground">O item que você tentou acessar não está disponível.</p>
          <Button asChild className="mt-6 rounded-full">
            <Link to="/">Voltar para a vitrine</Link>
          </Button>
        </main>
        <PromoFooter />
      </div>
    );
  }

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: detail?.category ?? "PROMOÇÃO" },
    { label: product.name },
  ];
  const ratingAvg = detail?.rating?.average ?? 5.0;
  const ratingCount = detail?.rating?.count ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-50">
        <PromoTopBanner />
        <PromoNav />
      </div>

      <main>
        <PromoBreadcrumb items={breadcrumbItems} variant="highlighted" />

        <section className="mx-auto w-full max-w-screen-2xl px-4 pt-4" aria-label="Detalhes do produto">
          <div className="rounded-2xl border bg-muted/20 p-3">
            <Carousel setApi={setCarouselApi} opts={{ loop: true }} className="w-full">
              <CarouselContent>
                {images.map((img, idx) => (
                  <CarouselItem key={`${img.src}-${idx}`} className="pl-0">
                    <div className="rounded-xl bg-background">
                      <AspectRatio ratio={1}>
                        <img
                          src={img.src}
                          alt={img.alt}
                          className="h-full w-full object-contain p-4"
                          loading={idx === 0 ? "eager" : "lazy"}
                          decoding="async"
                        />
                      </AspectRatio>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>

            <div className="mt-3 flex items-center justify-center gap-2" aria-label="Indicadores do carrossel">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={cn(
                    "h-2 w-2 rounded-full transition-colors",
                    i === activeIndex ? "bg-brand" : "bg-muted-foreground/30",
                  )}
                  aria-label={`Ir para a imagem ${i + 1}`}
                  aria-current={i === activeIndex}
                  onClick={() => carouselApi?.scrollTo(i)}
                />
              ))}
            </div>
          </div>

          <header className="pt-4">
            <h1 className="text-pretty text-xl font-extrabold leading-tight tracking-tight text-foreground">
              {product.name}
            </h1>

            <div className="mt-2 flex items-center gap-2">
              <Stars value={ratingAvg} size={18} />
              <span className="text-sm font-semibold text-brand">{formatRating(ratingAvg)}/5</span>
              <span className="text-sm text-muted-foreground">({ratingCount} avaliações)</span>
            </div>

            <div className="mt-3">
              {product.oldPrice ? (
                <div className="text-sm text-muted-foreground line-through">{product.oldPrice}</div>
              ) : null}
              <div className="mt-1 text-4xl font-extrabold leading-none text-brand">{product.newPrice}</div>
            </div>

            <div className="mt-4 space-y-3">
              <Button
                onClick={handleBuyNow}
                className="h-14 w-full rounded-2xl bg-brand text-brand-foreground hover:bg-brand/90 shadow-lg"
                aria-label="Comprar agora"
              >
                <span className="text-lg font-bold">Comprar agora</span>
              </Button>
              
              <Button
                onClick={handleAddToCart}
                variant="outline"
                className="h-14 w-full rounded-2xl border-2 border-muted-foreground/20 bg-background text-foreground hover:bg-muted"
                aria-label="Adicionar ao carrinho"
              >
                <span className="text-base font-medium">Adicionar ao carrinho</span>
              </Button>
            </div>
          </header>

          <section className="mt-8 border-t pt-6" aria-label="Descrição do produto">
            <h2 className="text-base font-extrabold tracking-tight text-foreground">{detail?.descriptionTitle ?? "Descrição do Produto"}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail?.description ?? product.desc}</p>
          </section>

          <section className="mt-8 border-t pt-6" aria-label="Características">
            <h2 className="text-base font-extrabold tracking-tight text-foreground">{detail?.featuresTitle ?? "Características"}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {(detail?.features ?? []).map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 border-t pb-10 pt-6" aria-label="Opiniões do produto">
            <h2 className="text-lg font-extrabold tracking-tight text-foreground">Opiniões do produto</h2>

            <div className="mt-4 rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-5xl font-extrabold text-brand">{formatRating(ratingAvg)}</span>
                <Stars value={ratingAvg} size={24} />
              </div>

              <div className="mt-3 space-y-1">
                <p className="text-sm text-foreground">
                  <span className="font-bold">{ratingCount} avaliações</span> para este produto
                </p>
                <p className="text-sm">
                  <span className="font-bold text-brand">{detail?.rating?.recommendPercent ?? 98}%</span>
                  <span className="text-foreground"> dos clientes recomendam este produto</span>
                </p>
              </div>

              <div className="mt-5">
                <p className="text-sm font-bold text-foreground">Filtrar por:</p>
                <p className="mt-2 text-xs text-muted-foreground">Notas</p>

                <div className="mt-3 space-y-2">
                  {(detail?.rating?.distribution ?? [
                    { stars: 5, percent: 93.5 },
                    { stars: 4, percent: 5 },
                    { stars: 3, percent: 0.2 },
                    { stars: 2, percent: 0 },
                    { stars: 1, percent: 1.3 },
                  ]).map((item) => (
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
                        {item.percent.toLocaleString("pt-BR", { minimumFractionDigits: item.percent % 1 !== 0 ? 1 : 0 })}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <ReviewsList
              reviews={detail?.reviews ?? []}
              productName={product.name}
            />
          </section>
        </section>
      </main>

      <PromoFooter />
      
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />

      <DownsellDialog
        open={downsellOpen}
        onOpenChange={setDownsellOpen}
        product={product}
        onAccept={() => {}}
        onDecline={() => navigate(-1)}
      />
    </div>
  );
}
