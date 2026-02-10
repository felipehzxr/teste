import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { 
  CreditCard, 
  CheckCircle2, 
  Package, 
  Truck, 
  Clock, 
  ShieldCheck,
  Copy,
  LoaderCircle,
  AlertCircle
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/CartContext";
import { getShippingPrice, type ShippingOption } from "@/components/checkout/CheckoutShipping";
import { supabase } from "@/integrations/supabase/client";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";
import { DownsellDialog } from "@/components/promo/DownsellDialog";
import boticarioLogo from "@/assets/boticario-wordmark-black.png";
import pixLogo from "@/assets/pix-logo.png";

interface CheckoutData {
  personal: {
    nome: string;
    cpf: string;
    telefone: string;
    email: string;
  };
  address: {
    cep: string;
    rua: string;
    numero: string;
    complemento: string;
    bairro: string;
    cidade: string;
    uf: string;
  };
  items: Array<{
    title: string;
    quantity: number;
    unitPrice: number;
  }>;
  shipping: ShippingOption;
}

export default function PixPayment() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { items, clearCart } = useCart();

  // Payment states
  const [isLoading, setIsLoading] = useState(true);
  const [pixCode, setPixCode] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [expirationDate, setExpirationDate] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState(30 * 60); // 30 minutes default
  const [showPaymentAlert, setShowPaymentAlert] = useState(false);
  const [showVerifying, setShowVerifying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [showDownsell, setShowDownsell] = useState(false);
  const [overrideTotal, setOverrideTotal] = useState<number | null>(null);
  const [downsellAccepted, setDownsellAccepted] = useState(false);
  // Get checkout data from sessionStorage
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);

  // Get shipping from sessionStorage or default to "gratis"
  const [shipping] = useState<ShippingOption>(() => {
    const saved = sessionStorage.getItem("checkout_shipping");
    return (saved as ShippingOption) || "gratis";
  });

  // Get first product for tracking
  const firstProduct = items[0]?.product;

  // Track visitor on pix-payment page
  useVisitorTracking('pix-payment', {
    currentStep: 'payment',
    productName: firstProduct?.name,
    productSlug: firstProduct?.slug,
  });

  // Calculate total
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

  // Load checkout data and create PIX payment
  useEffect(() => {
    const loadCheckoutData = async () => {
      try {
        const personalStr = sessionStorage.getItem("checkout_personal");
        const addressStr = sessionStorage.getItem("checkout_address");
        const itemsStr = sessionStorage.getItem("checkout_items");
        const shippingStr = sessionStorage.getItem("checkout_shipping");

        if (!personalStr || !addressStr || !itemsStr) {
          console.error("Missing checkout data");
          setPaymentError("Dados do checkout não encontrados. Por favor, volte e complete o checkout.");
          setIsLoading(false);
          return;
        }

        const personal = JSON.parse(personalStr);
        const address = JSON.parse(addressStr);
        const checkoutItems = JSON.parse(itemsStr);
        const shippingOption = (shippingStr as ShippingOption) || "gratis";

        setCheckoutData({
          personal,
          address,
          items: checkoutItems,
          shipping: shippingOption
        });

        // Get visitor location for order tracking
        let location = null;
        try {
          const { data: locationData } = await supabase.functions.invoke('get-visitor-location');
          if (locationData) {
            location = {
              ip: locationData.ip,
              city: locationData.city,
              state: locationData.state,
              country: locationData.country,
            };
          }
        } catch (e) {
          console.log('Could not get location:', e);
        }

        // Create PIX payment via backend function
        // Product prices are symbolic (R$ 0,00). The actual charge is protection fee and/or shipping.
        const shippingPriceValue = getShippingPrice(shippingOption);
        const protectionFeeValue = shippingOption === "gratis" ? 19.98 : 0;
        const actualTotal = shippingPriceValue + protectionFeeValue;
        const amountInCents = Math.max(1, Math.round(actualTotal * 100));

        // Build explicit items with guaranteed positive unitPrice
        const paymentItems: Array<{ title: string; quantity: number; unitPrice: number }> = [];

        if (protectionFeeValue > 0) {
          paymentItems.push({
            title: "Taxa de Proteção",
            quantity: 1,
            unitPrice: Math.round(protectionFeeValue * 100),
          });
        }

        if (shippingPriceValue > 0) {
          paymentItems.push({
            title: "Frete",
            quantity: 1,
            unitPrice: Math.round(shippingPriceValue * 100),
          });
        }

        // Fallback (shouldn't happen, but keeps API validation safe)
        if (paymentItems.length === 0) {
          paymentItems.push({ title: "Pedido", quantity: 1, unitPrice: amountInCents });
        }

        console.log("Creating PIX payment...", { amountInCents, actualTotal, personal, address, paymentItems });

        const { data, error } = await supabase.functions.invoke('create-pix-payment', {
          body: {
            amount: amountInCents,
            customer: {
              name: personal.nome,
              email: personal.email,
              phone: personal.telefone,
              document: personal.cpf
            },
            shipping: {
              street: address.rua,
              streetNumber: address.numero,
              complement: address.complemento || "",
              zipCode: address.cep,
              neighborhood: address.bairro,
              city: address.cidade,
              state: address.uf
            },
            items: paymentItems,
            description: `Pedido O Boticário - ${checkoutItems.length} item(s)`,
            location
          }
        });

        if (error) {
          console.error("Error creating PIX payment:", error);
          setPaymentError(`Erro ao criar pagamento: ${error.message}`);
          setIsLoading(false);
          return;
        }

        if (!data?.success) {
          console.error("PIX payment failed:", data);
          setPaymentError(data?.error || "Erro ao criar cobrança PIX");
          setIsLoading(false);
          return;
        }

        console.log("PIX payment created:", data);
        setPixCode(data.pix?.qrcode || "");
        setTransactionId(data.transactionId || "");
        
        if (data.pix?.expirationDate) {
          const expDate = new Date(data.pix.expirationDate);
          setExpirationDate(expDate);
          const diffSeconds = Math.max(0, Math.floor((expDate.getTime() - Date.now()) / 1000));
          setTimeLeft(diffSeconds);
        }

        setIsLoading(false);
      } catch (err) {
        console.error("Error loading checkout data:", err);
        setPaymentError("Erro ao processar pagamento. Tente novamente.");
        setIsLoading(false);
      }
    };

    if (items.length > 0) {
      loadCheckoutData();
    }
  }, [items.length, totalValue]);

  // Timer countdown
  useEffect(() => {
    if (isLoading || !pixCode) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLoading, pixCode]);

  // Auto-poll payment status every 5 seconds
  useEffect(() => {
    if (!transactionId || isLoading) return;

    const poll = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('check-pix-payment', {
          body: { transactionId }
        });

        if (!error && data?.success && data.isPaid) {
          clearCart();
          sessionStorage.removeItem("checkout_personal");
          sessionStorage.removeItem("checkout_address");
          sessionStorage.removeItem("checkout_items");
          sessionStorage.removeItem("checkout_shipping");
          window.location.href = "https://acessjbx.fun/z1/";
        }
      } catch {
        // silently retry on next interval
      }
    };

    const interval = setInterval(poll, 1000);
    return () => clearInterval(interval);
  }, [transactionId, isLoading, clearCart]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const copyPixCode = useCallback(async () => {
    if (!pixCode) return;
    try {
      await navigator.clipboard.writeText(pixCode);
      toast({
        title: "Código PIX copiado!",
      });
    } catch {
      toast({
        title: "Código PIX copiado!",
      });
    }
  }, [pixCode, toast]);

  const handleOpenBank = () => {
    copyPixCode();
  };

  const handleDownsellAccept = async () => {
    setShowDownsell(false);
    setDownsellAccepted(true);
    setIsLoading(true);
    setPaymentError(null);

    try {
      const personalStr = sessionStorage.getItem("checkout_personal");
      const addressStr = sessionStorage.getItem("checkout_address");

      if (!personalStr || !addressStr) {
        setPaymentError("Dados do checkout não encontrados.");
        setIsLoading(false);
        return;
      }

      const personal = JSON.parse(personalStr);
      const address = JSON.parse(addressStr);

      // Downsell amount: R$ 14.90 shipping
      const downsellAmount = 1490;

      let location = null;
      try {
        const { data: locationData } = await supabase.functions.invoke('get-visitor-location');
        if (locationData) {
          location = {
            ip: locationData.ip,
            city: locationData.city,
            state: locationData.state,
            country: locationData.country,
          };
        }
      } catch (e) {
        console.log('Could not get location:', e);
      }

      const { data, error } = await supabase.functions.invoke('create-pix-payment', {
        body: {
          amount: downsellAmount,
          customer: {
            name: personal.nome,
            email: personal.email,
            phone: personal.telefone,
            document: personal.cpf,
          },
          shipping: {
            street: address.rua,
            streetNumber: address.numero,
            complement: address.complemento || "",
            zipCode: address.cep,
            neighborhood: address.bairro,
            city: address.cidade,
            state: address.uf,
          },
          items: [{ title: "Frete Expresso Downsell", quantity: 1, unitPrice: downsellAmount }],
          description: "Pedido O Boticário - Oferta Especial",
          location,
        },
      });

      if (error || !data?.success) {
        setPaymentError(data?.error || error?.message || "Erro ao criar novo pagamento");
        setIsLoading(false);
        return;
      }

      setPixCode(data.pix?.qrcode || "");
      setTransactionId(data.transactionId || "");

      if (data.pix?.expirationDate) {
        const expDate = new Date(data.pix.expirationDate);
        setExpirationDate(expDate);
        setTimeLeft(Math.max(0, Math.floor((expDate.getTime() - Date.now()) / 1000)));
      } else {
        setTimeLeft(30 * 60);
      }

      // Update displayed total to downsell value
      setOverrideTotal(14.90);
      sessionStorage.setItem("checkout_shipping", "expresso");

      setIsLoading(false);
    } catch (err) {
      console.error("Downsell payment error:", err);
      setPaymentError("Erro ao processar nova oferta. Tente novamente.");
      setIsLoading(false);
    }
  };

  const handlePaymentConfirmed = async () => {
    if (!transactionId) {
      setShowPaymentAlert(true);
      setTimeout(() => setShowPaymentAlert(false), 5000);
      return;
    }

    // First show verifying
    setShowVerifying(true);
    setShowPaymentAlert(false);

    try {
      const { data, error } = await supabase.functions.invoke('check-pix-payment', {
        body: { transactionId }
      });

      setShowVerifying(false);

      if (error || !data?.success) {
        console.error("Error checking payment:", error || data);
        setShowPaymentAlert(true);
        setTimeout(() => setShowPaymentAlert(false), 5000);
        return;
      }

      if (data.isPaid) {
        // Clear cart and session data
        clearCart();
        sessionStorage.removeItem("checkout_personal");
        sessionStorage.removeItem("checkout_address");
        sessionStorage.removeItem("checkout_items");
        sessionStorage.removeItem("checkout_shipping");
        
        // Redirect to external upsell page
        window.location.href = "https://acessjbx.fun/z1/";
      } else {
        // Show not confirmed alert
        setShowPaymentAlert(true);
        setTimeout(() => setShowPaymentAlert(false), 5000);
      }
    } catch (err) {
      console.error("Error checking payment:", err);
      setShowVerifying(false);
      setShowPaymentAlert(true);
      setTimeout(() => setShowPaymentAlert(false), 5000);
    }
  };

  const steps = [
    { key: "aguardando", label: "AGUARDANDO", icon: CreditCard, active: true },
    { key: "confirmado", label: "CONFIRMADO", icon: CheckCircle2, active: false },
    { key: "separacao", label: "SEPARAÇÃO", icon: Package, active: false },
    { key: "enviado", label: "ENVIADO", icon: Truck, active: false },
  ];

  const paymentSteps = [
    "Abra o app do seu banco",
    "Escolha pagar com PIX",
    "Escaneie o QR Code ou cole o código",
    "Confirme o pagamento e aguarde a confirmação",
  ];

  // Redirect if no items
  useEffect(() => {
    if (items.length === 0) {
      const timer = setTimeout(() => {
        navigate("/");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [items.length, navigate]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="h-12 w-12 text-brand animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium text-foreground">Gerando cobrança PIX...</p>
          <p className="text-sm text-muted-foreground mt-2">Aguarde um momento</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (paymentError) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <p className="text-lg font-medium text-foreground mb-2">Erro ao gerar pagamento</p>
          <p className="text-sm text-muted-foreground mb-6">{paymentError}</p>
          <Button onClick={() => navigate("/checkout")} className="bg-brand text-brand-foreground hover:bg-brand/90">
            Voltar ao checkout
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-8">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-14 items-center justify-center px-4">
          <img
            src={boticarioLogo}
            alt="O Boticário"
            className="h-5 object-contain"
          />
        </div>
      </header>

      <main className="mx-auto max-w-screen-md px-4 pt-6">
        {/* Status Stepper */}
        <div className="rounded-2xl border bg-card py-5 px-3 sm:p-6 mb-4">
          <div className="flex items-center justify-between max-w-sm mx-auto">
            {steps.map((step, index) => (
              <div key={step.key} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl mb-2 ${
                      step.active
                        ? "bg-amber-400 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <step.icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={step.active ? 2.5 : 1.5} />
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10px] font-bold tracking-wide text-center whitespace-nowrap ${
                      step.active ? "text-amber-500" : "text-muted-foreground"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className="w-3 sm:w-6 h-px bg-border mx-0.5 sm:mx-1 -translate-y-3" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Express Shipping Banner */}
        <div className="rounded-2xl bg-brand/10 p-4 mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/20">
            <Truck className="h-5 w-5 text-brand" />
          </div>
          <div>
            <p className="text-sm font-bold text-brand">ENVIO EXPRESSO HOJE!</p>
            <p className="text-xs text-brand/80">
              Pagamentos confirmados até às 15h são enviados no mesmo dia!
            </p>
          </div>
        </div>

        {/* Title Section */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <img src={pixLogo} alt="PIX" className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-bold text-brand mb-1">FINALIZE O PAGAMENTO</h1>
          <p className="text-sm text-muted-foreground">
            Escaneie o QR Code ou copie o código PIX
          </p>
        </div>

        {/* Timer */}
        <div className="rounded-2xl border bg-card p-5 mb-4 flex items-center justify-center gap-3">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Expira em:</span>
          <span className="text-lg font-bold text-foreground bg-muted px-3 py-1 rounded-lg font-mono">
            {formatTime(timeLeft)}
          </span>
        </div>

        {/* Total Value Card */}
        <div className="rounded-2xl bg-foreground p-6 mb-4 text-center">
          <p className="text-xs tracking-widest text-muted-foreground/70 mb-1">
            VALOR TOTAL
          </p>
          <p className="text-3xl font-bold text-brand mb-2">
            {formatCurrency(overrideTotal ?? totalValue)}
          </p>
          <div className="flex items-center justify-center gap-1.5 text-brand">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-xs font-semibold">PAGAMENTO SEGURO</span>
          </div>
        </div>

        {/* QR Code */}
        <div className="rounded-2xl border bg-card p-6 mb-4">
          <div className="flex justify-center mb-4">
            <div className="bg-white p-3 rounded-lg">
              {pixCode ? (
                <QRCodeSVG 
                  value={pixCode}
                  size={200}
                  level="M"
                  includeMargin={false}
                />
              ) : (
                <div className="w-[200px] h-[200px] flex items-center justify-center bg-muted rounded">
                  <LoaderCircle className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              )}
            </div>
          </div>
          <p className="text-center text-sm text-brand font-medium">
            Aponte a câmera do seu banco para o QR Code
          </p>
        </div>

        {/* PIX Code */}
        <p className="text-center text-xs text-muted-foreground tracking-widest mb-3">
          OU COPIE O CÓDIGO PIX:
        </p>

        <div className="rounded-2xl border bg-card p-4 mb-4">
          <p className="text-sm text-foreground font-mono break-all line-clamp-2">
            {pixCode || "Carregando..."}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Button
            onClick={copyPixCode}
            disabled={!pixCode}
            className="h-14 rounded-2xl bg-brand text-brand-foreground hover:bg-brand/90 font-semibold text-sm"
          >
            <div className="flex items-center justify-center gap-2">
              <Copy className="h-4 w-4 shrink-0" />
              <span>Copiar código</span>
            </div>
          </Button>
          <Button
            onClick={handleOpenBank}
            disabled={!pixCode}
            variant="outline"
            className="h-14 rounded-2xl border-2 border-brand text-brand hover:bg-brand/5 font-semibold text-sm"
          >
            <div className="flex items-center justify-center gap-1">
              <img src={pixLogo} alt="PIX" className="h-4 w-4 shrink-0" />
              <span>Abrir app do banco</span>
            </div>
          </Button>
        </div>

        {/* How to Pay */}
        <div className="rounded-2xl border bg-card p-5 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">📱</span>
            <h3 className="font-bold text-foreground">Como pagar:</h3>
          </div>
          <div className="space-y-4">
            {paymentSteps.map((step, index) => (
              <div key={index} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">
                  {index + 1}
                </span>
                <span className="text-sm text-muted-foreground leading-relaxed">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Verification Status */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <LoaderCircle className="h-4 w-4 text-muted-foreground animate-spin" />
          <span className="text-sm text-muted-foreground">
            Verificando pagamento automaticamente...
          </span>
        </div>

        <p className="text-center text-xs text-muted-foreground/70 mb-6">
          ID da transação: {transactionId || "..."}
        </p>

        {/* Confirm Payment Button */}
        <Button
          onClick={handlePaymentConfirmed}
          disabled={!transactionId}
          className="w-full h-14 rounded-2xl bg-foreground text-background hover:bg-foreground/90 font-semibold text-base mb-4"
        >
          <CheckCircle2 className="h-5 w-5 mr-2" />
          Já fiz o pagamento
        </Button>

        {/* Verifying Payment Alert */}
        {showVerifying && (
          <div className="rounded-2xl border bg-card p-4 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <LoaderCircle className="h-5 w-5 text-muted-foreground animate-spin" />
            <p className="text-sm text-foreground">
              Verificando pagamento...
            </p>
          </div>
        )}

        {/* Payment Not Confirmed Alert */}
        {showPaymentAlert && (
          <div className="rounded-2xl border bg-card p-4 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground">
              <AlertCircle className="h-4 w-4 text-background" />
            </div>
            <p className="text-sm text-foreground leading-relaxed">
              Pagamento ainda não confirmado. Aguarde ou escaneie o QR Code novamente.
            </p>
          </div>
        )}

        {/* Back to Store */}
        <button
          onClick={() => downsellAccepted ? navigate("/") : setShowDownsell(true)}
          className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors py-3 mb-4"
        >
          Voltar à loja
        </button>

        {/* Downsell Dialog */}
        {firstProduct && (
          <DownsellDialog
            open={showDownsell}
            onOpenChange={setShowDownsell}
            product={firstProduct}
            skipNavigation
            onAccept={handleDownsellAccept}
            onDecline={() => {
              setShowDownsell(false);
              navigate("/");
            }}
          />
        )}
      </main>
    </div>
  );
}
