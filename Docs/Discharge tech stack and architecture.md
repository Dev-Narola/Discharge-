# Discharge tech stack and architecture

Dec 3, 2026 · @Dev Narola

## Summary

Discharge runs on four moving parts: a Python worker that runs Claude agents from a Postgres task queue, a GPU machine running ComfyUI for images and Reels, a Supabase project for data and media, and a Next.js dashboard plus Telegram bot for Dev's approvals. Render hosts the worker and cron jobs. Estimated running cost is about $40 to $280 a month.

This document is the technical companion to the [Discharge PRD](https://claude.ai/artifact/BERinAs4b8jiPJxz7Qo5FJ) and uses the same tags:

| Tag | Meaning |
| --- | --- |
| **Confirmed** | Dev said it explicitly. |
| **Recommended** | Our proposed default, with alternatives. Dev can change it. |
| **Open** | Not decided; listed at the end. |

No part of the stack is confirmed yet. Everything here is Recommended unless marked otherwise. The design keeps each part swappable, so changing one choice (for example Render to Railway, or Claude Agent SDK to LangGraph) does not force a rewrite of the rest.

## System overview

&#91;embedded content: system overview · 9 components\]

Cron jobs create tasks; the worker claims them from Supabase, calls Claude for agent steps and the GPU for visuals, and publishes approved items to Instagram and X. Dev only touches the dashboard and Telegram.

## Tech stack

One language for the backend (Python), one for the dashboard (TypeScript), one database (Postgres). Versions: use the latest stable release of each at build time and pin it in the lock files.

| Layer | Recommended | Why this one | Alternatives | Cost (approx.) |
| --- | --- | --- | --- | --- |
| Backend language | Python 3.12+ | Best support for AI SDKs, ComfyUI clients, data work | TypeScript (Node) | Free |
| Agent runtime | Claude Agent SDK (Python) | Tool use, subagents, web search, sessions built in | LangGraph, CrewAI, PydanticAI, raw Anthropic API loop | Free (pay for tokens) |
| LLMs | Claude Opus 5.5 (strategy), Sonnet 5.5 (writing, review), Haiku 5.5 (cheap tasks) | Quality where it matters, low cost for routine steps | OpenRouter mix with open models for low-risk work | $30 to $150 a month |
| Embeddings | A hosted embedding API or a small local model (e.g. bge-small) | Brand memory search | OpenAI or Voyage embeddings | Under $2 a month |
| Task queue | Postgres table + `SKIP LOCKED` workers | No extra service, transactional with data | Redis + RQ or Celery, Temporal, n8n | Free |
| Database | Supabase Postgres + pgvector | Postgres, vectors, storage, auth in one | Neon, Render Postgres, self-hosted | $0 to $25 |
| Media storage | Supabase Storage (public bucket for publish-ready files) | Instagram needs a public URL to fetch media | Cloudflare R2 (no egress fees), S3 | Included, then pay per GB |
| Worker hosting | Render background worker | Simple, git-push deploys | Railway, Fly.io, Hetzner VPS | $7 to $25 |
| Scheduler | Render cron jobs | Built in | APScheduler inside the worker, GitHub Actions cron | About $1 |
| Image and video | ComfyUI (headless, HTTP API) on a GPU | Free, open, huge model ecosystem | Diffusers scripts; paid APIs (Higgsfield, fal.ai) | GPU time |
| GPU | Dev's own GPU (16 GB+) or rented GPU by the hour | Free or cheap for nightly batches | Free Colab or Kaggle for tests only | $0 to $90 |
| Video assembly | FFmpeg + MoviePy | Captions, music, transitions, exact specs | Remotion (TypeScript) | Free |
| Voice | Kokoro-82M TTS | Apache 2.0, runs on CPU | Piper, paid ElevenLabs | Free |
| Dashboard | Next.js (App Router) + Tailwind + shadcn/ui, Supabase Auth | Fast to build, phone-friendly | Retool, Streamlit, Telegram-only approvals | $0 to $10 |
| Alerts and quick approvals | Telegram Bot API (python-telegram-bot) | Free, instant, voice notes for Brand C input | Slack, WhatsApp Business (paid), email | Free |
| Instagram | Instagram API (Graph), professional accounts | Only allowed automation route | Buffer or Later API | Free |
| X | X API v2, pay per use | Only allowed automation route | Buffer, Typefully | About $1 to $10 |
| Commerce | Amazon Associates India; Lemon Squeezy or Gumroad | In the plan | Razorpay, Payhip, Stan | Fees per sale |
| Observability | Structured logs + Sentry (free tier) + a health page | Find failures fast | Better Stack, Grafana Cloud | Free |
| Code hosting and CI | GitHub + GitHub Actions (tests, lint, migrations) | Standard | GitLab | Free |

## Repository layout and services

One monorepo, three deployable services and one GPU service (Recommended).

```
discharge/
  worker/                 Python: agent runner, publisher, metrics, scheduler entry points
    agents/               one YAML or Markdown file per role (00-cmo.md ... 16-bip-editor.md)
    tools/                tools agents may call: web_search, db_read, db_write, create_task,
                          comfy_render, amazon_lookup, publish_instagram, publish_x, ask_dev
    pipelines/            content state machine, compliance checks, QA checks
    integrations/         instagram.py, x.py, telegram.py, supabase.py, comfy.py, amazon.py
    jobs/                 cron entry points: plan_week.py, brief_day.py, render_batch.py,
                          publish_due.py, pull_metrics.py, weekly_report.py
    tests/
  dashboard/              Next.js app: approval queue, calendar, brands, reports, settings
  creative/               ComfyUI workflow JSON files, LoRA training configs, brand templates,
                          fonts, music library index
  db/migrations/          SQL migrations (Supabase CLI)
  brands/                 brand books, persona sheets, voice guides (versioned, also loaded to DB)
  render.yaml             Render blueprint: worker + cron jobs
```

| Service | Runs on | Always on? | Does |
| --- | --- | --- | --- |
| `worker` | Render background worker | Yes | Claims tasks, runs agents, writes results, publishes due posts |
| `cron` jobs | Render cron | Short runs | Create recurring tasks (plan, brief, render batch, publish check, metrics, reports) |
| `dashboard` | Vercel or Render web service | Yes | Approvals and reports for Dev |
| `comfy` | GPU machine (own PC or rented) | Only during batches | Renders images and video clips via HTTP API |
| `telegram-bot` | Inside the worker process | Yes | Alerts, quick approve buttons, Dev's Brand C notes |

## Agent orchestration

Agents never talk to each other directly. Each agent run reads one task, writes its output, and creates the next task. The queue is the single source of truth, so every step can be seen, retried and audited (Recommended).

### Agent definition

Each of the 17 roles is a file in `worker/agents/` loaded at start-up and stored in the `agents` table with a version:

```yaml
id: "09"
name: Copywriting Specialist
model_tier: mid            # top | mid | low
allowed_tools: [db_read_brand, db_read_shared, write_output, create_task, ask_dev]
output_schema: copy_package  # JSON schema the result must match
max_turns: 8
budget_usd: 0.15           # per task; the run stops if exceeded
instructions: |
  You write Reel scripts, carousel copy, captions and X posts in the brand's voice.
  List every factual claim with its source. Never invent personal experience.
```

### Model routing (Recommended)

| Tier | Model | Used by |
| --- | --- | --- |
| top | Claude Opus 5.5 | 00 CMO, 06 Brand Architect, 15 Funnel Strategist (weekly or on demand) |
| mid | Claude Sonnet 5.5 | Directors, research, strategy, creative, copy, visual prompts, compliance, analytics, product research, BIP editor |
| low | Claude Haiku 5.5 | 11 Distribution (formatting, scheduling), comment classification, tagging, length checks |

Prompt caching is switched on for the long, stable parts of each prompt (role instructions and brand book), which cuts the cost of repeated runs.

### Worker loop

```python
while True:
    task = db.claim_next_task()          # UPDATE ... WHERE id = (SELECT id FROM tasks
                                         #   WHERE status='queued' AND run_after <= now()
                                         #   ORDER BY priority, due_at
                                         #   FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *
    if not task:
        sleep(5); continue
    agent = registry.get(task.agent_id)
    ctx = memory.load(brand=task.brand_id, task=task)   # brand-scoped only
    try:
        result = run_agent(agent, task, ctx)            # Claude Agent SDK query() with
                                                        # agent.instructions, model, allowed tools
        validate(result, agent.output_schema)
        db.complete(task, result)
        pipeline.advance(task, result)                  # creates the next task(s)
    except NeedsInput as e:
        db.mark(task, "needs_input", question=e.question)   # goes to Dev's queue
    except Exception as e:
        db.retry_or_fail(task, error=e, backoff=[60, 300, 1800])
```

One worker process runs 2 to 4 tasks in parallel with asyncio. That is enough for about 7 items a day with room to spare; more workers can be added later without code changes because of `SKIP LOCKED`.

### Tools agents can call

Tools are Python functions exposed to the Agent SDK as an in-process MCP server. Each agent gets only the tools listed in its file.

| Tool | What it does | Guard |
| --- | --- | --- |
| `web_search`, `web_fetch` | Research with sources | Saves URL and date to `research_sources` |
| `db_read_brand`, `db_read_shared` | Read brand memory or shared research | Brand ID taken from the task, not from the model |
| `write_output` | Save the structured result | Schema-validated |
| `create_task` | Hand work to another role | Only to roles allowed by the pipeline |
| `amazon_lookup` | Fetch product title, price, availability for an ASIN | Timestamped; recheck before publish |
| `comfy_render` | Queue a render job on the GPU | Only for agent 10 |
| `ask_dev` | Put a question in the approval queue | Marks the task `needs_input` |
| `publish_instagram`, `publish_x` | Publish an approved item | Only the publisher job, never an LLM agent, and only for items with an approval record |

### How one item flows through the agents

1. Cron `brief_day` creates a `brief` task for agent 07 (Content Strategist) per calendar slot.
2. 07 writes the brief and creates tasks for 09 (copy) and, for Brand A, 14 (product lookup).
3. 09 writes copy; 10 (Visual Production) writes prompts and queues renders in the nightly batch.
4. When copy and assets exist, a `review` task goes to 13 (Compliance). Fail sends a `fix` task back to 09 or 10 (max 2 loops).
5. Pass sends a `director_review` task to 02, 03 or 04, then the item becomes `awaiting_approval` for Dev.
6. Dev approves; the item becomes `scheduled`. The `publish_due` job publishes it at its slot.

## Daily schedule

Content is made one day ahead: briefs and copy in the afternoon, visuals overnight, Dev approves in the morning, posts go out through the day and evening. All times IST (Recommended; adjust to Dev's routine).

| Time (IST) | Cron job | What happens |
| --- | --- | --- |
| Sunday 18:00 | `plan_week` | CMO sets weekly priorities; Content Strategist builds a 7-day calendar per brand; Dev approves in the weekly review |
| Daily 06:00 | `pull_metrics` | Fetch 24h and 7d metrics for published posts |
| Daily 08:00 | `approval_digest` | Telegram: "Today's queue is ready (N items)" with a link to the dashboard |
| Daily 08:00 to 10:00 | (Dev) | Dev reviews and approves the day's items, about 15 to 30 minutes |
| Every 5 minutes | `publish_due` | Publish approved items whose slot has arrived; retry failures |
| Daily 13:00 | `brief_day` | Create briefs and copy tasks for tomorrow's slots |
| Daily 17:00 | `bip_prompt` | Telegram asks Dev: "What did you build today?" for Brand C |
| Daily 22:00 | `render_batch` | Start GPU (if rented), render all of tomorrow's images and Reels, run QA, stop GPU |
| Daily 02:00 | `compliance_sweep` | Review any items whose assets finished overnight; push to the approval queue |
| Daily 03:00 | `housekeeping` | Delete raw renders older than 30 days, recheck Amazon prices for tomorrow's items, cost report |
| Monday 07:00 | `weekly_report` | Analytics agent writes the weekly report per brand |

If the approval queue is not cleared by 12:00, a reminder goes out. Slots with no approved item stay empty or are filled from the approved buffer; nothing is posted without approval.

## Content pipeline

Every post is a row in `content_items` that moves through fixed states. Only the pipeline code changes the state, never an LLM directly, so an item cannot skip compliance or approval.

| State | Entered when | Next states |
| --- | --- | --- |
| `planned` | Weekly plan creates a calendar slot | `briefed` |
| `briefed` | Content Strategist writes the brief | `drafting` |
| `drafting` | Copy and asset tasks are running | `in_review`, `needs_input` |
| `needs_input` | An agent asked Dev a question | `drafting` |
| `in_review` | Compliance is checking | `fix`, `awaiting_approval`, `rejected` |
| `fix` | Compliance sent it back (max 2 times) | `in_review`, `rejected` |
| `awaiting_approval` | Passed compliance and director review | `approved`, `fix` (regenerate), `rejected` |
| `approved` / `scheduled` | Dev approved | `publishing` |
| `publishing` | Slot reached, API call in progress | `published`, `publish_failed` |
| `publish_failed` | 3 failed attempts | `scheduled` (manual retry), `rejected` |
| `published` | Platform returned a post ID | `measured` |
| `rejected` | Dev or compliance rejected | (end, reason logged) |

### Automated checks before Dev sees an item

- **Copy:** caption length (Instagram 2,200 characters, X 280 unless premium), hashtag count (max 5 recommended), required disclosure lines present, banned words and claims list per brand, every claim linked to a source.
- **Images:** JPEG, 1080x1350 or 1080x1080, face similarity to the persona reference above threshold, no detected text errors, NSFW filter.
- **Reels:** MP4 H.264, 1080x1920, 30 fps, AAC audio, 5 to 90 seconds, captions present, music licence recorded.
- **Links (Brand A):** Amazon link has the brand's tracking ID, product is still in stock, price checked within 24 hours.
- **Duplication:** text and image similarity against the last 60 days of the same brand, to avoid repeats.

## Creative and GPU setup

All visuals come from free, commercially licensed open models run in ComfyUI (Confirmed preference for free tools; model picks Recommended). The worker sends a saved workflow JSON with filled-in parameters to ComfyUI's HTTP API, waits for the result, and uploads it to storage.

### Models

| Job | Model | Licence | Min VRAM |
| --- | --- | --- | --- |
| Persona stills | Z-Image Turbo, or Qwen-Image | Apache 2.0 | 16 GB |
| Low-VRAM fallback | FLUX.1 schnell or FLUX.2 klein-4B | Apache 2.0 | 12 GB quantised |
| Same face every time | One LoRA per persona, trained on the chosen base model | Own | 16 to 24 GB to train |
| Outfit and scene edits | Qwen-Image-Edit | Apache 2.0 | 16 to 24 GB |
| Image to video | Wan 2.2 TI2V-5B (default) or LTX-2.3 (faster; free under $10M revenue) | Apache 2.0 / LTX-2 Community | 24 GB / 32 GB |
| Upscale | Real-ESRGAN or a 4x upscaler model | BSD / check | 8 GB |
| Voice | Kokoro-82M | Apache 2.0 | CPU |
| Subtitle timing | Whisper (small) | MIT | CPU |

Not used: InstantID, PuLID and IP-Adapter-FaceID (their InsightFace face models are non-commercial), and FLUX.1 dev or FLUX.2 dev (non-commercial weights licence). Licences are re-checked from each model card before launch.

### ComfyUI workflows (in `creative/workflows/`)

| Workflow | Inputs | Output |
| --- | --- | --- |
| `persona_still` | brand LoRA, prompt, outfit, scene, seed, aspect | 4 candidate JPEGs |
| `persona_edit` | source image, edit instruction | edited JPEG |
| `product_scene` (Brand A) | product photo from listing, scene prompt | styled product image, product unaltered |
| `img2video` | still, motion prompt, 5 s | MP4 clip |
| `upscale` | image | 2x or 4x image |

Carousels and Reels are assembled outside ComfyUI in Python: Pillow places text on per-brand templates (1080x1350); FFmpeg/MoviePy joins 2 to 5 clips, adds Kokoro voiceover, Whisper-timed captions, music and a brand end card (1080x1920).

### Persona LoRA training (one-time per persona)

1. Generate 200+ candidate faces from the persona sheet; Dev picks the look.
2. Build 20 to 40 consistent reference images of that look (angles, lighting, expressions, outfits) with editing.
3. Train a LoRA with a standard trainer (for example ai-toolkit or kohya\_ss) on a rented 24 to 48 GB GPU, about 1 to 2 hours.
4. Test: 30 fresh images; Dev approves consistency. Store the LoRA in private storage with a version number.
5. Compute face embeddings of the reference set for the automatic similarity check (using a commercially usable face-recognition model, or CLIP image similarity as a fallback).

### Hardware options

| Option | Setup | Daily run | Cost (approx.) |
| --- | --- | --- | --- |
| A. Dev's own PC, 16 to 24 GB GPU | ComfyUI as a service, reachable through a Cloudflare Tunnel or Tailscale | Worker calls it at 22:00; PC must be on | Electricity |
| B. Rented GPU by the hour (RunPod, Vast.ai or similar) | Docker image with ComfyUI, models on a network volume | `render_batch` starts the pod via API, renders, stops it | $0.40 to $1.00 per hour; $15 to $90 a month |
| C. Serverless GPU (RunPod Serverless, Modal) | Same image as B | Pay per second of rendering | Similar to B, less idle time, more setup |

Nightly load: about 15 to 21 stills (4 candidates each) plus 10 to 14 Reels of 2 to 5 clips. On a 24 GB card that is roughly 1 to 3 hours, mostly video. Throughput is an estimate to be measured in Phase 2.

## Publishing and integrations

Only the `publish_due` job publishes, and only items with an approval record. Every call is idempotent: the job stores the platform's container or post ID before moving on, so a retry never posts twice.

### Instagram (both personas)

- **Setup:** Instagram professional account per persona, each linked to a Facebook Page; one Meta app with the content publishing permission; long-lived access tokens stored as secrets and refreshed before they expire (about every 60 days).
- **Single image:** create a media container with `image_url` (public JPEG in storage) and caption, then call `media_publish` with the container ID.
- **Carousel:** create one child container per slide (up to 10), then a `CAROUSEL` container listing the children, then `media_publish`.
- **Reel:** create a container with `media_type=REELS` and `video_url`; poll the container's `status_code` until `FINISHED`; then `media_publish`.
- **Limit:** 100 API posts per rolling 24 hours per account ([docs](https://developers.facebook.com/docs/instagram-platform/content-publishing/)); the job checks `content_publishing_limit` before publishing.
- **Metrics:** media insights (reach, views, saves, shares, likes, comments) at 24h and 7d; account insights daily.
- **Comments (P1):** read new comments per post; replies only after Dev approves them.
- **Gaps:** AI label toggle, branded-content tag and trending audio are not available through the API. The AI-generated profile label is set once by hand; branded posts are tagged in the app.

### X (Brand C)

- **Setup:** X developer app with prepaid pay-per-use credits and a spending limit; OAuth 2.0 user-context token for Dev's account with refresh.
- **Post:** `POST /2/tweets` with text (and media IDs from the media upload endpoint). Threads chain posts with `reply.in_reply_to_tweet_id`.
- **Cost control:** links go in a self-reply or the bio where possible ($0.015 per post without a URL vs $0.20 with one, [pricing](https://docs.x.com/x-api/getting-started/pricing)).
- **Metrics:** read own posts' public and non-public metrics at 24h and 7d (owned reads, $0.001 each).

### Amazon Associates India (Brand A)

- One tracking ID per brand and per campaign so earnings can be matched to posts.
- Product data: the Product Advertising API when the account qualifies for it; until then, the product researcher records data from the public listing with a timestamp, and Dev confirms (Open: check current API eligibility rules).
- Earnings: Dev downloads the weekly earnings report and uploads the CSV in the dashboard; the worker imports it into `revenue_events`.

### Digital product store (Brand B)

- Lemon Squeezy or Gumroad (Open). Sales arrive by webhook to a small endpoint on the dashboard service, stored as aggregates in `revenue_events`.
- Links in bio use UTM tags per post so clicks can be traced.

### Telegram bot

- Messages Dev: daily queue ready, publish failures, `needs_input` questions, weekly report link.
- Inline buttons for quick approve and reject on simple items; anything with edits opens the dashboard.
- Receives Dev's text or voice notes for Brand C; voice notes are transcribed with Whisper and stored as `bip_inputs`.
- Only Dev's Telegram user ID is accepted.

### GitHub (optional, Brand C)

Read-only access to repositories Dev picks; the BIP Editor reads commit messages, merged pull requests and release notes as evidence for posts.

## Data model

The core schema in Postgres (Recommended). It matches the table list in the PRD; columns are a starting point. All tables also have `created_at` and `updated_at`.

```sql
create extension if not exists vector;

create table brands (
  id text primary key,                 -- 'india_beauty' | 'intl_tech' | 'x_bip'
  name text not null,
  platform text not null,              -- 'instagram' | 'x'
  guide jsonb not null,                -- persona, voice, pillars, mix, banned claims, disclosures
  guide_version int not null default 1,
  goals jsonb
);

create table agents (
  id text primary key,                 -- '00'..'16'
  name text, model_tier text, allowed_tools text[], output_schema text,
  instructions text, version int
);

create table tasks (
  id bigserial primary key,
  brand_id text references brands,     -- null = shared
  agent_id text references agents,
  type text not null,                  -- brief | copy | render | review | publish ...
  content_id bigint,
  parent_id bigint references tasks,
  input jsonb, output jsonb,
  status text not null default 'queued', -- queued|running|needs_input|done|failed
  priority int default 5,
  attempts int default 0, last_error text,
  run_after timestamptz default now(), due_at timestamptz,
  cost_usd numeric(10,4) default 0
);
create index on tasks (status, run_after, priority);

create table content_items (
  id bigserial primary key,
  brand_id text not null references brands,
  slot_at timestamptz,                 -- planned publish time
  format text,                         -- reel | carousel | image | x_post | x_thread
  pillar text, purpose text,
  brief jsonb, copy jsonb,             -- script, slides, caption, hashtags
  claims jsonb,                        -- [{claim, source_id}]
  disclosures text[],
  state text not null default 'planned',
  guide_version int
);

create table assets (
  id bigserial primary key,
  content_id bigint references content_items,
  kind text,                           -- image | clip | reel | slide
  storage_path text, public_url text,
  model text, lora_version text, seed bigint,
  face_score real, qa jsonb, selected boolean default false
);

create table reviews (
  id bigserial primary key,
  content_id bigint references content_items,
  reviewer text,                       -- 'agent:13' | 'agent:02' | 'dev'
  result text,                         -- pass | fix | reject | approve | regenerate
  notes text, decided_at timestamptz default now()
);

create table publications (
  id bigserial primary key,
  content_id bigint unique references content_items,
  platform text, container_id text, platform_post_id text,
  permalink text, published_at timestamptz, error text
);

create table metrics (
  publication_id bigint references publications,
  captured_at timestamptz, window_label text, -- '24h' | '7d'
  data jsonb,                          -- reach, views, saves, shares, likes, comments, follows
  primary key (publication_id, window_label)
);

create table products (
  asin text primary key, title text, price_inr numeric, rating real,
  in_stock boolean, checked_at timestamptz, tracking_id text, url text
);

create table revenue_events (
  id bigserial primary key, brand_id text references brands,
  source text, day date, amount numeric, currency text,
  content_id bigint, raw jsonb
);

create table research_sources (
  id bigserial primary key, url text, title text,
  accessed_at timestamptz, review_by date, summary text
);

create table memory (
  id bigserial primary key,
  brand_id text references brands,     -- null = shared
  kind text,                           -- fact | lesson | decision | post_summary
  text text, embedding vector(384),
  expires_at timestamptz
);
create index on memory using hnsw (embedding vector_cosine_ops);

create table permissions (brand_id text, content_type text, action text,
  enabled boolean, changed_by text, changed_at timestamptz);
create table costs (day date, category text, amount_usd numeric);
create table audit_log (id bigserial primary key, actor text, action text,
  target text, detail jsonb, at timestamptz default now());
```

Also planned: `calendar_slots`, `offers`, `experiments`, `bip_inputs`, `accounts` (token references only, never tokens). The embedding size (384 here) depends on the embedding model chosen.

## Memory and brand isolation

Each agent run gets a context built from three layers, always filtered by the task's brand. The brand ID comes from the task row, never from the model, so an agent cannot ask for another brand's data.

| Layer | Contents | Where | How it is loaded |
| --- | --- | --- | --- |
| Brand guide | Persona, voice, pillars, banned claims, disclosure rules | `brands.guide` (versioned) | Always included, cached in the prompt |
| Brand memory | Lessons, decisions, summaries of recent posts, top performers | `memory` where `brand_id` = task brand | Top 10 by vector similarity to the task, plus the last 14 days of post summaries |
| Shared research | Trend reports, tool news, market research | `memory` where `brand_id` is null, `research_sources` | Read-only, top 5 by similarity |

### Rules

- Supabase row-level security policies on brand tables mirror the same filter for the dashboard, as a second line of defence.
- Time-sensitive facts have `expires_at`; expired rows are skipped and flagged for refresh.
- Agents can propose a brand-guide change, but it only applies after Dev approves it; the version number goes up and old posts keep their version.
- The weekly report writes 3 to 5 "lessons" per brand into memory; planning agents read them first.
- No credentials, personal data of commenters, or buyer details ever go into memory.

## Security, secrets and reliability

### Secrets

- All tokens and keys (Anthropic, Supabase service key, Meta tokens, X tokens, Telegram bot token, GPU provider key) live in Render environment groups and Vercel environment variables. None are stored in the repo, the database, prompts or memory.
- The `accounts` table stores only a reference name for each secret.
- Agents never see tokens. Publishing tools are called by plain Python jobs, not by LLM agents.
- Two-factor login on every platform account, Meta Business account and email. Dev keeps backup codes offline.
- Meta and X tokens are refreshed by a scheduled job; expiry within 7 days triggers a Telegram alert.

### Access

- Dashboard login: Supabase Auth with Dev's email and a passkey or magic link; only Dev's user ID is allowed.
- The GPU machine is not exposed to the internet: reached through Tailscale or a Cloudflare Tunnel with an access token.
- Webhooks (store sales) verify the provider's signature.

### Reliability

| Failure | Handling |
| --- | --- |
| Agent error or bad output | Schema validation; retry with backoff 1, 5, 30 minutes; then `failed` and Telegram alert |
| LLM API outage | Tasks wait and retry; the approved buffer keeps posting |
| GPU unavailable | Render batch retries hourly until 06:00; then alert; carousels and images can fall back to a smaller model |
| Publish failure | 3 retries over 30 minutes; then `publish_failed` alert with the API error |
| Token expired | Publishing pauses for that account only; alert to re-connect |
| Cost cap reached | Non-essential tasks (research, experiments) pause; daily production continues until a hard cap |
| Worker crash | Render restarts it; tasks stuck in `running` for 15 minutes go back to `queued` |

### Backups and logs

- Supabase daily backups (Pro plan) or a nightly `pg_dump` to storage on the free plan.
- LoRA files and brand templates are backed up in two places.
- `audit_log` records every approval, publish, permission change and setting change.
- Sentry for exceptions; structured JSON logs with task ID and brand ID.

## Hosting, environments and deployment

Two environments: `dev` (local machine plus a free Supabase project and test social accounts) and `prod` (Render, Vercel, a second Supabase project, real accounts). Recommended.

| Piece | dev | prod |
| --- | --- | --- |
| Worker and cron | Local Python, `make run-worker` | Render background worker + cron jobs from `render.yaml` |
| Database | Supabase local (Docker) or free project | Supabase project (free tier, Pro when storage or backups need it) |
| Dashboard | `next dev` | Vercel (or Render web service) |
| ComfyUI | Dev's PC or a short rented session | Option A, B or C from the creative section |
| Social accounts | Private test accounts, publishing in dry-run mode | Real persona accounts and Dev's X account |

### Deployment flow

1. Push to a branch; GitHub Actions runs lint, unit tests and a migration check against a throwaway database.
2. Merge to `main`; Render and Vercel deploy automatically.
3. Database migrations run with the Supabase CLI as a deploy step, forward-only.
4. Agent definition changes are versioned files, so a change shows up in review and can be rolled back.

### Dry-run mode

A global `PUBLISH_MODE` setting: `off` (never publish), `dry_run` (do everything except the final API call; log what would be posted) or `live`. New brands and new content types start in `dry_run`.

## Costs by component

About $40 a month at the low end (own GPU, free tiers) and about $280 at the high end (rented GPU, paid tiers, heavier use of the top model). Same estimate as the PRD; all figures are approximate until the first month of real usage.

| Component | Low (approx.) | High (approx.) | What drives it |
| --- | --- | --- | --- |
| Claude API | $30 | $150 | Number of agent steps per item, share of Opus runs, prompt caching |
| GPU | $0 | $90 | Own vs rented; Reels per day; video model speed |
| Render worker + cron | $7 | $25 | Worker size |
| Supabase | $0 | $25 | Storage of video; daily backups |
| X API | $1 | $10 | Posts with links ($0.20) vs without ($0.015) |
| Dashboard, domain, Sentry | $0 | $10 | Free tiers usually enough |
| **Total per month** | **about $40** | **about $280** |  |

One-time: LoRA training for 2 personas, about $5 to $20 of rented GPU time. Cost controls: a per-task budget in each agent file, a daily cost row per category, and a monthly cap (Open: Dev sets the number).

## Open technical decisions

| # | Decision | Recommended default | Changes if Dev picks differently |
| --- | --- | --- | --- |
| 1 | GPU: own PC, rented by the hour, or serverless | Own PC if it has 16 GB+ VRAM, else rented | Only the `comfy` connection and the `render_batch` job change |
| 2 | Agent runtime: Claude Agent SDK or another framework | Claude Agent SDK | Agent files and tools stay; the runner changes |
| 3 | Hosting: Render, Railway, Fly.io or a VPS | Render | `render.yaml` replaced by the other host's config |
| 4 | Database: Supabase or another Postgres | Supabase | Storage and auth would need replacements |
| 5 | Approvals: dashboard or Telegram-only at first | Telegram-only for 2 weeks, then dashboard | Dashboard can be built later |
| 6 | Image base model: Z-Image Turbo or Qwen-Image | Test both on the persona sheet in Phase 0, pick on quality | LoRA is trained on the chosen one |
| 7 | Video model: Wan 2.2 or LTX-2.3 | Wan 2.2 (Apache 2.0); LTX-2.3 if speed matters | Workflow file swap |
| 8 | Store for Brand B: Lemon Squeezy or Gumroad | Lemon Squeezy | Webhook handler differs |
| 9 | Monthly cost cap | $100 | Config value |
| 10 | Embedding model | Small local model (384 dimensions) | Vector column size |
| 11 | Amazon product data: Product Advertising API eligibility | Check at setup; manual capture until eligible | `amazon_lookup` tool implementation |
| 12 | Meta app review needed for own accounts? | Check at setup | A few days' delay if review is required |

### Next step

Once Dev accepts or changes these defaults, Phase 0 can start: create the repository, the Supabase project and the social accounts, and test the image models on the persona sheets.
