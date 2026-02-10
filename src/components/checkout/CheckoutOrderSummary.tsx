import { Receipt } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { getShippingPrice, type ShippingOption } from "./CheckoutShipping";

interface CheckoutOrderSummaryProps {
  shipping: ShippingOption;
}

export function CheckoutOrderSummary({ shipping }: CheckoutOrderSummaryProps) {
  const { items } = useCart();

  const subtotalValue = items.reduce((sum, item) => {
    const price = parseFloat(
      item.product.newPrice
        .replace("R$", "")
        .replace(".", "")
        .replace(",", ".")
        .trim()
    );
    return sum + (isNaN(price) ? 0 : price * item.quantity);
  }, 0);

  const shippingValue = getShippingPrice(shipping);
  const protectionFee = shipping === "gratis" ? 19.98 : 0;
  const totalValue = subtotalValue + shippingValue + protectionFee;

  const formatCurrency = (value: number) =>
    value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Receipt className="h-5 w-5 text-brand" />
        <h2 className="text-base font-bold text-foreground">Resumo do pedido</h2>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Subtotal</span>
          <span className="text-sm font-medium text-foreground">
            {formatCurrency(subtotalValue)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Frete</span>
          <span className={`text-sm font-medium ${shippingValue === 0 ? "text-brand" : "text-foreground"}`}>
            {shippingValue === 0 ? "Grátis" : formatCurrency(shippingValue)}
          </span>
        </div>

        {protectionFee > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Taxa de Proteção</span>
            <span className="text-sm font-medium text-foreground">
              {formatCurrency(protectionFee)}
            </span>
          </div>
        )}

        <div className="my-3 border-t" />

        <div className="flex items-center justify-between">
          <span className="text-base font-bold text-foreground">Total</span>
          <span className="text-xl font-bold text-brand">
            {formatCurrency(totalValue)}
          </span>
        </div>
      </div>
    </div>
  );
}
