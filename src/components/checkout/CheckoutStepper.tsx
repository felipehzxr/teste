import { User, MapPin, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

type Step = "dados" | "endereco" | "pagamento";

interface CheckoutStepperProps {
  currentStep: Step;
}

const steps: { key: Step; label: string; icon: typeof User }[] = [
  { key: "dados", label: "Dados", icon: User },
  { key: "endereco", label: "Endereço", icon: MapPin },
  { key: "pagamento", label: "Pagamento", icon: CreditCard },
];

export function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  const currentIndex = steps.findIndex((s) => s.key === currentStep);

  return (
    <div className="flex items-center justify-center gap-0 py-6">
      {steps.map((step, idx) => {
        const isActive = idx === currentIndex;
        const isCompleted = idx < currentIndex;
        const Icon = step.icon;

        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                  isActive
                    ? "bg-brand text-brand-foreground"
                    : isCompleted
                    ? "bg-brand/20 text-brand"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  isActive ? "text-brand" : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div
                className={cn(
                  "mx-2 h-0.5 w-12 sm:w-16 rounded-full -translate-y-3",
                  idx < currentIndex ? "bg-brand" : "bg-muted"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
