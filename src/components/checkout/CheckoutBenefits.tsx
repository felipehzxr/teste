import { ShieldCheck, Truck, Award } from "lucide-react";

const benefits = [
  { icon: ShieldCheck, label: "Pagamento\nseguro" },
  { icon: Truck, label: "Frete\ngarantido" },
  { icon: Award, label: "Garantia\n90 dias" },
];

export function CheckoutBenefits() {
  return (
    <div className="flex items-center justify-center gap-10 py-6">
      {benefits.map((benefit, idx) => {
        const Icon = benefit.icon;
        return (
          <div key={idx} className="flex flex-col items-center gap-2 text-center">
            <Icon className="h-7 w-7 text-brand" />
            <span className="text-xs text-muted-foreground whitespace-pre-line leading-tight">
              {benefit.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
