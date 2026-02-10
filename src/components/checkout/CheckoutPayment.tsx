import { QrCode, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

export type PaymentMethod = "pix" | "cartao";

interface PaymentOptionData {
  key: PaymentMethod;
  icon: typeof QrCode;
  title: string;
  badge?: string;
  line1: string;
  line2: string;
}

const paymentOptions: PaymentOptionData[] = [
  {
    key: "pix",
    icon: QrCode,
    title: "PIX",
    badge: "RECOMENDADO",
    line1: "Aprovação instantânea",
    line2: "Sem taxas adicionais",
  },
];

interface CheckoutPaymentProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
}

export function CheckoutPayment({ selected, onSelect }: CheckoutPaymentProps) {
  return (
    <div className="space-y-3">
      {paymentOptions.map((option) => {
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
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                isSelected ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground"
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
              <p className="mt-0.5 text-xs text-muted-foreground">{option.line1}</p>
              <p className="text-xs text-muted-foreground">{option.line2}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
