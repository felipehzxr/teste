import { useState } from "react";
import { AlertCircle, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Link } from "react-router-dom";
import { CartDrawer } from "@/components/promo/CartDrawer";

export function CheckoutProductCard() {
  const { items, totalItems, subtotal } = useCart();
  const [cartOpen, setCartOpen] = useState(false);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border bg-card p-6 text-center">
        <ShoppingCart className="mx-auto h-10 w-10 text-muted-foreground/30" />
        <p className="mt-3 text-sm text-muted-foreground">
          Seu carrinho está vazio
        </p>
        <Link
          to="/"
          className="mt-4 inline-block text-sm font-semibold text-brand underline"
        >
          Voltar para a vitrine
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border bg-card p-4">
        {items.map((item, idx) => (
          <div key={item.product.slug}>
            <div className="flex gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                <span className="absolute left-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
                  {item.quantity}
                </span>
                <img
                  src={item.product.imageSrc}
                  alt={item.product.imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground line-clamp-2">
                      {item.product.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.product.brand}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="shrink-0 text-xs font-medium text-muted-foreground underline hover:text-foreground"
                  >
                    Editar
                  </button>
                </div>

                <p className="mt-1 text-base font-bold text-brand">
                  {item.product.newPrice}
                </p>
              </div>
            </div>

            {idx < items.length - 1 && (
              <div className="my-4 border-t" />
            )}
          </div>
        ))}

        <div className="mt-4 flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <span className="text-xs font-medium text-destructive">
            Estoque limitado para esta promoção
          </span>
        </div>
      </div>

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}

export function CheckoutMiniHeader() {
  const { totalItems, subtotal } = useCart();

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10">
          <ShoppingCart className="h-4 w-4 text-brand" />
        </div>
        <span className="text-sm text-muted-foreground">
          {totalItems} {totalItems === 1 ? "item" : "itens"}
        </span>
      </div>

      <div className="text-right">
        <span className="text-xs text-muted-foreground">Total</span>
        <p className="text-lg font-bold text-brand">{subtotal}</p>
      </div>
    </div>
  );
}
