import type { ReactNode } from "react";

export function Card({
  title,
  className = "",
  children,
}: {
  title?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded-card bg-graphite p-5 ring-1 ring-white/[0.06] ${className}`}>
      {title && <h2 className="mb-2 text-[13px] font-semibold text-smoke">{title}</h2>}
      {children}
    </section>
  );
}

export function LargeTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-6">
      {subtitle && <p className="text-[13px] font-semibold text-smoke uppercase">{subtitle}</p>}
      <h1 className="text-[34px] leading-tight font-bold tracking-tight">{title}</h1>
    </header>
  );
}

export function NotConnected() {
  return (
    <Card title="Database not connected">
      <p className="text-[15px] text-white/80">
        Set <code className="text-lime">DATABASE_URL</code> in <code>dashboard/.env.local</code>, then
        restart the dev server.
      </p>
    </Card>
  );
}

export function Skeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-busy="true" aria-label="Loading">
      <div className="col-span-2 h-56 rounded-card bg-graphite motion-safe:animate-pulse md:row-span-2 md:h-auto" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-36 rounded-card bg-graphite motion-safe:animate-pulse" />
      ))}
    </div>
  );
}
