import postgres from "postgres";

// shortcut: there is no login yet, so the dashboard refuses to run on a host; add Supabase Auth (P3-02) before deploying.
if (process.env.VERCEL || process.env.RENDER) {
  throw new Error("The Discharge dashboard has no login yet. Add Supabase Auth (P3-02) before deploying.");
}

/** Server-side Postgres client; null until DATABASE_URL is set in dashboard/.env.local. */
export const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, { max: 3 }) : null;

export const TZ = "Asia/Kolkata";

export const LETTER: Record<string, string> = { india_beauty: "A", intl_tech: "B", x_bip: "C" };

export const READY_STATES = ["approved", "scheduled", "publishing", "published", "measured"];

export function clock(at: Date) {
  return at.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
}
