# Discharge

One AI marketing engine that runs three creator brands (two AI influencers on Instagram and a build-in-public account on X), with the owner approving every post. The product and technical design is in [`Docs/`](Docs/), and the persona source material is in [`Identity/`](Identity/).

| Folder | What it holds |
| --- | --- |
| `worker/` | Python worker: task queue, agents, pipeline, publishers (uv project) |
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
