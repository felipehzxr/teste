import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";

import { CheckoutHeader } from "@/components/checkout/CheckoutHeader";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { CheckoutProductCard, CheckoutMiniHeader } from "@/components/checkout/CheckoutProductCard";
import { CheckoutPersonalData } from "@/components/checkout/CheckoutPersonalData";
import { CheckoutAddress } from "@/components/checkout/CheckoutAddress";
import { CheckoutShipping, type ShippingOption } from "@/components/checkout/CheckoutShipping";
import { CheckoutPayment, type PaymentMethod } from "@/components/checkout/CheckoutPayment";
import { CheckoutOrderSummary } from "@/components/checkout/CheckoutOrderSummary";
import { CheckoutBenefits } from "@/components/checkout/CheckoutBenefits";
import { CheckoutReviews } from "@/components/checkout/CheckoutReviews";
import { CheckoutFooter } from "@/components/checkout/CheckoutFooter";
import { CheckoutFloatingButton } from "@/components/checkout/CheckoutFloatingButton";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

type Step = "dados" | "endereco" | "pagamento";

// Validation schemas
const personalDataSchema = z.object({
  nome: z.string().trim().min(3, "Nome deve ter pelo menos 3 caracteres"),
  cpf: z.string().regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, "CPF inválido"),
  telefone: z.string().regex(/^\(\d{2}\) \d{4,5}-\d{4}$/, "Telefone inválido"),
  email: z.string().trim().email("E-mail inválido"),
});

const addressSchema = z.object({
  cep: z.string().regex(/^\d{5}-\d{3}$/, "CEP inválido"),
  rua: z.string().trim().min(3, "Rua é obrigatória"),
  numero: z.string().trim().min(1, "Número é obrigatório"),
  complemento: z.string().optional(),
  bairro: z.string().trim().min(2, "Bairro é obrigatório"),
  cidade: z.string().trim().min(2, "Cidade é obrigatória"),
  uf: z.string().length(2, "UF inválido"),
});

