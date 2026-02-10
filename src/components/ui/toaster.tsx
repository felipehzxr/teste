import { Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Toast, ToastProvider, ToastViewport } from "@/components/ui/toast";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, variant, ...props }) {
        const isError = variant === "destructive";
        
        return (
          <Toast key={id} {...props}>
            <div className="flex items-center gap-3">
              <div 
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  isError ? "bg-red-500" : "bg-foreground"
                }`}
              >
                {isError ? (
                  <X className="h-4 w-4 text-white" strokeWidth={3} />
                ) : (
                  <Check className="h-4 w-4 text-background" strokeWidth={3} />
                )}
              </div>
              <span className="text-sm font-medium text-foreground">
                {title || description}
              </span>
            </div>
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
