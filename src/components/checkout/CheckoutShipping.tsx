import { Package, Truck, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ShippingOption = "gratis" | "expresso" | "capitais";

interface ShippingOptionData {
  key: ShippingOption;
  icon: typeof Package;
  title: string;
  badge?: string;
  description: string;
  highlight?: string;
  price: string;
  priceValue: number;
}

const shippingOptions: ShippingOptionData[] = [
  {
    key: "gratis",
    icon: Package,
    title: "Frete grátis",
    badge: "GRÁTIS",
    description: "8 a 12 dias úteis",
    price: "R$ 0,00",
    priceValue: 0,
  },
  {
    key: "expresso",
    icon: Truck,
    title: "Frete expresso",
    description: "3 a 6 dias úteis",
    price: "R$ 22,57",
    priceValue: 22.57,
  },
  {
    key: "capitais",
    icon: Clock,
    title: "Entrega para capitais",
    description: "Válido apenas para capitais do Brasil",
    highlight: "em até 2 dias",
    price: "R$ 29,64",
    priceValue: 29.64,
  },
];

interface CheckoutShippingProps {
  selected: ShippingOption;
  onSelect: (option: ShippingOption) => void;
}

export function CheckoutShipping({ selected, onSelect }: CheckoutShippingProps) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Package className="h-5 w-5 text-brand" />
        <h2 className="text-base font-bold text-foreground">Opções de entrega</h2>
      </div>

      <div className="space-y-3">
        {shippingOptions.map((option) => {
          const isSelected = selected === option.key;
          const Icon = option.icon;

          return (
            <button
              key={option.key}
              type="button"
              onClick={() => onSelect(option.key)}
              className={cn(
                "flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-colors",
                isSelected
                  ? "border-brand bg-brand/5"
                  : "border-muted bg-background hover:border-muted-foreground/30"
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  isSelected ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">{option.title}</span>
                  {option.badge && (
                    <span className="rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold text-brand-foreground">
                      {option.badge}
                    </span>
                  )}
                </div>
                {option.highlight && (
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-brand">
                    <CheckCircle2 className="h-3 w-3" />
                    <span className="font-medium">{option.highlight}</span>
                  </div>
                )}
                <p className="mt-0.5 text-xs text-muted-foreground">{option.description}</p>
              </div>

              <span className={cn("text-sm font-bold", isSelected ? "text-brand" : "text-foreground")}>
                {option.price}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function getShippingPrice(option: ShippingOption): number {
  return shippingOptions.find((o) => o.key === option)?.priceValue ?? 0;
}
