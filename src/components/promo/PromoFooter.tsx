import { Mail, Clock, Shield, Lock } from "lucide-react";
import { Link } from "react-router-dom";

export function PromoFooter() {
  return (
    <footer className="border-t bg-background" aria-label="Rodapé">
      <div className="mx-auto w-full max-w-screen-2xl px-4 py-8 space-y-8">
        {/* Institucional */}
        <section>
          <h3 className="text-base font-bold text-foreground mb-4">Institucional</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              <Link to="/politica/politica-de-privacidade" className="hover:text-foreground transition-colors">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link to="/politica/termos-de-uso" className="hover:text-foreground transition-colors">
                Termos de Uso
              </Link>
            </li>
            <li>
              <Link to="/politica/politica-de-envio" className="hover:text-foreground transition-colors">
                Política de Envio
              </Link>
            </li>
            <li>
              <Link to="/politica/politica-de-reembolso" className="hover:text-foreground transition-colors">
                Política de Reembolso
              </Link>
            </li>
            <li>
              <Link to="/politica/trocas-e-devolucoes" className="hover:text-foreground transition-colors">
                Trocas e Devoluções
              </Link>
            </li>
          </ul>
        </section>

        {/* Atendimento */}
        <section>
          <h3 className="text-base font-bold text-foreground mb-4">Atendimento</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>contato@boticario.com.br</span>
            </div>
            <div className="flex items-center gap-2 text-brand font-semibold">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Respondemos em menos de 10 min!</span>
            </div>
            <div className="text-muted-foreground">
              <p>Horário:</p>
              <p>Seg a Sex: 8h às 18h</p>
            </div>
          </div>
        </section>

        {/* Segurança */}
        <section>
          <h3 className="text-base font-bold text-foreground mb-4">Segurança</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Site 100% Seguro</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Conexão Criptografada (SSL)</span>
            </div>
          </div>

          {/* Ambiente Protegido Box */}
          <div className="mt-4 rounded-lg border border-brand/30 bg-brand/5 p-4">
            <div className="flex items-center gap-2 text-brand font-semibold text-sm">
              <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ambiente Protegido</span>
            </div>
            <p className="mt-1 text-sm text-brand/80">
              Seus dados são protegidos com criptografia de ponta a ponta.
            </p>
          </div>
        </section>
      </div>

      <div className="border-t bg-muted/30">
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-4 text-center">
          <p className="text-sm text-muted-foreground">©2025 O Boticário. Todos os direitos reservados.</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Botícário Franchising S.A. • CNPJ 76.801.166/0001-56 • Opção de pagamento: PIX.
          </p>
        </div>
      </div>
    </footer>
  );
}
