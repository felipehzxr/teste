type PromoHeroProps = {
  title: string;
  subtitle: string;
  countLabel: string;
};

export function PromoHero({ title, subtitle, countLabel }: PromoHeroProps) {
  return (
    <header className="mx-auto w-full max-w-screen-2xl px-4 pb-2 pt-3">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-balance text-xl font-extrabold tracking-tight text-brand sm:text-2xl">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-pretty text-sm text-muted-foreground sm:text-base">{subtitle}</p>
        <div className="mt-2 text-[11px] font-extrabold tracking-widest text-brand">{countLabel}</div>
      </div>
    </header>
  );
}
