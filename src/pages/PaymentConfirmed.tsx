import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle2, Package, Truck, Calendar, Home, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import boticarioLogo from "@/assets/boticario-wordmark-black.png";

interface OrderData {
  transactionId: string;
  total: number;
  itemCount: number;
  customerName: string;
  shippingAddress: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
  };
}

export default function PaymentConfirmed() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showContent, setShowContent] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // Get order data from navigation state
  const orderData = location.state as OrderData | null;

  // Animate content appearance
  useEffect(() => {
    const timer1 = setTimeout(() => setShowContent(true), 300);
    const timer2 = setTimeout(() => setShowDetails(true), 800);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  // Calculate estimated delivery (5-10 business days from now)
  const getEstimatedDelivery = () => {
    const today = new Date();
    const minDays = 5;
    const maxDays = 10;
    
    const addBusinessDays = (date: Date, days: number) => {
      const result = new Date(date);
      let count = 0;
      while (count < days) {
        result.setDate(result.getDate() + 1);
        const dayOfWeek = result.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
          count++;
        }
      }
      return result;
    };

    const minDate = addBusinessDays(today, minDays);
    const maxDate = addBusinessDays(today, maxDays);

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
    };

    return `${formatDate(minDate)} - ${formatDate(maxDate)}`;
  };

  const formatCurrency = (value: number) =>
    value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand/5 via-background to-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="flex h-14 items-center justify-center px-4">
          <img
            src={boticarioLogo}
            alt="O Boticário"
            className="h-5 object-contain"
          />
        </div>
      </header>

      <main className="mx-auto max-w-screen-md px-4 pt-8 pb-12">
        {/* Success Animation */}
        <div className="flex flex-col items-center mb-8">
          {/* Animated Circle with Check */}
          <div className="relative">
            {/* Outer glow ring */}
            <div 
              className={`absolute inset-0 rounded-full bg-brand/20 transition-all duration-1000 ${
                showContent ? "scale-150 opacity-0" : "scale-100 opacity-100"
              }`}
              style={{ width: 120, height: 120, left: -10, top: -10 }}
            />
            
            {/* Success circle */}
            <div 
              className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand/80 shadow-xl transition-all duration-500 ${
                showContent ? "scale-100 opacity-100" : "scale-50 opacity-0"
              }`}
            >
              <CheckCircle2 
                className={`h-12 w-12 text-brand-foreground transition-all duration-500 delay-200 ${
                  showContent ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
                strokeWidth={2.5}
              />
              
              {/* Sparkles */}
              <Sparkles 
                className={`absolute -top-2 -right-2 h-6 w-6 text-amber-400 transition-all duration-500 delay-500 ${
                  showContent ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              />
              <Sparkles 
                className={`absolute -bottom-1 -left-3 h-5 w-5 text-amber-400 transition-all duration-500 delay-700 ${
                  showContent ? "scale-100 opacity-100" : "scale-0 opacity-0"
                }`}
              />
            </div>
          </div>

          {/* Title */}
          <div 
            className={`text-center mt-6 transition-all duration-500 delay-300 ${
              showContent ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            <h1 className="text-2xl font-bold text-brand mb-2">
              Pagamento Confirmado!
            </h1>
            <p className="text-muted-foreground">
              Seu pedido foi recebido com sucesso
            </p>
          </div>
        </div>

        {/* Order Card */}
        <div 
          className={`rounded-3xl border bg-card p-6 mb-4 shadow-sm transition-all duration-500 delay-500 ${
            showDetails ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          {/* Order Number */}
          <div className="text-center pb-5 border-b mb-5">
            <p className="text-xs text-muted-foreground tracking-widest mb-1">
              NÚMERO DO PEDIDO
            </p>
            <p className="text-lg font-bold text-foreground font-mono">
              #{orderData?.transactionId?.slice(-8).toUpperCase() || "XXXXXXXX"}
            </p>
          </div>

          {/* Order Details Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* Total */}
            <div className="rounded-2xl bg-muted/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10">
                  <Package className="h-4 w-4 text-brand" />
                </div>
                <span className="text-xs text-muted-foreground">Total pago</span>
              </div>
              <p className="text-lg font-bold text-foreground">
                {orderData?.total ? formatCurrency(orderData.total) : "R$ --,--"}
              </p>
            </div>

            {/* Items */}
            <div className="rounded-2xl bg-muted/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10">
                  <Package className="h-4 w-4 text-brand" />
                </div>
                <span className="text-xs text-muted-foreground">Itens</span>
              </div>
              <p className="text-lg font-bold text-foreground">
                {orderData?.itemCount || 1} {(orderData?.itemCount || 1) === 1 ? "item" : "itens"}
              </p>
            </div>
          </div>
        </div>

        {/* Shipping Info */}
        <div 
          className={`rounded-3xl border bg-card p-6 mb-4 shadow-sm transition-all duration-500 delay-700 ${
            showDetails ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10">
              <Truck className="h-5 w-5 text-brand" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Entrega</p>
              <p className="text-sm text-muted-foreground">Acompanhe seu pedido</p>
            </div>
          </div>

          {/* Delivery Address */}
          {orderData?.shippingAddress && (
            <div className="rounded-2xl bg-muted/50 p-4 mb-4">
              <p className="text-xs text-muted-foreground mb-1">Endereço de entrega</p>
              <p className="text-sm text-foreground">
                {orderData.shippingAddress.street}, {orderData.shippingAddress.number}
              </p>
              <p className="text-sm text-foreground">
                {orderData.shippingAddress.neighborhood} - {orderData.shippingAddress.city}/{orderData.shippingAddress.state}
              </p>
            </div>
          )}

          {/* Estimated Delivery */}
          <div className="flex items-center gap-3 rounded-2xl bg-brand/5 p-4 border border-brand/10">
            <Calendar className="h-5 w-5 text-brand" />
            <div>
              <p className="text-xs text-muted-foreground">Previsão de entrega</p>
              <p className="font-semibold text-brand">{getEstimatedDelivery()}</p>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div 
          className={`rounded-3xl border bg-card p-6 mb-6 shadow-sm transition-all duration-500 delay-900 ${
            showDetails ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <p className="font-semibold text-foreground mb-4">Próximos passos</p>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">
                1
              </span>
              <p className="text-sm text-muted-foreground">
                Você receberá um e-mail com a confirmação do pedido
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">
                2
              </span>
              <p className="text-sm text-muted-foreground">
                Quando o pedido for enviado, enviaremos o código de rastreio
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">
                3
              </span>
              <p className="text-sm text-muted-foreground">
                Acompanhe a entrega diretamente pelo site dos Correios
              </p>
            </div>
          </div>
        </div>

        {/* Back to Store Button */}
        <Button
          onClick={() => navigate("/")}
          className={`w-full h-14 rounded-2xl bg-brand text-brand-foreground hover:bg-brand/90 font-semibold text-base shadow-lg transition-all duration-500 delay-1000 ${
            showDetails ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <Home className="h-5 w-5 mr-2" />
          Voltar à loja
        </Button>

        {/* Thank You Message */}
        <p 
          className={`text-center text-sm text-muted-foreground mt-6 transition-all duration-500 delay-1100 ${
            showDetails ? "opacity-100" : "opacity-0"
          }`}
        >
          Obrigado por comprar com O Boticário! 💚
        </p>
      </main>
    </div>
  );
}
