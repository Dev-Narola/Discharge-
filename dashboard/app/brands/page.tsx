import Link from "next/link";
import { Suspense } from "react";
import { LETTER, READY_STATES, sql, TZ } from "@/lib/db";
import { Card, LargeTitle, NotConnected, Skeleton } from "../ui";

export default function BrandsPage({ searchParams }: PageProps<"/brands">) {
  return (
    <>
      <LargeTitle title="Brands" />
      <Suspense fallback={<Skeleton />}>
        <BrandView searchParams={searchParams} />
      </Suspense>
    </>
  );
}

type Guide = {
  status: string;
  persona: { name: string; type: string };
  mix: Record<string, number>;
};
type Brand = { id: string; name: string; platform: string; guide: Guide; guide_version: number };

async function BrandView({ searchParams }: Pick<PageProps<"/brands">, "searchParams">) {
  const { id } = await searchParams;
  if (!sql) return <NotConnected />;

  const brands = await sql<Brand[]>`select id, name, platform, guide, guide_version from brands order by id`;
  if (!brands.length) {
    return (
      <Card title="No brands yet">
        <p className="text-[15px] text-white/80">
          Seed them from <code>brands/*.toml</code> with{" "}
          <code className="text-lime">uv run python -m discharge.brands</code>.
        </p>
      </Card>
    );
  }
  const brand = brands.find((b) => b.id === id) ?? brands[0];

  // content_items.pillar holds a key of the brand book's [mix] table.
  const [actual, days] = await Promise.all([
    sql<{ pillar: string; n: number }[]>`
      select pillar, count(*)::int as n from content_items
      where brand_id = ${brand.id} and state in ('published', 'measured')
        and slot_at > now() - interval '30 days'
      group by pillar`,
    sql<{ label: string; ready: number; drafted: number; total: number }[]>`
      select to_char(d, 'Dy') as label,
        count(c.id) filter (where c.state in ${sql(READY_STATES)})::int as ready,
        count(c.id) filter (where c.state not in ('planned', 'briefed'))::int as drafted,
        count(c.id)::int as total
      from generate_series((now() at time zone ${TZ})::date, (now() at time zone ${TZ})::date + 6, interval '1 day') d
      left join content_items c on c.brand_id = ${brand.id} and c.state <> 'rejected'
        and (c.slot_at at time zone ${TZ})::date = d::date
      group by d order by d`,
  ]);
  const published = actual.reduce((sum, r) => sum + r.n, 0);

  return (
    <div className="space-y-4">
      <nav aria-label="Brand" className="flex rounded-[9px] bg-white/[0.08] p-0.5 md:max-w-md">
        {brands.map((b) => (
          <Link
            key={b.id}
            href={`/brands?id=${b.id}`}
            aria-current={b.id === brand.id ? "page" : undefined}
            className={`min-h-9 flex-1 rounded-[7px] px-2 py-2 text-center text-[13px] font-medium ${
              b.id === brand.id ? "bg-white/20 shadow-sm" : "text-smoke hover:text-white"
            }`}
          >
            {LETTER[b.id]} · {b.guide.persona.name.split(" ")[0]}
          </Link>
        ))}
      </nav>

      <Card className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-white/30 to-white/10 text-[28px] font-semibold"
        >
          {brand.guide.persona.name[0]}
        </span>
        <div className="min-w-0">
          <h2 className="text-[22px] font-bold tracking-tight">{brand.guide.persona.name}</h2>
          <p className="text-[13px] text-smoke capitalize">
            {brand.name} · {brand.platform}
          </p>
          <p className="mt-2 flex flex-wrap gap-1.5 text-[12px] font-medium">
            <span
              className={`rounded-full px-2.5 py-0.5 capitalize ${
                brand.guide.status === "approved" ? "bg-lime text-midnight" : "bg-white/10 text-white/80"
              }`}
            >
              {brand.guide.status}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white/80">Guide v{brand.guide_version}</span>
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card title="Followers">
          <p className="text-[34px] leading-none font-bold">—</p>
        </Card>
        <Card title="Revenue · 30 days">
          <p className="text-[34px] leading-none font-bold">—</p>
        </Card>
      </div>

      <Card title="Mix · plan vs last 30 days">
        <ul className="mt-3 space-y-3">
          {Object.entries(brand.guide.mix).map(([pillar, plan]) => {
            const share = published ? (100 * (actual.find((a) => a.pillar === pillar)?.n ?? 0)) / published : 0;
            return (
              <li key={pillar}>
                <div className="mb-1 flex justify-between text-[13px]">
                  <span className="capitalize">{pillar.replaceAll("_", " ")}</span>
                  <span className="text-smoke tabular-nums">
                    {published ? `${Math.round(share)}% of ` : ""}
                    {plan}% plan
                  </span>
                </div>
                <div className="relative h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-lime" style={{ width: `${share}%` }} />
                  <div aria-hidden className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-white" style={{ left: `${plan}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        {!published && <p className="mt-4 text-[13px] text-smoke">Actual mix appears once posts are published.</p>}
      </Card>

      <Card title="Next 7 days">
        <ol className="mt-2 grid grid-cols-7 gap-2 text-center">
          {days.map((d, i) => (
            <li key={i}>
              <p className="mb-1.5 text-[12px] text-smoke">{d.label}</p>
              <div
                className={`flex h-10 items-center justify-center rounded-control text-[12px] font-semibold tabular-nums ${
                  !d.total
                    ? "bg-white/[0.04] text-smoke"
                    : d.ready === d.total
                      ? "bg-lime text-midnight"
                      : d.drafted
                        ? "bg-white/15"
                        : "border border-dashed border-white/30"
                }`}
              >
                {d.total ? `${d.ready}/${d.total}` : "—"}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] text-smoke">Approved of planned posts per day. Lime when all are approved.</p>
      </Card>
    </div>
  );
}
