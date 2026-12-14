import type { ReactNode } from "react";

export function PageHeader({
  title,
  intro,
  meta,
  className = "",
}: {
  title: ReactNode;
  intro?: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <header className={`pb-10 pt-12 sm:pt-16 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="max-w-3xl">
          <h1 className="font-display text-[clamp(2.5rem,6.4vw,4.5rem)] leading-[0.88] tracking-[-0.035em] text-balance-tight">
            {title}
          </h1>
          {intro ? (
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted">
              {intro}
            </p>
          ) : null}
        </div>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
    </header>
  );
}

export function SectionTitle({
  id,
  children,
  meta,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-6 border-t-2 border-ink pt-3 ${className}`}
    >
      <h2
        id={id}
        className="font-display text-2xl leading-none tracking-[-0.02em] sm:text-[1.75rem]"
      >
        {children}
      </h2>
      {meta ? (
        <p className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-muted sm:block">
          {meta}
        </p>
      ) : null}
    </div>
  );
}
