import { Lock } from "lucide-react";
import boticarioWordmark from "@/assets/boticario-wordmark-black.png";

export function CheckoutHeader() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background border-b">
      <div className="mx-auto flex h-14 max-w-screen-md items-center justify-between px-4">
        <div className="flex-shrink-0">
          <img
            src={boticarioWordmark}
            alt="O Boticário"
            className="h-5 w-auto object-contain"
          />
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-muted-foreground/20 bg-background px-3 py-1.5">
          <Lock className="h-4 w-4 text-brand" />
          <span className="text-xs font-medium text-muted-foreground">
            Ambiente seguro
          </span>
        </div>
      </div>
    </header>
  );
}
