import { User, Hash, Phone, Mail, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PersonalData {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
}

interface CheckoutPersonalDataProps {
  data: PersonalData;
  onChange: (data: PersonalData) => void;
  errors?: Partial<Record<keyof PersonalData, string>>;
}

function formatCPF(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})/, "$1-$2");
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digits
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

// CPF validation algorithm
function validateCPFAlgorithm(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, "");
  
  if (digits.length !== 11) return false;
  
  // Check for known invalid CPFs (all same digits)
  if (/^(\d)\1{10}$/.test(digits)) return false;
  
  // Validate first check digit
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(digits[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(digits[9])) return false;
  
  // Validate second check digit
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(digits[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(digits[10])) return false;
  
  return true;
}

// Validation helpers
function isValidName(value: string) {
  return value.trim().length >= 3;
}

function isValidCPFFormat(value: string) {
  return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value);
}

function isValidCPF(value: string) {
  return isValidCPFFormat(value) && validateCPFAlgorithm(value);
}

function isCPFComplete(value: string) {
  return isValidCPFFormat(value);
}

function isValidPhone(value: string) {
  return /^\(\d{2}\) \d{4,5}-\d{4}$/.test(value);
}

// Allowed email domains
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

function isEmailComplete(value: string) {
  const email = value.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidEmail(value: string) {
  const email = value.trim().toLowerCase();
  if (!isEmailComplete(email)) return false;
  
  const domain = email.split("@")[1];
  return ALLOWED_EMAIL_DOMAINS.includes(domain);
}

export function CheckoutPersonalData({
  data,
  onChange,
  errors,
}: CheckoutPersonalDataProps) {
  const handleChange = (field: keyof PersonalData, value: string) => {
    let formatted = value;
    if (field === "cpf") formatted = formatCPF(value);
    if (field === "telefone") formatted = formatPhone(value);
    onChange({ ...data, [field]: formatted });
  };

  const validFields = {
    nome: isValidName(data.nome),
    cpf: isValidCPF(data.cpf),
    telefone: isValidPhone(data.telefone),
    email: isValidEmail(data.email),
  };

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <User className="h-5 w-5 text-brand" />
        <h2 className="text-base font-bold text-foreground">Seus dados</h2>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
            <User className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="text"
            placeholder="Nome completo"
            value={data.nome}
            onChange={(e) => handleChange("nome", e.target.value)}
            className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
              errors?.nome ? "ring-1 ring-destructive" : validFields.nome ? "ring-1 ring-green-500" : ""
            }`}
          />
          {validFields.nome && !errors?.nome && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                <Check className="h-4 w-4 text-white" />
              </div>
            </div>
          )}
          {errors?.nome && (
            <p className="mt-1 text-xs text-destructive">{errors.nome}</p>
          )}
        </div>

        <div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Hash className="h-4 w-4 text-muted-foreground" />
            </div>
            <Input
              type="text"
              placeholder="CPF"
              value={data.cpf}
              onChange={(e) => handleChange("cpf", e.target.value)}
              className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
                errors?.cpf ? "ring-1 ring-destructive" : 
                isCPFComplete(data.cpf) ? (validFields.cpf ? "ring-1 ring-green-500" : "ring-1 ring-destructive") : ""
              }`}
            />
            {isCPFComplete(data.cpf) && !errors?.cpf && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                {validFields.cpf ? (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive">
                    <X className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            )}
          </div>
          {errors?.cpf && (
            <p className="mt-1 text-xs text-destructive">{errors.cpf}</p>
          )}
          {isCPFComplete(data.cpf) && !validFields.cpf && !errors?.cpf && (
            <p className="mt-1 text-xs text-destructive">CPF inválido</p>
          )}
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
            <Phone className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            type="tel"
            placeholder="Telefone"
            value={data.telefone}
            onChange={(e) => handleChange("telefone", e.target.value)}
            className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
              errors?.telefone ? "ring-1 ring-destructive" : validFields.telefone ? "ring-1 ring-green-500" : ""
            }`}
          />
          {validFields.telefone && !errors?.telefone && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                <Check className="h-4 w-4 text-white" />
              </div>
            </div>
          )}
          {errors?.telefone && (
            <p className="mt-1 text-xs text-destructive">{errors.telefone}</p>
          )}
        </div>

        <div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Mail className="h-4 w-4 text-muted-foreground" />
            </div>
            <Input
              type="email"
              placeholder="E-mail"
              value={data.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className={`h-14 rounded-xl bg-muted/50 border-0 pl-11 pr-12 text-sm placeholder:text-muted-foreground ${
                errors?.email ? "ring-1 ring-destructive" : 
                isEmailComplete(data.email) ? (validFields.email ? "ring-1 ring-green-500" : "ring-1 ring-destructive") : ""
              }`}
            />
            {isEmailComplete(data.email) && !errors?.email && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                {validFields.email ? (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive">
                    <X className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            )}
          </div>
          {errors?.email && (
            <p className="mt-1 text-xs text-destructive">{errors.email}</p>
          )}
          {isEmailComplete(data.email) && !validFields.email && !errors?.email && (
            <p className="mt-1 text-xs text-destructive">Use um provedor válido (Gmail, Outlook, etc.)</p>
          )}
        </div>
      </div>
    </div>
  );
}
