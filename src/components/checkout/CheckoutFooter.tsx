import { Link } from "react-router-dom";
import { ShieldCheck, Lock } from "lucide-react";

const institutionalLinks = [
  { label: "Política de Privacidade", href: "/politica/politica-de-privacidade" },
  { label: "Termos de Uso", href: "/politica/termos-de-uso" },
  { label: "Política de Envio", href: "/politica/politica-de-envio" },
  { label: "Política de Reembolso", href: "/politica/politica-de-reembolso" },
  { label: "Trocas e Devoluções", href: "/politica/trocas-e-devolucoes" },
];

export function CheckoutFooter() {
  return (
    <footer className="mt-8 border-t bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-screen-md space-y-8">
        {/* Institucional */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-3">Institucional</h3>
          <ul className="space-y-2">
            {institutionalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  to={link.href}
                  className="text-sm text-brand hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Atendimento */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-3">Atendimento</h3>
          <p className="text-sm text-brand">Fale Conosco</p>
          <p className="mt-2 text-sm text-foreground">
            E-mail:{" "}
            <span className="text-muted-foreground">contato@botipromo.com.br</span>
          </p>
          <p className="mt-1 text-sm text-foreground">
            Horário:{" "}
            <span className="text-muted-foreground">Seg a Sex: 8h às 18h</span>
          </p>
        </div>

        {/* Segurança */}
        <div>
          <h3 className="text-base font-bold text-foreground mb-3">Segurança</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <span>Site 100% Seguro</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4 text-brand" />
              <span>Conexão Criptografada (SSL)</span>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-brand/5 border border-brand/20 p-4">
            <p className="text-sm font-semibold text-brand">Ambiente Protegido</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Seus dados são protegidos com criptografia de ponta a ponta.
            </p>
          </div>
        </div>

        {/* Dados da empresa */}
        <div className="border-t pt-6 text-center">
          <p className="text-sm font-semibold text-foreground">
            BotiPromo Comércio de Cosméticos LTDA
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            CNPJ: 00.000.000/0001-00
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Rua das Flores, 123 - Centro - São Paulo/SP - CEP 01000-000
          </p>
        </div>
      </div>
    </footer>
  );
}
