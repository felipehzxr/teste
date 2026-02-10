import { useParams, Navigate } from "react-router-dom";
import { PromoTopBanner } from "@/components/promo/PromoTopBanner";
import { PromoNav } from "@/components/promo/PromoNav";
import { PromoFooter } from "@/components/promo/PromoFooter";
import { getPolicyBySlug } from "@/data/policies";

export default function PolicyPage() {
  const { slug } = useParams<{ slug: string }>();
  const policy = slug ? getPolicyBySlug(slug) : undefined;

  if (!policy) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PromoTopBanner />
      <PromoNav />
      
      <main className="flex-1">
        <div className="mx-auto w-full max-w-screen-md px-4 py-8">
          {/* Title */}
          <h1 className="text-2xl font-bold text-foreground mb-8">
            {policy.title}
          </h1>

          {/* Sections */}
          <div className="space-y-8">
            {policy.sections.map((section, index) => (
              <section key={index}>
                <h2 className="text-lg font-semibold text-foreground mb-3">
                  {section.title}
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          {/* Last Update */}
          <p className="mt-10 text-sm text-muted-foreground">
            Última atualização: {policy.lastUpdate}
          </p>
        </div>
      </main>

      <PromoFooter />
    </div>
  );
}
