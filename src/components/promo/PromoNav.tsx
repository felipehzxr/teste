import { Heart, Menu, ShoppingBag, User, Home, Package, MessageSquare, Shield, FileText, Truck, RefreshCcw, ArrowLeftRight, Star } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

import boticarioLogo from "@/assets/boticario-wordmark.png";
import { cn } from "@/lib/utils";
import { useCart } from "@/contexts/CartContext";
import { CartDrawer } from "@/components/promo/CartDrawer";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

import { useToast } from "@/hooks/use-toast";

type PromoNavProps = {
  className?: string;
};

const navigationItems = [
  { label: "Início", href: "/", icon: Home },
  { label: "Avaliações", href: "/avaliacoes", icon: MessageSquare },
  { label: "Garantias", href: "/politica/politica-de-privacidade", icon: Shield },
];

const institutionalItems = [
  { label: "Política de Privacidade", href: "/politica/politica-de-privacidade", icon: FileText },
  { label: "Termos de Uso", href: "/politica/termos-de-uso", icon: FileText },
  { label: "Política de Envio", href: "/politica/politica-de-envio", icon: Truck },
  { label: "Política de Reembolso", href: "/politica/politica-de-reembolso", icon: RefreshCcw },
  { label: "Trocas e Devoluções", href: "/politica/trocas-e-devolucoes", icon: ArrowLeftRight },
];

export function PromoNav({ className }: PromoNavProps) {
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();
  const { totalItems } = useCart();

  return (
    <>
      <nav className={cn("w-full border-b bg-background", className)} aria-label="Navegação principal">
        <div className="mx-auto grid h-16 w-full max-w-screen-2xl grid-cols-[136px_1fr_136px] items-center px-2 sm:h-14 sm:grid-cols-[176px_1fr_176px] sm:px-4">
          <div className="flex items-center justify-start">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center text-foreground sm:h-10 sm:w-10"
              aria-label="Abrir menu"
              onClick={() => setIsMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>

          <Link
            to="/"
            className="min-w-0 justify-self-center flex items-center justify-center"
            aria-label="Ir para o início"
          >
            <img
              src={boticarioLogo}
              alt="O Boticário"
              className="mx-auto h-12 w-auto max-w-[clamp(148px,46vw,220px)] -translate-x-[40px] object-contain sm:h-9 sm:max-w-[240px] sm:translate-x-0"
              loading="eager"
              decoding="async"
            />
          </Link>

          <div className="flex items-center justify-end gap-1 sm:gap-4">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center text-foreground sm:h-10 sm:w-10"
              aria-label="Minha conta"
              onClick={() => toast({ title: "Em breve!", duration: 2000 })}
            >
              <User className="h-6 w-6" />
            </button>

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center sm:h-10 sm:w-10"
              aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              aria-pressed={isFavorite}
              onClick={() => setIsFavorite((v) => !v)}
            >
              <Heart
                className={cn(
                  "h-6 w-6 transition-colors",
                  isFavorite ? "fill-destructive text-destructive" : "fill-transparent text-foreground",
                )}
              />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex h-9 w-9 items-center justify-center text-foreground sm:h-10 sm:w-10"
              aria-label={`Carrinho com ${totalItems} itens`}
            >
              <ShoppingBag className="h-6 w-6" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-brand-foreground">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      <CartDrawer open={isCartOpen} onOpenChange={setIsCartOpen} />

      {/* Menu Drawer */}
      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent side="left" className="w-[85vw] max-w-[360px] p-0 flex flex-col">
          {/* Header */}
          <SheetHeader className="bg-brand px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle asChild>
                  <img
                    src={boticarioLogo}
                    alt="O Boticário"
                    className="h-7 w-auto brightness-0 invert translate-y-1"
                  />
                </SheetTitle>
                <div className="flex items-center gap-1.5 mt-4">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm text-white/90">4.9 (37.538 avaliações)</span>
                </div>
              </div>
            </div>
          </SheetHeader>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {/* Navegação */}
            <div className="mb-8">
              <h3 className="text-xs font-semibold text-muted-foreground tracking-wider mb-4">
                NAVEGAÇÃO
              </h3>
              <ul className="space-y-1">
                {navigationItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-2 py-3 rounded-lg text-foreground hover:bg-muted transition-colors",
                        location.pathname === item.href && "bg-muted font-medium"
                      )}
                    >
                      <item.icon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-base">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Institucional */}
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground tracking-wider mb-4">
                INSTITUCIONAL
              </h3>
              <ul className="space-y-1">
                {institutionalItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-2 py-3 rounded-lg text-foreground hover:bg-muted transition-colors",
                        location.pathname === item.href && "bg-muted font-medium"
                      )}
                    >
                      <item.icon className="h-5 w-5 text-muted-foreground" />
                      <span className="text-base">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Footer Button */}
          <div className="p-6 border-t">
            <Button
              asChild
              className="w-full h-12 text-base font-semibold bg-brand hover:bg-brand/90"
            >
              <Link to="/" onClick={() => setIsMenuOpen(false)}>
                Ver Produtos
              </Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
