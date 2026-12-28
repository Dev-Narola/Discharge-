# Discharge

One AI marketing engine that runs three creator brands (two AI influencers on Instagram and a build-in-public account on X), with the owner approving every post. The product and technical design is in [`Docs/`](Docs/), and the persona source material is in [`Identity/`](Identity/).

| Folder | What it holds |
| --- | --- |
| `worker/` | Python worker: task queue, agents, pipeline, publishers (uv project) |
| `dashboard/` | Next.js approval dashboard (pnpm project) |
| `creative/` | Reel template, Reel scripts and their font; finished videos go to `creative/renders/` (not in git) |
| `brands/` | Brand books, one TOML file per brand, loaded into the `brands` table |
| `supabase/` | Supabase CLI config and SQL migrations (`supabase/migrations/`) |

## Worker

Requires Python 3.12+ and [uv](https://docs.astral.sh/uv/).

```powershell
cd worker
uv sync
uv run ruff check .
uv run ruff format --check .
uv run pytest
```

Run one test with `uv run pytest tests/test_schema.py::test_content_state_rejects_unknown_value`.

The database tests need a Postgres 17+ server where you can create databases. Each test creates its own throwaway database there and drops it afterwards, and never touches other databases. Point `TEST_DATABASE_URL` at the server (keep the password in your shell, not in a file):

```powershell
$env:TEST_DATABASE_URL = "postgresql://postgres:<password>@localhost:5432/postgres"
```

Without it, these tests are skipped locally; CI always runs them.

## Database

Migrations are forward-only SQL files in `supabase/migrations/`. To apply them to a Supabase project:

```powershell
supabase link --project-ref <project-ref>
supabase db push
```

Then load the brand books (rerun after editing a file in `brands/`; a changed guide needs a higher `guide_version`):

```powershell
cd worker
$env:DATABASE_URL = "<connection string>"
uv run python -m discharge.brands
```

## Reels

A Reel is a JSON script in `creative/reels/`: the brand, then scenes with `seconds`, `title`, and optional `lines` and `photo`. Add `"affiliate": true` to show the brand's ad disclosure. Needs Google Chrome and ffmpeg; no GPU.

```powershell
cd worker
uv run python -m discharge.reel ../creative/reels/ava-worth-paying.json
```

The AI-generated label always comes from the brand book, and text that does not fit stops the render.

## Dashboard

Requires Node 24 and pnpm. Put the database connection string in `dashboard/.env.local` as `DATABASE_URL=...`; without it, the dashboard shows a "Database not connected" card.

```powershell
cd dashboard
pnpm install
pnpm dev
pnpm lint
```

The dashboard has no login yet, so it refuses to start on Vercel or Render until Supabase Auth is added (task P3-02). CI builds it and loads every page against a seeded Postgres.
