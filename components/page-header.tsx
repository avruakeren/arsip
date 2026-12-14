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
    <header className={`flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pb-10 pt-12 sm:pt-16 ${className}`}>
      <div className="max-w-2xl">
        <h1 className="text-balance-tight text-[clamp(2rem,4.6vw,3.2rem)] font-semibold leading-[1.02]">
          {title}
        </h1>
        {intro ? (
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
            {intro}
          </p>
        ) : null}
      </div>
      {meta ? <div className="shrink-0">{meta}</div> : null}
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
      className={`flex items-baseline justify-between gap-6 border-t border-line pt-4 ${className}`}
    >
      <h2
        id={id}
        className="text-lg font-semibold leading-none tracking-[-0.02em] sm:text-xl"
      >
        {children}
      </h2>
      {meta ? (
        <p className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.06em] text-muted sm:block">
          {meta}
        </p>
      ) : null}
    </div>
  );
}