export default function Checkout() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { items, clearCart } = useCart();

  const [step, setStep] = useState<Step>("dados");

  // Form state
  const [personalData, setPersonalData] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    email: "",
  });

  const [address, setAddress] = useState({
    cep: "",
    rua: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    uf: "",
  });

  const [shipping, setShipping] = useState<ShippingOption>("gratis");
  const [payment, setPayment] = useState<PaymentMethod>("pix");

  // Errors
  const [personalErrors, setPersonalErrors] = useState<Record<string, string>>({});
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  // Get first product for tracking
  const firstProduct = items[0]?.product;

  // Track visitor on checkout page
  useVisitorTracking('checkout', {
    currentStep: step === 'dados' ? 'personal' : step === 'endereco' ? 'address' : 'payment',
    customerName: personalData.nome || undefined,
    customerPhone: personalData.telefone || undefined,
    productName: firstProduct?.name,
    productSlug: firstProduct?.slug,
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      navigate("/");
    }
  }, [items.length, navigate]);

  // Validate current step
  const validateStep = (): boolean => {
    if (step === "dados") {
      const result = personalDataSchema.safeParse(personalData);
      if (!result.success) {
        const errors: Record<string, string> = {};
        result.error.errors.forEach((err) => {
          if (err.path[0]) {
            errors[err.path[0] as string] = err.message;
          }
        });
        setPersonalErrors(errors);
        return false;
      }
      setPersonalErrors({});
      return true;
    }

    if (step === "endereco") {
      const result = addressSchema.safeParse(address);
      if (!result.success) {
        const errors: Record<string, string> = {};
        result.error.errors.forEach((err) => {
          if (err.path[0]) {
            errors[err.path[0] as string] = err.message;
          }
        });
        setAddressErrors(errors);
        return false;
      }
      setAddressErrors({});
      return true;
    }

    return true;
  };

  // Allowed email domains for validation
  const ALLOWED_EMAIL_DOMAINS = [
    // Google / Gmail
    "gmail.com",
    "googlemail.com",
    // Microsoft / Outlook / Hotmail
    "outlook.com",
    "hotmail.com",
    "hotmail.com.br",
    "live.com",
    "live.com.br",
    "msn.com",
    // Yahoo
    "yahoo.com",
    "yahoo.com.br",
    "yahoo.co.uk",
    "yahoo.es",
    "yahoo.fr",
    // Apple / iCloud
    "icloud.com",
    "me.com",
    "mac.com",
    // Proton
    "proton.me",
    "protonmail.com",
    // Zoho
    "zoho.com",
    "zohomail.com",
    // AOL
    "aol.com",
    // GMX
    "gmx.com",
    "gmx.de",
    "gmx.net",
    // Yandex
    "yandex.com",
    "yandex.ru",
    "yandex.com.br",
    // Rambler
    "rambler.ru",
    // Mail.ru Group
    "mail.ru",
    "bk.ru",
    "inbox.ru",
    "list.ru",
    // Outros provedores legítimos
    "uol.com.br",
    "bol.com.br",
    "terra.com.br",
    "fastmail.com",
    "hey.com",
    "tutanota.com",
  ];

  // CPF validation algorithm
  const validateCPFAlgorithm = (cpf: string): boolean => {
    const digits = cpf.replace(/\D/g, "");
    if (digits.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(digits)) return false;
    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(digits[i]) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(digits[9])) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(digits[i]) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(digits[10])) return false;
    
    return true;
  };

  const isValidEmail = (value: string) => {
    const email = value.trim().toLowerCase();
    const basicFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!basicFormat) return false;
    const domain = email.split("@")[1];
    return ALLOWED_EMAIL_DOMAINS.includes(domain);
  };

  const isValidCPF = (value: string) => {
    return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value) && validateCPFAlgorithm(value);
  };

  const isValidPhone = (value: string) => {
    return /^\(\d{2}\) \d{4,5}-\d{4}$/.test(value);
  };

  // Check if form is filled AND valid (for button state)
  const isStepComplete = useMemo(() => {
    if (step === "dados") {
      return (
        personalData.nome.trim().length >= 3 &&
        isValidCPF(personalData.cpf) &&
        isValidPhone(personalData.telefone) &&
        isValidEmail(personalData.email)
      );
    }

    if (step === "endereco") {
      return (
        address.cep.length === 9 &&
        address.rua.length >= 3 &&
        address.numero.length >= 1 &&
        address.bairro.length >= 2 &&
        address.cidade.length >= 2 &&
        address.uf.length === 2
      );
    }

    return true;
  }, [step, personalData, address]);

  const handleNext = () => {
    if (!validateStep()) {
      toast({
        title: "Preencha os campos corretamente",
        variant: "destructive",
        duration: 2500,
      });
      return;
    }

    if (step === "dados") {
      setStep("endereco");
    } else if (step === "endereco") {
      setStep("pagamento");
    } else if (step === "pagamento") {
      // Save all checkout data to sessionStorage and navigate to PIX payment
      sessionStorage.setItem("checkout_shipping", shipping);
      sessionStorage.setItem("checkout_personal", JSON.stringify(personalData));
      sessionStorage.setItem("checkout_address", JSON.stringify(address));
      sessionStorage.setItem("checkout_items", JSON.stringify(items.map(item => ({
        title: item.product.name,
        quantity: item.quantity,
        unitPrice: parseFloat(
          item.product.newPrice
            .replace("R$", "")
            .replace(".", "")
            .replace(",", ".")
            .trim()
        ) * 100 // convert to cents
      }))));
      navigate("/pagamento-pix");
    }
  };

  const getButtonLabel = () => {
    if (step === "dados") return "Continuar para endereço";
    if (step === "endereco") return "Continuar para pagamento";
    return "Pagar com segurança";
  };

  const getHelperText = () => {
    if (!isStepComplete) return "Preencha todos os campos para continuar";
    return "Ambiente 100% seguro";
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-32">
      <CheckoutHeader />

      <main className="mx-auto max-w-screen-md px-4">
        <CheckoutStepper currentStep={step} />

        {/* Step: Dados */}
        {step === "dados" && (
          <div className="space-y-4">
            <CheckoutProductCard />
            <CheckoutPersonalData
              data={personalData}
              onChange={setPersonalData}
              errors={personalErrors}
            />
          </div>
        )}

        {/* Step: Endereço */}
        {step === "endereco" && (
          <div className="space-y-4">
            <CheckoutMiniHeader />
            <CheckoutPersonalData
              data={personalData}
              onChange={setPersonalData}
              errors={personalErrors}
            />
            <CheckoutAddress
              data={address}
              onChange={setAddress}
              errors={addressErrors}
            />
            <CheckoutShipping selected={shipping} onSelect={setShipping} />
          </div>
        )}

        {/* Step: Pagamento */}
        {step === "pagamento" && (
          <div className="space-y-4">
            <CheckoutMiniHeader />
            <CheckoutShipping selected={shipping} onSelect={setShipping} />
            <CheckoutOrderSummary shipping={shipping} />
            <CheckoutPayment selected={payment} onSelect={setPayment} />
            <CheckoutBenefits />
            <CheckoutReviews />
          </div>
        )}

        <CheckoutFooter />
      </main>

      <CheckoutFloatingButton
        disabled={!isStepComplete}
        onClick={handleNext}
        label={getButtonLabel()}
        helperText={getHelperText()}
      />
    </div>
  );
}
