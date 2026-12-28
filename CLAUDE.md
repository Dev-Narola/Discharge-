# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

This repo (GitHub `Dev-Narola/Discharge-`, **public**, SHA-256 object format) is in Phase 0. Built so far:

- `worker/`: uv project with the brand-book loader (`discharge/brands.py`) and pytest tests.
- `supabase/migrations/`: the core schema (10 tables, RLS on with no policies).
- `brands/`: draft brand books, one TOML file per brand (`status = "draft"` until Dev approves them).
- `dashboard/`: Next.js shell with the Home (Queue) and Brands screens.
- `creative/reels/` and `worker/discharge/reel.py`: the Reel renderer (script JSON in, MP4 out) with one sample script.
- `.github/workflows/ci.yml`: CI for the worker and the dashboard.

Everything else below describes the planned system. As more code lands, check these notes against it and update them.

Project docs are in `Docs/`; persona source material is in `Identity/`.

| File | What it is |
| --- | --- |
| `Discharge PRD.md` | What to build and why: 3 brands, the 17 agents, approval model, functional requirements FR-1 to FR-12, acceptance tests, disclosure rules, open decisions |
| `Discharge tech stack and architecture.md` | How to build it: stack, repo layout, worker loop, tool guards, content state machine, cron schedule, SQL schema, publishing APIs |
| `Discharge implementation plan.md` | Phases P0 to P6, task IDs (`P1-04` = phase 1, task 4), owners, gates G0 to G5, testing strategy |
| `Discharge UI-UX.pdf` | Dashboard design system, 5 phone screens, 4 user flows, desktop layout. Only available as a PDF (summary below) |
| `creator_business_ai_marketing_system_blueprint.md` / `.docx` | Dev's original business blueprint, the source the PRD was built from. Both files hold the same text |
| `Identity/DIYA-SHARMA/` | **Brand A persona, Diya Sharma**: 24, Indian, beauty, skincare and fashion. The profile PDF covers persona, voice, face-consistency rules, pillar mix (skincare and beauty 35%, fashion 25%, grooming 15%, accessories 15%, lifestyle 10%), series, CTAs and compliance rules. Owned by agent 02 |
| `Identity/AVA-POULSON/` | **Brand B persona, Ava Poulson**: 25, international, AI and digital-business educator, tagline "Build Smarter. Live Better." The profile PDF covers the same topics as Diya's, plus a reusable persona instruction, an image-consistency prompt, a draft bio and 10 launch ideas. Owned by agent 03 |

Where the docs overlap, they agree on direction. Where they differ on a detail (for example the `content_items` states), follow the architecture doc. The persona profiles mark many details "proposed" (age, language, tagline, bio); treat those like Recommended items. The two persona PDFs are what agent 06 turns into the brand books in `brands/` (task P0-04), and their portraits are the face references for LoRA training (P0-05 to P0-08).

The `.md` docs link to claude.ai artifacts that may be newer than these local copies. Each doc tags its statements as **Confirmed** (Dev decided), **Recommended** (default, can change) or **Open**. Do not treat Recommended or Open items as decided. In particular, do not pick tools or take on costs Dev has not approved.

## What Discharge is

One AI marketing engine runs three separate creator brands. It produces 2 to 3 Instagram posts per persona per day plus 1 X post per day, and Dev approves every item.

- **Brand A** `india_beauty`: Indian AI beauty and fashion persona on Instagram, earns through Amazon Associates India.
- **Brand B** `intl_tech`: international AI and digital-business persona on Instagram (about 80% professional, 20% lifestyle), earns through digital products sold on Lemon Squeezy or Gumroad.
- **Brand C** `x_bip`: Dev's own build-in-public account on X. It may only post about real work.

## Planned architecture

A monorepo with these parts: `worker/` (Python 3.12+), `dashboard/` (Next.js 16 App Router + Tailwind 4), `creative/` (ComfyUI workflow JSON, LoRA configs, templates), `supabase/migrations/` (Supabase CLI, forward-only; the docs call it `db/migrations/`), `brands/` (versioned brand books, also loaded into the DB), and `render.yaml`. `creative/` holds only the Reel template so far, and `render.yaml` does not exist yet.

How the parts connect:

