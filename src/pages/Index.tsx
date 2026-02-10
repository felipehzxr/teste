import { PromoBreadcrumb } from "@/components/promo/PromoBreadcrumb";
import { PromoFooter } from "@/components/promo/PromoFooter";
import { PromoHero } from "@/components/promo/PromoHero";
import { PromoNav } from "@/components/promo/PromoNav";
import { PromoProductGrid } from "@/components/promo/PromoProductGrid";
import { PromoTopBanner } from "@/components/promo/PromoTopBanner";
import { promoProducts } from "@/data/promoProducts";
import { useVisitorTracking } from "@/hooks/useVisitorTracking";

const Index = () => {
  // Track visitor on index page
  useVisitorTracking('index');

  return (
    <div className="min-h-screen bg-background">
      <PromoTopBanner />
      <PromoNav />
      <main>
        <PromoBreadcrumb items={[{ label: "Home" }, { label: "PROMOÇÃO" }]} />
        <PromoHero
          title="🎉 PARABÉNS! ESCOLHA SEU PRÊMIO"
          subtitle="Você ganhou um super desconto em toda a loja! Escolha o seu favorito."
          countLabel="8 PRODUTOS"
        />
        <PromoProductGrid products={promoProducts} />
      </main>
      <PromoFooter />
    </div>
  );
};

export default Index;

