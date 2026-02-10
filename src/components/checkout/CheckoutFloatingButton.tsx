import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CheckoutFloatingButtonProps {
  disabled: boolean;
  onClick: () => void;
  label?: string;
  helperText?: string;
}

export function CheckoutFloatingButton({
  disabled,
  onClick,
  label = "Pagar com segurança",
  helperText = "Preencha todos os campos para continuar",
}: CheckoutFloatingButtonProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background px-4 pb-6 pt-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="mx-auto max-w-screen-md">
        <Button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className={cn(
            "h-14 w-full rounded-2xl text-base font-bold transition-colors",
            disabled
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-brand-light text-brand-light-foreground hover:bg-brand-light/90"
          )}
        >
          <Lock className="mr-2 h-4 w-4" />
          {label}
        </Button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {helperText}
        </p>
      </div>
    </div>
  );
}