- **The Postgres task queue is the only way work moves.** Render cron jobs (`plan_week`, `brief_day`, `render_batch`, `publish_due`, `pull_metrics`, `weekly_report`, ...) insert rows into `tasks`. The worker claims a task with `FOR UPDATE SKIP LOCKED`, runs that task's agent, validates the output against the agent's schema, and `pipeline.advance()` creates the next tasks. Agents never call each other directly. Retries back off at 60 s, 300 s, then 1800 s. A task stuck in `running` for 15 minutes is put back in the queue.
- **Each agent is a role file** in `worker/agents/` (`00-cmo.md` ... `16-bip-editor.md`). The file sets `model_tier` (top = Opus, mid = Sonnet, low = Haiku), `allowed_tools`, `output_schema`, `max_turns` and `budget_usd`. The Claude Agent SDK runs it, with tools served from an in-process MCP server.
- **Only pipeline code changes a `content_items.state`, never an LLM.** The states run `planned → briefed → drafting → in_review → (fix ≤2×) → awaiting_approval → approved/scheduled → publishing → published → measured`, with side states `needs_input`, `publish_failed` and `rejected`. Code must reject any other transition.
- **Visuals are made in one nightly batch.** `render_batch` starts a GPU running ComfyUI, posts saved workflow JSON to its HTTP API, runs QA (face similarity, artefacts, NSFW, duplicates in the last 60 days), uploads results to Supabase Storage, then stops the GPU. Carousels (Pillow, 1080x1350) and Reels (FFmpeg/MoviePy, Kokoro voice, Whisper captions, 1080x1920) are assembled in Python, outside ComfyUI.
- **Reels are rendered from code, not by a video model (Dev's decision, 28 Dec 2026).** `discharge/reel.py` fills `creative/reels/reel.html` from a JSON script, captures each frame in headless Chrome and pipes it to ffmpeg, with music synthesised in Python. It needs no GPU. This replaces image-to-video clips (Wan 2.2) as the default in the docs. It cannot make the personas move or talk; whether to add GPU image-to-video for that is Open. In `reel.html`, everything on screen must depend only on `seek(t)`, never on CSS animations or timers, and text goes in through `textContent` because a model writes the scripts.
- **Dev approves in Telegram** (python-telegram-bot, runs inside the worker) and in the dashboard. The `publish_due` job runs every 5 minutes and posts approved items through the Instagram Graph API and X API v2.

## Rules the code must keep

These come from the PRD and the architecture doc, and the acceptance tests check them.

- **Nothing publishes without an approval record.** Only the `publish_due` job calls `publish_instagram` / `publish_x`, never an LLM agent. `PUBLISH_MODE` is `off`, `dry_run` or `live`, and new brands and content types start in `dry_run`.
- **Publishing is idempotent.** Save the container or post ID before moving on, so a retry never posts twice.
- **Brands stay isolated.** Tools read the brand ID from the task row, never from model output. Memory retrieval returns that brand's rows plus shared rows (`brand_id` null) and nothing else. Supabase RLS applies the same filter again on the dashboard side.
- **Agents never see secrets.** Tokens live in Render and Vercel env vars only. The `accounts` table holds reference names, never tokens. No credentials or personal data go into memory.
- **Never make up facts.** No invented claims, product use, prices, metrics or build progress. If a fact is missing, the task goes to `needs_input` and the question goes to Dev. Product prices older than 24 hours block approval. Reports show missing data as gaps, not estimates.
- **Every item needs its disclosures.** Captions carry the AI-generated label. Brand A affiliate posts put the Amazon disclosure in the first lines and on screen in Reels. Compliance (agent 13) is never skipped.
- **Use only commercially licensed models.** Do not use InstantID, PuLID, IP-Adapter-FaceID (non-commercial InsightFace weights) or FLUX dev weights.
- **Respect the cost cap** (default $100/month). At 80%, non-essential tasks pause. At 100%, only publishing of already-approved items continues.

## Dashboard design

The goal is for Dev to get from "queue ready" to "all approved" in under 30 minutes, one-handed on a phone.

**Dev's decision (10 Dec 2026): the visual style follows Apple's design language (macOS and iOS dark mode), using the colours from `Discharge UI-UX.pdf`.** This replaces the PDF's brutalist styling (0 radius, 2px borders, hard offset shadows, Space Grotesk and JetBrains Mono). The PDF's screens, content and interaction rules below still apply.

- **Colours (from the PDF):** Midnight `#0A0A0B` (background), Graphite `#16161A` (cards and grouped lists), White `#FFFFFF` (primary text), Smoke `#8A8A8F` (secondary text), Lime `#C6FF00` (the tint colour: approve, passed, live, selected), Signal `#FF5A36` (destructive and errors only).
- **Apple style:**
  - System font stack (SF Pro on Apple devices, Inter elsewhere) with tabular numbers.
  - Large bold page titles.
  - Rounded continuous corners: about 12px for controls, about 20px for cards.
  - Hairline separators instead of borders, and soft depth instead of hard shadows.
  - Translucent blurred bars: a bottom tab bar on phone, a sidebar on desktop.
  - iOS-style controls: segmented controls, switches, grouped inset lists.
- **Penta layout (kept from the PDF):** main screens use a bento grid of 1 hero card (the one thing to do now) plus 4 supporting cards.
- **Sizing:** touch targets of at least 44px, with primary actions in the bottom third on phone. Layout is 2 columns on phone and 4 columns on desktop (max width 1280px).
- **Brands and status:** brands are told apart by letter and name (`A / INDIA`, `B / INTL`, `C / X`), never by colour. Every status shows a symbol as well as a colour.
- **Screens:** Home, Review (the asset shown exactly as it will publish, with caption, compliance checks, products and sources), Brands, Reports (weekly review: approve next week's plan plus up to 2 experiments per brand) and Settings (publish mode, auto-publish toggles, accounts, budget, alerts). The phone bottom nav is Queue / Brands / Reports / Settings. The desktop sidebar adds Calendar and Agents & Tasks, with keys A/E/R/X for approve, edit, redo, reject and J/K for next/previous item.
- **Interaction rules:**
  - Approve is always a tap, never a swipe; swipe only moves between items.
  - Every approve shows a 5-second undo, and items can be pulled back until their slot.
  - Bulk approve is only offered for items with zero flags.
  - Redo needs a reason chip (face, text, product, tone).
  - The app installs as a PWA and queues decisions made offline.
  - An empty queue shows a lime "ALL CLEAR" screen.
  - Unknown values show as `[—]`, never as sample numbers.

How the dashboard is built:

- The design tokens (colours, radii, font stack) are in `dashboard/app/globals.css` as Tailwind theme values (`bg-graphite`, `text-smoke`, `rounded-card`, ...). Shared pieces are in `dashboard/app/ui.tsx` (`Card`, `LargeTitle`), the nav is `dashboard/app/nav.tsx`, and the database client is `dashboard/lib/db.ts`.
- Pages read Postgres server-side with the `postgres` package through `DATABASE_URL`, connecting as table owner. So RLS does not apply to the dashboard yet; it shows all brands, which is fine while Dev is the only user.
- **There is no login yet.** `lib/db.ts` throws on Vercel or Render, so the dashboard cannot be deployed until Supabase Auth (P3-02) is added.
- `cacheComponents` is on, so database reads sit inside `<Suspense>` after `connection()` or `await searchParams`.
- Read `dashboard/AGENTS.md` and the docs in `dashboard/node_modules/next/dist/docs/` before changing Next.js code: Next 16 differs from older versions.
- The nav only lists screens that exist. Add Reports, Settings and Review to `nav.tsx` as they are built.

## Commands

There is no Makefile (`make` is not installed on Dev's machine). Dev's machine has 8 GB of RAM with little free, so do not run Docker, and only run the dev server briefly.

```powershell
# worker (from worker/)
uv sync
uv run ruff check .
uv run ruff format --check .
uv run pytest                                    # all tests
uv run pytest tests/test_brands.py::test_brand_books_load   # one test
uv run python -m discharge.brands                # seed brands/*.toml into DATABASE_URL
uv run python -m discharge.reel ../creative/reels/ava-worth-paying.json   # render to creative/renders/ (1 to 2 minutes)

# dashboard (from dashboard/)
pnpm install
pnpm dev
pnpm lint
pnpm exec next typegen; pnpm exec tsc --noEmit   # type check (typegen after adding a route)
pnpm build
```

Database tests use the `db` fixture in `worker/tests/conftest.py`. It creates and drops a throwaway database on the server in `TEST_DATABASE_URL`, and skips when that is unset. They run locally only if Dev sets it, and always run in CI (Postgres 17 service). The local Postgres needs a password, which Claude must not handle.

A brand book change that alters the guide must raise `guide_version`, or seeding fails.

## Testing plan

The planned test levels, all using pytest:

- unit tests: queue claiming, state machine guards, compliance rules, idempotent publishing, cost cap
- agent evals: each role file runs against fixed sample tasks with recorded fixtures
- integration tests: a test DB, mocked Instagram and X APIs, and a stub ComfyUI

CI on GitHub Actions runs lint, unit tests and a migration check against a throwaway database. When a phase's work is done, its gate in the implementation plan has to pass before dependent work starts.
