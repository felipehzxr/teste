import { useState, useEffect, useRef } from "react";
import { MapPin, Home, Building2, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";

interface AddressData {
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}

interface CheckoutAddressProps {
  data: AddressData;
  onChange: (data: AddressData) => void;
  errors?: Partial<Record<keyof AddressData, string>>;
}

interface ViaCEPResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

function formatCEP(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.replace(/(\d{5})(\d)/, "$1-$2");
}

// Validation helpers
const isValidCEP = (value: string) => /^\d{5}-\d{3}$/.test(value);
const isValidRua = (value: string) => value.trim().length >= 3;
const isValidNumero = (value: string) => value.trim().length >= 1;
const isValidBairro = (value: string) => value.trim().length >= 2;
const isValidCidade = (value: string) => value.trim().length >= 2;
const isValidUF = (value: string) => value.length === 2;

export function CheckoutAddress({
  data,
  onChange,
  errors,
}: CheckoutAddressProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [cepVerified, setCepVerified] = useState(false);
  const lastFetchedCep = useRef<string>("");
  const numeroInputRef = useRef<HTMLInputElement>(null);

  // Auto-fetch address when CEP is complete
  useEffect(() => {
    const cleanCep = data.cep.replace(/\D/g, "");
    
    if (cleanCep.length === 8 && cleanCep !== lastFetchedCep.current) {
      lastFetchedCep.current = cleanCep;
      fetchAddress(cleanCep);
    }
  }, [data.cep]);

  const fetchAddress = async (cep: string) => {
    setIsLoading(true);
    setCepError(null);
    setCepVerified(false);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const result: ViaCEPResponse = await response.json();

      if (result.erro) {
        setCepError("CEP não encontrado");
        return;
      }

      setCepVerified(true);
      onChange({
        ...data,
        rua: result.logradouro || data.rua,
        bairro: result.bairro || data.bairro,
        cidade: result.localidade || data.cidade,
        uf: result.uf || data.uf,
        complemento: result.complemento || data.complemento,
      });

      // Focus on número field after auto-fill
      setTimeout(() => {
        numeroInputRef.current?.focus();
      }, 100);
    } catch (error) {
      setCepError("Erro ao buscar CEP");
      console.error("ViaCEP error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof AddressData, value: string) => {
    let formatted = value;
    if (field === "cep") {
      formatted = formatCEP(value);
      // Reset verification if CEP changes
      if (formatted !== data.cep) {
        setCepVerified(false);
        setCepError(null);
      }
    }
    if (field === "numero") {
      formatted = value.replace(/\D/g, ""); // Only digits allowed
    }
    if (field === "uf") formatted = value.toUpperCase().slice(0, 2);
    onChange({ ...data, [field]: formatted });
  };

  // Status icon component
  const StatusIcon = ({ isValid, showIcon }: { isValid: boolean; showIcon: boolean }) => {
    if (!showIcon) return null;
    return isValid ? (
      <CheckCircle2 className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-destructive" />
    );
  };

  // Get ring class based on validation state
  const getRingClass = (isComplete: boolean, isValid: boolean, hasError: boolean) => {
    if (hasError) return "ring-1 ring-destructive";
    if (isComplete) return isValid ? "ring-1 ring-green-500" : "ring-1 ring-destructive";
    return "";
  };

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="h-5 w-5 text-brand" />
        <h2 className="text-base font-bold text-foreground">Endereço de entrega</h2>
      </div>

      <div className="space-y-4">
        {/* CEP */}
        <div>
          <div className="relative">
            <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 flex items-center pl-4">
              {isLoading ? (
                <Loader2 className="h-4 w-4 text-brand animate-spin" />
              ) : (
                <MapPin className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            <Input
              type="text"
              placeholder="CEP"
              value={data.cep}
              onChange={(e) => handleChange("cep", e.target.value)}
              className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
                (errors?.cep || cepError) ? "ring-1 ring-destructive" : cepVerified ? "ring-1 ring-green-500" : ""
              }`}
            />
            <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-0 flex items-center pr-4">
              <StatusIcon isValid={cepVerified && !cepError} showIcon={isValidCEP(data.cep) && !isLoading} />
            </div>
          </div>
          {(errors?.cep || cepError) && (
            <p className="mt-1 text-xs text-destructive">{cepError || errors?.cep}</p>
          )}
          {isLoading && (
            <p className="mt-1 text-xs text-brand">Buscando endereço...</p>
          )}
        </div>

        {/* Rua */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
            <Home className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="text"
            placeholder="Rua / Avenida"
            value={data.rua}
            onChange={(e) => handleChange("rua", e.target.value)}
            className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
              getRingClass(isValidRua(data.rua), isValidRua(data.rua), !!errors?.rua)
            }`}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
            <StatusIcon isValid={isValidRua(data.rua)} showIcon={isValidRua(data.rua)} />
          </div>
          {errors?.rua && (
            <p className="mt-1 text-xs text-destructive">{errors.rua}</p>
          )}
        </div>

        {/* Número e Complemento */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Input
              ref={numeroInputRef}
              type="text"
              placeholder="Número"
              value={data.numero}
              onChange={(e) => handleChange("numero", e.target.value)}
              className={`h-14 rounded-xl bg-muted/50 border-0 pr-12 text-sm placeholder:text-muted-foreground ${
                getRingClass(isValidNumero(data.numero), isValidNumero(data.numero), !!errors?.numero)
              }`}
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
              <StatusIcon isValid={isValidNumero(data.numero)} showIcon={isValidNumero(data.numero)} />
            </div>
            {errors?.numero && (
              <p className="mt-1 text-xs text-destructive">{errors.numero}</p>
            )}
          </div>
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Complemento (op)"
              value={data.complemento}
              onChange={(e) => handleChange("complemento", e.target.value)}
              className="h-14 rounded-xl bg-muted/50 border-0 text-sm placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Bairro */}
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="text"
            placeholder="Bairro"
            value={data.bairro}
            onChange={(e) => handleChange("bairro", e.target.value)}
            className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
              getRingClass(isValidBairro(data.bairro), isValidBairro(data.bairro), !!errors?.bairro)
            }`}
          />
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
            <StatusIcon isValid={isValidBairro(data.bairro)} showIcon={isValidBairro(data.bairro)} />
          </div>
          {errors?.bairro && (
            <p className="mt-1 text-xs text-destructive">{errors.bairro}</p>
          )}
        </div>

        {/* Cidade e UF */}
        <div className="flex gap-3">
          <div className="relative flex-[2]">
            <Input
              type="text"
              placeholder="Cidade"
              value={data.cidade}
              onChange={(e) => handleChange("cidade", e.target.value)}
              className={`h-14 rounded-xl bg-muted/50 border-0 pr-12 text-sm placeholder:text-muted-foreground ${
                getRingClass(isValidCidade(data.cidade), isValidCidade(data.cidade), !!errors?.cidade)
              }`}
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
              <StatusIcon isValid={isValidCidade(data.cidade)} showIcon={isValidCidade(data.cidade)} />
            </div>
            {errors?.cidade && (
              <p className="mt-1 text-xs text-destructive">{errors.cidade}</p>
            )}
          </div>
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="UF"
              value={data.uf}
              onChange={(e) => handleChange("uf", e.target.value)}
              className={`h-14 rounded-xl bg-muted/50 border-0 pr-10 text-sm text-center placeholder:text-muted-foreground ${
                getRingClass(isValidUF(data.uf), isValidUF(data.uf), !!errors?.uf)
              }`}
            />
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
              <StatusIcon isValid={isValidUF(data.uf)} showIcon={isValidUF(data.uf)} />
            </div>
            {errors?.uf && (
              <p className="mt-1 text-xs text-destructive">{errors.uf}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
