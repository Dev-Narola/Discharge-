import { Suspense } from "react";
import { connection } from "next/server";
import { clock, LETTER, READY_STATES, sql, TZ } from "@/lib/db";
import { Card, LargeTitle, NotConnected, Skeleton } from "./ui";

export default function Home() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Today />
    </Suspense>
  );
}

type QueueItem = { id: number; brand_id: string; format: string | null; slot_at: Date | null; title: string | null };

async function Today() {
  await connection();
  const today = new Date().toLocaleDateString("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });
  if (!sql) {
    return (
      <>
        <LargeTitle title="Today" subtitle={today} />
        <NotConnected />
      </>
    );
  }

  // Titles come from content_items.brief.title, written by the Content Strategist (agent 07).
  const [queue, byBrand, [next], needs, [system]] = await Promise.all([
    sql<QueueItem[]>`
      select id, brand_id, format, slot_at, brief->>'title' as title
      from content_items where state = 'awaiting_approval' order by slot_at nulls last`,
    sql<{ id: string; ready: number; total: number }[]>`
      select b.id,
        count(c.id) filter (where c.state in ${sql(READY_STATES)})::int as ready,
        count(c.id)::int as total
      from brands b
      left join content_items c on c.brand_id = b.id and c.state <> 'rejected'
        and (c.slot_at at time zone ${TZ})::date = (now() at time zone ${TZ})::date
      group by b.id order by b.id`,
    sql<QueueItem[]>`
      select id, brand_id, format, slot_at, brief->>'title' as title from content_items
      where state in ('approved', 'scheduled') and slot_at > now() order by slot_at limit 1`,
    sql<{ question: string | null }[]>`
      select output->>'question' as question from tasks where status = 'needs_input' order by created_at`,
    sql<{ failed: number; queued: number; spend: number }[]>`
      select count(*) filter (where status = 'failed')::int as failed,
        count(*) filter (where status = 'queued')::int as queued,
        (select coalesce(sum(amount_usd), 0)::float8 from costs
         where day = (now() at time zone ${TZ})::date) as spend
      from tasks`,
  ]);

  return (
    <>
      <LargeTitle title="Today" subtitle={today} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Hero count={queue.length} />

        <Card title="Today by brand">
          {byBrand.length ? (
            <ul className="space-y-1.5 text-[15px]">
              {byBrand.map((b) => (
                <li key={b.id} className="flex justify-between">
                  <span>{LETTER[b.id] ?? b.id}</span>
                  <span className="font-semibold tabular-nums">
                    {b.ready}/{b.total}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] text-smoke">No brands yet</p>
          )}
        </Card>

        <Card title="Next post">
          {next ? (
            <>
              <p className="text-[34px] leading-none font-bold tabular-nums">{clock(next.slot_at!)}</p>
              <p className="mt-2 text-[13px] text-smoke">
                {LETTER[next.brand_id]} · {next.format}
              </p>
              <p className="text-[15px] leading-snug">{next.title ?? "Untitled"}</p>
            </>
          ) : (
            <p className="text-[15px] text-smoke">Nothing scheduled</p>
          )}
        </Card>

        <Card title="Needs you">
          <p className={`text-[34px] leading-none font-bold tabular-nums ${needs.length ? "text-lime" : ""}`}>
            {needs.length}
          </p>
          <p className="mt-2 line-clamp-2 text-[15px] leading-snug text-white/80">
            {needs[0]?.question ?? "No open questions"}
          </p>
        </Card>

        <Card title="System">
          <p className={`flex items-center gap-2 text-[15px] font-semibold ${system.failed ? "text-signal" : "text-lime"}`}>
            <span aria-hidden className="size-2 rounded-full bg-current" />
            {system.failed ? `${system.failed} failed ${system.failed === 1 ? "task" : "tasks"}` : "All jobs OK"}
          </p>
          <p className="mt-2 text-[13px] text-smoke tabular-nums">
            {system.queued} queued · ${system.spend.toFixed(2)} spent today
          </p>
        </Card>
      </div>

      {queue.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 px-4 text-[13px] font-semibold text-smoke uppercase">Queue · {queue.length}</h2>
          <ul className="divide-y divide-white/10 overflow-hidden rounded-card bg-graphite ring-1 ring-white/[0.06]">
            {queue.map((item) => (
              <li key={item.id} className="flex items-center gap-4 px-4 py-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-control bg-white/[0.06] text-[11px] font-medium text-smoke capitalize">
                  {item.format ?? "—"}
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] text-smoke tabular-nums">
                    {LETTER[item.brand_id]} · {item.slot_at ? clock(item.slot_at) : "No slot"}
                  </p>
                  <p className="truncate text-[17px]">{item.title ?? "Untitled"}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** The one thing to do now: approve the queue, or celebrate an empty one. */
function Hero({ count }: { count: number }) {
  return (
    <section className="col-span-2 flex min-h-56 flex-col justify-between rounded-card bg-lime p-6 text-midnight shadow-[0_8px_30px_rgb(198_255_0_/_0.15)] md:row-span-2">
      <h2 className="text-[13px] font-semibold uppercase">{count ? "Queue ready" : "All clear"}</h2>
      {count ? (
        <p className="text-[64px] leading-none font-bold tracking-tight tabular-nums md:text-[96px]">
          {count}
          <span className="block text-[28px] font-semibold tracking-normal">to approve</span>
        </p>
      ) : (
        <div>
          <svg viewBox="0 0 24 24" className="size-14" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="mt-2 text-[28px] leading-tight font-semibold">Nothing waiting for you</p>
        </div>
      )}
    </section>
  );
}
