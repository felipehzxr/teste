import { ChevronRight } from "lucide-react";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type PromoBreadcrumbProps = {
  items: BreadcrumbItem[];
  variant?: "simple" | "highlighted";
};

export function PromoBreadcrumb({ items, variant = "simple" }: PromoBreadcrumbProps) {
  if (variant === "highlighted") {
    return (
      <div className="w-full bg-[#F2F2F2]">
        <nav
          className="mx-auto flex w-full max-w-screen-2xl items-center gap-2 px-4 py-3"
          aria-label="Breadcrumb"
        >
          <ol className="flex flex-wrap items-center gap-1">
            {items.map((item, index) => {
              const isLast = index === items.length - 1;

              return (
                <li key={index} className="flex items-center gap-1">
                  {index > 0 && (
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-muted-foreground/60"
                      aria-hidden="true"
                    />
                  )}
                  {isLast ? (
                    <span
                      className="text-sm font-semibold text-brand"
                      aria-current="page"
                    >
                      {item.label}
                    </span>
                  ) : item.href ? (
                    <a
                      href={item.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    );
  }

  // Simple variant (original style for Index page)
  return (
    <div className="mx-auto w-full max-w-screen-2xl px-4">
      <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
        {items.map((item, index) => (
          <span key={index} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted-foreground/70">
                &gt;
              </span>
            )}
            <span className="font-medium tracking-wide">{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
