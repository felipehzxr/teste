import { useNavigate } from "react-router-dom";
import { Gift, Truck, Clock, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { PromoProduct } from "@/data/promoProducts";

interface DownsellDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: PromoProduct;
  onAccept: () => void;
  onDecline: () => void;
  skipNavigation?: boolean;
}

export function DownsellDialog({
  open,
  onOpenChange,
  product,
  onAccept,
  onDecline,
  skipNavigation = false,
}: DownsellDialogProps) {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleAccept = () => {
    addItem(product);
    toast({
      title: "Oferta especial aplicada!",
      description: "Frete único de R$ 14,90 com entrega expressa.",
      duration: 3000,
    });
    onAccept();
    onOpenChange(false);
    if (!skipNavigation) {
      navigate("/checkout");
    }
  };

  const handleDecline = () => {
    onDecline();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[92vw] rounded-2xl border-2 border-brand/30 p-0 sm:max-w-md">
        <div className="relative overflow-hidden rounded-2xl">
          {/* Top accent */}
          <div className="bg-gradient-to-r from-brand to-brand/80 px-5 py-3 text-center">
            <p className="text-sm font-extrabold uppercase tracking-wider text-brand-foreground">
              ⚡ Espere! Oferta Exclusiva ⚡
            </p>
          </div>

          <div className="px-5 pb-5 pt-4">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-center text-lg font-extrabold leading-tight text-foreground">
                Não vá embora sem aproveitar!
              </DialogTitle>
              <DialogDescription className="text-center text-sm text-muted-foreground">
                Preparamos uma condição especial só pra você:
              </DialogDescription>
            </DialogHeader>

            {/* Product image + name */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border bg-muted/30 p-3">
              <img
                src={product.imageSrc}
                alt={product.imageAlt}
                className="h-20 w-20 rounded-lg object-contain"
              />
              <div className="flex-1">
                <p className="text-sm font-bold leading-tight text-foreground">
                  {product.name}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  {product.oldPrice && (
                    <span className="text-xs text-muted-foreground line-through">
                      {product.oldPrice}
                    </span>
                  )}
                  <span className="text-lg font-extrabold text-brand">
                    {product.newPrice}
                  </span>
                </div>
              </div>
            </div>

            {/* Downsell benefits */}
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center gap-3 rounded-lg bg-emerald-50 px-3 py-2.5 dark:bg-emerald-950/30">
                <Truck className="h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Frete único de R$ 14,90
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Economia de até 50% no frete!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2.5 dark:bg-blue-950/30">
                <Clock className="h-5 w-5 shrink-0 text-blue-600" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Entrega em 1-2 dias úteis
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Direto na sua residência
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg bg-amber-50 px-3 py-2.5 dark:bg-amber-950/30">
                <ShieldCheck className="h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Garantia de satisfação
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Ou seu dinheiro de volta
                  </p>
                </div>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="mt-5 space-y-2.5">
              <Button
                onClick={handleAccept}
                className="h-14 w-full rounded-2xl bg-brand text-brand-foreground shadow-lg hover:bg-brand/90"
              >
                <Gift className="mr-2 h-5 w-5" />
                <span className="text-base font-bold">
                  Sim, quero essa oferta!
                </span>
              </Button>

              <button
                onClick={handleDecline}
                className="w-full py-2 text-center text-xs text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
              >
                Não, obrigada. Prefiro pagar mais caro no frete.
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
