# Discharge PRD

Dec 3, 2026 · @Dev Narola

## Summary

Discharge is one AI marketing engine that runs three creator brands at the same time from day one: an Indian AI beauty and fashion influencer on Instagram, an international AI digital-business and tech influencer on Instagram, and Dev's build-in-public account on X. A shared team of 17 AI agents researches, plans, writes, generates visuals and measures results, and produces 4 to 6 Instagram pieces plus 1 X post every day. Dev approves everything that goes public or touches money, in about 15 to 30 minutes a day.

**Status: draft v0.1, nothing is final.** This PRD turns Dev's blueprint (3 December 2026) and the chat decisions into buildable requirements. Every item is tagged so it is clear what is agreed and what is still a proposal:

| Tag | Meaning |
| --- | --- |
| **Confirmed** | Dev said it explicitly (in the blueprint or in chat). |
| **Recommended** | Our proposal. A sensible default Dev can change. Alternatives are listed. |
| **Open** | Not decided. Listed in the last section as a decision for Dev. |

What is confirmed so far: the name Discharge, the three brands and their goals, all three running in parallel, the daily volume, the 17-agent team, human approval before publishing and commercial actions, and a preference for free creative tools over paid ones such as Higgsfield. Everything about the tech stack, budget, personas and targets is still Recommended or Open.

## Problem, vision and goals

**Problem.** Running even one creator account well takes daily research, scripting, visuals, posting, replies and analysis. Running three distinct brands on two platforms by hand is a full-time team's job, and Dev is one person.

**Vision.** Discharge behaves like a small marketing company made of AI agents. It researches demand, plans, writes, produces visuals, gets Dev's approval, publishes through official APIs, measures what happened, and feeds the lessons into tomorrow's plan. Dev acts as owner and approver, not as producer.

### Goals (Confirmed)

1. Run all three brands in parallel from launch on one shared engine, with brand voice, memory, accounts and goals kept separate.
2. Publish 2 to 3 Instagram pieces per account per day (4 to 6 total) and 1 X post per day.
3. Earn revenue: Amazon India affiliate commissions (Brand A) and digital products or courses (Brand B).
4. Grow the X account toward 1,000, then 5,000, then 10,000 followers (Brand C).
5. Keep Dev's time to about 15 to 30 minutes a day plus about 30 minutes a week.
6. Never fabricate claims, results, reviews, product use or build progress.

### Goals for the system (Recommended)

- Keep running costs low, using free and open-source creative tools wherever quality allows.
- Make every output traceable: who made it, from what sources, who approved it.
- Let Dev expand automation gradually, one narrow permission at a time.

### Non-goals for v1

- Running accounts for outside clients (agency work).
- Paid ads and boosted posts.
- Platforms other than Instagram and X (YouTube Shorts, TikTok, Threads can come later).
- Fully autonomous publishing on day one.
- Automated DMs, follow/unfollow, engagement pods or any growth tactic that breaks platform rules.
- Building Dev's own course or product (the system can help plan it, but building it is separate work).

## The three brands

The three brands are separate businesses that share one engine. They never share a voice, a persona, memory of past posts, or credentials. Shared research (for example a trend report on AI tools) can feed more than one brand, but each brand decides on its own what to do with it.

|  | Brand A: India beauty and fashion | Brand B: International digital business and tech | Brand C: Build in public |
| --- | --- | --- | --- |
| Platform | Instagram (Business or Creator account) | Instagram (Business or Creator account) | X |
| Who posts | AI-generated female persona | AI-generated female persona | Dev, in his own voice (Open: confirm) |
| Audience | Indian consumers interested in beauty, skincare, grooming, fashion, accessories, styling | Global, English-speaking (Open: priority countries) people interested in AI, automation, digital business | Builders, indie hackers, AI and SaaS people |
| Content pillars | Beauty, skincare, grooming, fashion, accessories, styling | \~80% professional (AI tools, automation, digital products, business systems, coding agents) and \~20% lifestyle (workspace, routines, self-care) | 30% apps/SaaS/progress, 25% AI tools and automation, 20% product building and tech, 15% business and growth, 10% creator economy and personal |
| Money | Amazon Associates India affiliate links; brand collaborations later | Digital products and courses (Open: own vs affiliate) via Gumroad or Lemon Squeezy | None direct; audience, network, opportunities |
| Main goal | Trusted discovery personality, affiliate clicks and commissions | Recognisable educator, leads and product sales | 1k, then 5k, then 10k followers |
| Starting series (examples) | Affordable Finds, Beauty Product Breakdown, One Item Multiple Looks | AI Tools Worth Understanding, Automation of the Week, Practical AI Workflow Breakdown | What I Built Today, Weekly Build Log, Feature Trade-off, Lesson from a Mistake |

### Brand rules (Confirmed)

- **Brand A** must feel like a creator with taste, not a product catalogue. Products are woven into useful content. No skincare diagnosis or medical claims. The persona never claims to have personally used a product.
- **Brand B** builds authority before selling. The persona never claims to have built a business, earned money or used a tool unless that is true and framed honestly. Demos and simulations are labelled.
- **Brand C** documents only real work. The system may sharpen wording but never invents releases, users, revenue, screenshots or progress. If an update lacks evidence, the system asks Dev.

### Persona details still to define (Open)

For both AI influencers: name, age presentation, look and reference images, personality, language mix (for Brand A: English, Hindi or Hinglish), posting persona backstory, and handle. The Brand Architect agent drafts these as persona sheets for Dev to approve during setup.

## Daily cadence and content mix

Discharge publishes 5 to 7 items a day: 2 to 3 on each Instagram account and 1 on X (Confirmed). That is about 35 to 49 items a week, or 150 to 210 a month, each of which Dev approves.

| Brand | Items per day | Formats | Suggested daily slots (IST) |
| --- | --- | --- | --- |
| A: India beauty and fashion | 2 to 3 | Reels, carousels, single images; Stories optional | 1 PM, 7 PM, 9:30 PM (Recommended; tune from Insights) |
| B: International tech | 2 to 3 | Reels, carousels, single images | Set by target time zone, e.g. 8 AM and 6 PM US Eastern (Recommended) |
| C: Build in public | 1 | Text post, sometimes with screenshot or short thread | One fixed slot when Dev's audience is online (Recommended) |

### Recommended weekly format mix per Instagram account

Assuming 2.5 items a day (about 17 a week): roughly 7 Reels, 7 carousels and 3 single images. Reels are the most expensive to make (video generation on a GPU), so the mix can shift toward carousels when GPU time is short. Analytics will rebalance it after the first 4 weeks.

### Content purpose mix (Recommended starting point)

Every item gets one primary purpose from the blueprint's taxonomy: discovery, education, entertainment, relationship, trust, conversion or retention. As a starting rule, no more than about 1 in 4 items on Brand A and 1 in 5 on Brand B should be conversion (selling) posts. The rest build attention and trust.

### Production buffer

To survive a missed approval session or a GPU outage, the system keeps a buffer of at least 2 days of approved, scheduled content per brand (Recommended). Brand C cannot be buffered as far ahead because it depends on Dev's real progress, so it keeps 2 to 3 evergreen posts (lessons, opinions, tool notes) ready as fallbacks.

## The 17-agent team

The team is the blueprint's 17 roles (Confirmed). In software, an agent is not a separate always-on program. It is a role definition (instructions, allowed tools, allowed data, output format) that the worker runs when a task for that role is in the queue (Recommended). This keeps cost proportional to work done.

| ID | Agent | What it does every day | Model tier (Recommended) |
| --- | --- | --- | --- |
| 00 | Chief Marketing Officer | Sets weekly priorities across brands, reviews reports, decides scale / stop / test | Top (Opus) |
| 01 | Marketing Operations Director | Turns priorities into tasks, routes them, tracks blockers and deadlines, builds the daily approval queue | Mid (Sonnet) |
| 02 | India Influencer Director | Owns Brand A plan and calendar, first-line review of Brand A items | Mid |
| 03 | International Influencer Director | Owns Brand B plan, guards the 80/20 mix, first-line review | Mid |
| 04 | X Growth Director | Owns Brand C plan and pillar mix, first-line review | Mid |
| 05 | Consumer and Market Intelligence | Trend, competitor and audience research with sources and dates | Mid, with web search |
| 06 | Brand Architect | Keeps persona sheets, voice guides, visual specs; audits consistency | Top (rare runs) |
| 07 | Content Strategist | Weekly calendars, series, format and purpose mix | Mid |
| 08 | Creative Director | Hooks, angles, storyboards, concept variants | Mid |
| 09 | Copywriting Specialist | Reel scripts, carousel text, captions, X posts | Mid |
| 10 | Visual Production Specialist | Turns briefs into image and video prompts, runs the generation pipeline, checks face consistency | Mid + GPU pipeline |
| 11 | Distribution and Community | Formats and schedules approved items, drafts comment replies | Low (Haiku) |
| 12 | Analytics and Experimentation | Pulls metrics, writes weekly and monthly reports, designs tests | Mid |
| 13 | Compliance and Quality | Checks claims, affiliate and AI disclosures, platform rules, quality; pass / fix / reject | Mid (never skipped) |
| 14 | Affiliate Commerce Researcher | Shortlists Amazon India products, records price and availability with dates, makes tagged links | Mid |
| 15 | Digital Product and Funnel Strategist | Offer research, lead magnets, landing-page and funnel plans for Brand B | Top (rare runs) |
| 16 | Build-in-Public Editor | Turns Dev's real notes, commits and screenshots into X drafts; asks when evidence is missing | Mid |

Low-cost jobs such as tagging, formatting, classifying comments and checking caption length run on the low tier. Strategy and brand-identity work runs on the top tier, but rarely (weekly or on demand).

### How agents hand work to each other

- Agents never call each other directly. Each one reads a task from the queue, writes its output to the database, and creates the next task (Recommended). This makes every step visible, retryable and auditable.
- Every output carries: brand, task ID, agent ID, sources used, confidence, and a status.
- An agent only sees the memory and tools of the brand it is working on. Shared research is read-only to division work.
- If an agent is missing a fact (price, a project detail, a source), it marks the task "needs input" and the question goes to the approval queue instead of guessing.

### Suggested build order

The blueprint suggests starting with roles 00 to 09, then 10, 12, 13, then 11, 14, 15, 16. Because all three brands launch together and every item needs visuals and compliance, this PRD recommends a lean v1 that covers every step of the daily pipeline from day one: 01, 02 to 04, 05, 07, 09, 10, 13, 14, 16 plus 11 for scheduling. The CMO, Brand Architect, Analytics and Funnel roles can start as weekly jobs.

## Approval model and Dev's role

Nothing goes public and no money moves without Dev's approval in v1 (Confirmed). Agents work freely on research, drafts and assets; Dev decides at one gate, the approval queue.

&#91;embedded content: daily content loop · 2 gates\]

Every item loops back to production until it passes both gates; a rejected item is dropped and its reason goes to the learning log.

### Permission levels

| Level | Who decides | Examples |
| --- | --- | --- |
| 1. Prepare | Agents alone | Research, ideas, drafts, image and video generation, reports |
| 2. Internal review | Division director agent + Compliance agent | Calendars, product shortlists, final drafts |
| 3. Owner approval | Dev, in the queue | Every post, every affiliate link, every public claim, replies to sensitive comments, offers and prices |
| 4. Restricted | Dev, outside the system | Spending money, brand deals and contracts, account and password changes, anything legal |

### What Dev does

| When | Time | Task |
| --- | --- | --- |
| Once, at setup | 1 to 3 days | Create accounts, connect APIs, approve persona sheets and reference faces, approve brand books, set budgets |
| Daily | 15 to 30 min | Clear the approval queue on the phone: about 5 to 7 items plus any flagged replies or questions. Send Brand C progress notes (a voice note, a few bullets, or let the system read commits) |
| Weekly | about 30 min | Read the weekly report per brand, approve next week's plan and any experiments |
| As needed | varies | Brand deals, spend, sensitive replies, anything the system escalates |

### The approval queue (requirements)

- Each card shows the finished asset exactly as it will appear (video or slides, caption, hashtags, link, disclosure labels), the brand, the scheduled time, the compliance result and the sources behind any claim.
- Actions: **Approve**, **Approve with edit** (edit the caption inline), **Regenerate** (with a short note, e.g. "face looks off"), **Reject** (with a reason that goes into the learning log).
- Bulk approve per brand for items that passed compliance with no flags.
- Works well on a phone. Telegram sends one alert when the day's queue is ready and another if a scheduled slot is at risk.
- If an item is not approved by its slot, it is not posted. The slot is filled from the approved buffer or left empty. Nothing auto-posts by default.

### Graduated autonomy (later)

After about 4 to 8 weeks with low rejection rates, Dev can switch on auto-publish for narrow, low-risk categories (for example Brand B educational carousels with no links and no claims). Each permission is per brand and per content type, logged, and can be turned off with one tap. Commercial posts, affiliate links and anything flagged by compliance always need approval.

## Functional requirements

Priorities: **P0** = needed for launch, **P1** = within the first 2 months, **P2** = later.

### FR-1 Brand workspaces

- P0: Store three brands, each with its own persona sheet, voice guide, visual spec, content pillars and mix, banned topics, disclosure rules, social accounts and goals.
- P0: Every task, asset, post and metric belongs to exactly one brand (or to Shared). Agents working on one brand cannot read another brand's private memory.
- P1: Changing a brand guide creates a new version and needs Dev's approval; older posts keep a link to the version they used.

### FR-2 Planning

- P0: Each Sunday, generate a 7-day calendar per brand that meets the daily volume and the pillar and purpose mix. Dev approves it in the weekly review.
- P0: Each day, turn the next day's calendar slots into content briefs (the blueprint's brief template) at least 24 hours before the slot.
- P1: Score ideas with the blueprint's 100-point model (relevance 25, demand 20, hook 15, value 15, brand fit 15, business 10) and keep a ranked backlog.

### FR-3 Research

- P0: Market research with web search, saving each source with URL and access date. Time-sensitive findings carry a review date.
- P0 (Brand A): Product shortlists from Amazon India with title, price, rating and availability captured with a timestamp, and rechecked within 24 hours of publishing.
- P1: Competitor and trend tracking per brand, refreshed weekly.

### FR-4 Writing

- P0: Reel scripts with on-screen text and voiceover lines, carousel slide text, captions with hashtags, X posts.
- P0: Each draft lists the claims it makes and the source for each claim. Unsupported claims fail compliance.
- P1: Two hook variants per Reel for testing.

### FR-5 Visual production

- P0: Generate on-brand images of each persona with a consistent face, body and style across posts.
- P0: Generate carousels (1080x1350) by placing text on templates per brand.
- P0: Generate Reels (1080x1920, 9:16, about 7 to 30 seconds) from image-to-video clips, voiceover, captions burned in and music from a licensed library.
- P0: Automatic quality checks: face similarity to the reference above a threshold, no extra fingers or garbled text, correct size and length. Failures regenerate up to 3 times, then go to Dev flagged.
- P1: Product images in Brand A posts come from the product listing or are clearly styled as illustrative; the persona is never shown as using a specific real product as if it were real.

### FR-6 Compliance gate

- P0: Every item passes an automated compliance review before reaching Dev: affiliate disclosure present, AI disclosure applied, no medical or earnings claims, no fabricated experience, brand-safe, platform rules.
- P0: Results are pass, fix (sent back with notes) or reject. Dev sees the result on each card.

### FR-7 Approval

- P0: As described in the approval section: phone-friendly queue, approve, edit, regenerate, reject, bulk approve, Telegram alert.
- P0: Full audit log of who approved what and when.

### FR-8 Publishing

- P0: Publish approved items at their slot via the Instagram API (Reels, carousels, images) and X API (posts). Store the returned post ID and permalink.
- P0: Retry failed publishes with backoff; after 3 failures, alert Dev with the error.
- P0: Respect each platform's limits and add AI labels where the API or app allows. Where the API cannot set a label (for example Instagram's AI label toggle), document the manual step or a profile-level label.
- P2: Auto-publish for categories Dev has unlocked.

### FR-9 Engagement

- P1: Pull new comments on each brand's posts, classify them (question, praise, spam, complaint, sensitive) and draft replies for routine ones into the queue.
- P2: Auto-reply to simple, safe comments if Dev unlocks it. No automated DMs.

### FR-10 Brand C input

- P0: Dev can send progress via Telegram (text or voice note) or the dashboard; optionally connect GitHub so the system reads commit messages and release notes from chosen repositories.
- P0: The Build-in-Public Editor drafts only from these real inputs and asks a question when evidence is missing.

### FR-11 Analytics and learning

- P0: Pull per-post metrics 24 hours and 7 days after publishing (reach, views, saves, shares, likes, comments, profile visits, follows where available; impressions and engagements for X).
- P0 (Brand A): Import Amazon Associates clicks, orders and earnings (report download or manual CSV upload), matched to posts through tracking IDs.
- P1 (Brand B): Import sales and leads from Gumroad or Lemon Squeezy and link clicks.
- P0: Weekly report per brand: top and bottom posts, what to keep doing, one or two experiments to run.
- P1: A learning log that planning agents read before making next week's calendar.

### FR-12 Operations

- P0: Daily cost tracking (LLM tokens, GPU minutes, X API spend) with a monthly cap that pauses non-essential work when reached.
- P0: Secrets live in the host's environment variables or a secret store, never in prompts, memory or the database.
- P1: Health page showing stuck tasks, failed jobs and queue size.

## Architecture and recommended stack

The recommended design is one Python worker that pulls tasks from a Postgres queue and runs the matching agent, a separate GPU box for images and video, and a Next.js dashboard for approvals. Everything below is Recommended; Dev has not chosen any of it yet.

### Components

1. **Scheduler (cron).** Creates the recurring tasks: weekly plan on Sunday, daily briefs, publish jobs at each slot, metrics pulls, weekly reports.
2. **Task queue (Postgres table).** One row per task with brand, agent, input, status, attempts and result. Workers claim tasks with `SELECT ... FOR UPDATE SKIP LOCKED`, so no extra queue service is needed.
3. **Agent worker (Python, Claude Agent SDK).** Loads the role definition for the task's agent, gives it only that brand's memory and the tools the role allows, runs it, saves the output and creates follow-up tasks.
4. **Creative service (GPU).** ComfyUI running saved workflows for persona images, carousels and Reels, called over its HTTP API. Results go to object storage.
5. **Database and storage (Supabase).** Postgres for all records, pgvector for brand memory search, Storage for images and videos (also gives the public URLs Instagram needs to fetch media).
6. **Approval dashboard (Next.js).** Phone-friendly queue, calendar, brand views, reports, settings, cost meter.
7. **Publisher.** Part of the worker; calls the Instagram and X APIs at each slot.
8. **Alerts (Telegram bot).** Queue ready, failures, escalations; also receives Dev's Brand C notes.

### Stack choices with alternatives

| Layer | Recommended default | Why | Alternatives |
| --- | --- | --- | --- |
| Agent runtime | Claude Agent SDK (Python) | Built-in tool use, subagents, web search; one provider to manage | LangGraph, CrewAI, plain Anthropic API with a custom loop |
| Models | Opus 5.5 for strategy, Sonnet 5.5 for writing and reviews, Haiku 5.5 for cheap tasks | Cost matched to difficulty | Any mix; open models via OpenRouter for low-risk tasks |
| Queue | Postgres table + worker | No extra service; transactional with the data | Redis + RQ/Celery, n8n, Temporal |
| Database, vectors, files | Supabase (free tier to start) | Postgres + pgvector + Storage + auth in one | Neon + Cloudflare R2, self-hosted Postgres |
| Hosting | Render: background worker + cron jobs | Simple deploys, cron built in | Railway, Fly.io, a small VPS (Hetzner) |
| Dashboard | Next.js on Vercel or Render | Fast to build, works on phones | Retool, a Telegram-only approval flow (cheapest), Streamlit |
| GPU | Dev's own GPU if 12 to 16 GB+ VRAM; otherwise a rented GPU by the hour | Free if owned; cheap if rented only for batch runs | Free Colab or Kaggle notebooks (limited hours, not reliable for daily output) |
| Publishing | Official Instagram API and X API | Only allowed way to automate | Buffer or Later via their API (paid, but simpler) |
| Commerce | Amazon Associates India; Gumroad or Lemon Squeezy | Already in the plan | Razorpay or Instamojo for Indian buyers, Stan, Payhip |
| Alerts | Telegram bot | Free, instant, can receive voice notes | WhatsApp Business API (paid), email |

### Key design rules

- **Batch the GPU.** Generate the next day's visuals in one nightly batch (about 15 to 21 assets), so a rented GPU only runs 1 to 3 hours a day.
- **Idempotent publishing.** Each publish job records the platform post ID; a retry never double-posts.
- **Brand isolation in code.** Every query is filtered by brand ID; memory search only returns that brand's rows plus shared research.
- **Least privilege.** API tokens stay in environment variables on the worker. Agents call a publish tool, they never see a token.

## Free creative pipeline

Dev wants free tools instead of Higgsfield (Confirmed). The pipeline below uses only open models whose licences allow commercial use, run in ComfyUI. The software is free; the cost is GPU time. One important finding: the popular face-copying tools (InstantID, PuLID, IP-Adapter-FaceID) depend on InsightFace face models that are licensed for non-commercial use only, so this PRD recommends a per-persona LoRA for face consistency instead.

### Models (Recommended, licences checked December 2026)

| Job | Recommended | Licence | VRAM (approx.) | Notes |
| --- | --- | --- | --- | --- |
| Persona images | [Z-Image Turbo](https://invideo.io/blog/open-source-image-models-licenses/) or [Qwen-Image](https://invideo.io/blog/open-source-image-models-licenses/) | Apache 2.0 | 16 GB | Strong photorealism, good text rendering (Qwen) |
| Low-VRAM images | [FLUX.1 schnell](https://invideo.io/blog/open-source-image-models-licenses/) or FLUX.2 klein-4B | Apache 2.0 | 12 GB (quantised) | Avoid FLUX.1 dev, FLUX.2 dev and klein-9B: non-commercial licence |
| Face consistency | Per-persona LoRA trained on 20 to 40 approved reference images of each persona | Own weights | 16 to 24 GB to train | Avoid InstantID, PuLID, IP-Adapter-FaceID unless an InsightFace commercial licence is bought ([discussion](https://huggingface.co/InstantX/InstantID/discussions/2), [discussion](https://huggingface.co/h94/IP-Adapter-FaceID/discussions/77)) |
| Image editing (outfits, backgrounds) | Qwen-Image-Edit | Apache 2.0 | 16 to 24 GB | Swap outfit or scene while keeping the face |
| Image-to-video for Reels | [Wan 2.2 TI2V-5B](https://magichour.ai/blog/ltx-2-3-vs-wan-2-2) | Apache 2.0 | 24 GB | Clips of about 5 seconds, stitched |
| Faster video | [LTX-2.3](https://huggingface.co/Lightricks/LTX-2.3/blob/main/LICENSE) | LTX-2 Community Licence: free unless annual revenue is $10M or more | 32 GB | About 6x faster than Wan 2.2 in tests; bars building a competing product |
| Voiceover | Kokoro-82M | Apache 2.0 | CPU is fine | English voices; check Hindi quality for Brand A, Piper as fallback |
| Subtitles timing | Whisper | MIT | CPU or small GPU | Burned-in captions on Reels |
| Assembly | FFmpeg + per-brand templates | LGPL/GPL | CPU | Text overlays, carousel layouts, music, transitions |
| Music | Royalty-free library with commercial licence | Per track | none | Instagram's in-app trending audio cannot be added through the API |

FaceFusion (face swap) is not needed if the LoRA works and is not recommended as a default. Licences change; Compliance re-checks each model card before launch.

### Pipeline per item

1. Visual Production agent writes the shot list and prompts from the approved brief.
2. ComfyUI renders persona images with the brand's LoRA (4 candidates per shot).
3. Auto-check: face similarity to the reference set, hands and text artefacts, framing. Best candidate kept.
4. Carousels: text placed on brand templates. Reels: 2 to 5 image-to-video clips, voiceover, captions, music, assembled with FFmpeg.
5. AI-disclosure text added to caption; asset uploaded to storage with a public URL.

### GPU options

| Option | Cost | Fit |
| --- | --- | --- |
| Dev's own PC with a 16 to 24 GB card | Electricity only | Best if available; must be on during the nightly batch |
| Rented GPU by the hour (RunPod, Vast.ai, similar) | Roughly $0.40 to $1.00 per hour for a 24 to 48 GB card (approximate, check current prices) | Good: 1 to 3 hours a night is about $15 to $90 a month |
| Free Colab or Kaggle | $0 | Fine for experiments and LoRA training; too limited and unreliable for 4 to 6 items every day |

### Quality bar

The hardest part of an AI influencer is looking like the same person every day. Before launch, each persona needs a 30-image test set that Dev approves for face, body, skin tone and style consistency. Reels from open video models can show artefacts in hands, faces and fast motion; the recommended Reel style uses short, slow camera moves on strong images rather than complex action.

## Data model

Every record has an ID, a brand ID (or "shared"), created and updated times, a status and an owner (agent or Dev). Core tables (Recommended):

| Table | Holds | Key fields |
| --- | --- | --- |
| brands | The three brands | name, platform, persona\_sheet, voice\_guide, visual\_spec, pillars and mix, disclosure\_rules, goals, guide\_version |
| accounts | Linked social and commerce accounts | brand\_id, platform, handle, token reference (not the token), status |
| agents | The 17 role definitions | role\_id, instructions, allowed\_tools, model\_tier, version |
| tasks | The work queue | brand\_id, agent\_id, type, input, output, status (queued, running, needs\_input, done, failed), attempts, parent\_task\_id, due\_at |
| calendar\_slots | Planned publishing slots | brand\_id, platform, scheduled\_at, format, pillar, purpose, content\_id |
| content\_items | One post from idea to published | brand\_id, brief, script, caption, hashtags, claims, sources, disclosures, status (idea, briefed, drafting, in\_review, awaiting\_approval, approved, scheduled, published, rejected) |
| assets | Images, videos, slides | content\_id, type, storage\_url, model\_used, seed, face\_score, version |
| reviews | Compliance and Dev decisions | content\_id, reviewer (agent 13 or Dev), result, notes, decided\_at |
| publications | What actually went out | content\_id, platform\_post\_id, permalink, published\_at, error |
| metrics | Performance snapshots | publication\_id, captured\_at, window (24h, 7d), reach, views, saves, shares, likes, comments, follows, clicks |
| products | Brand A Amazon products | asin, title, price, rating, availability, checked\_at, tracking\_id, link |
| offers | Brand B products and courses | name, type (own or affiliate), price, store, url, status |
| revenue\_events | Commissions and sales (aggregates) | brand\_id, source, date, amount, currency, linked content where known |
| research\_sources | Evidence | url, title, accessed\_at, review\_by, summary |
| memory | Searchable brand knowledge (pgvector) | brand\_id, kind (fact, lesson, decision), text, embedding, expires\_at |
| experiments | Tests and results | brand\_id, hypothesis, variable, metric, window, result |
| permissions | What may auto-run | brand\_id, content\_type, action, enabled\_by, enabled\_at |
| costs | Spend tracking | date, category (llm, gpu, x\_api), amount |
| audit\_log | Every external action | actor, action, target, timestamp |

Personal data is kept to a minimum: comment text is stored only while a reply is pending, and no buyer emails are copied out of Gumroad or Lemon Squeezy unless Dev chooses an email tool.

## Platform APIs, limits and pricing

Both platforms' official APIs comfortably cover the planned volume. Instagram publishing is free; X now bills per request, which at 1 post a day costs well under $10 a month. Checked 3 December 2026.

| Item | Instagram API (Meta) | X API |
| --- | --- | --- |
| Account needed | Instagram professional account (Business or Creator), linked to a Meta app ([docs](https://developers.facebook.com/docs/instagram-platform/content-publishing/)) | Developer account with prepaid credits ([pricing](https://docs.x.com/x-api/getting-started/pricing)) |
| Price | Free | Pay per use, no subscription. Create a post: $0.015; create a post containing a URL: $0.20; read a post: $0.005; read your own data: $0.001 |
| Volume limit | 100 API-published posts per account per rolling 24 hours (one section of the same page still says 50); a carousel counts as 1 | Pay-per-use capped at 3 million post reads a month |
| Planned use | 2 to 3 posts per account per day | 1 post a day, plus reading own metrics |
| Formats | Reels, carousels (up to 10 items), single images, Stories | Text, images, threads |
| Media rules | Media must be at a public URL when publishing; JPEG is the only image format | Media uploaded through the API |
| Not supported by API | Shopping tags, branded-content tags, filters, in-app trending music | n/a |
| Estimated monthly cost | $0 | About $0.50 if posts have no links; about $6 if every post has a link; plus a few dollars of metric reads |

### Implications for the design

- Supabase Storage (or any public bucket) is required because Instagram fetches media by URL.
- On X, put links in a reply or in the bio rather than in the main post when possible: it is 13x cheaper per post and X tends to show link posts less.
- Branded-content ("Paid partnership") tags cannot be set by API. Brand deals on Brand A will need Dev to add the tag in the app or post those items manually.
- The Meta app needs the content publishing permission. For accounts Dev owns and administers, the app can run in development mode with Dev's own accounts as testers; confirm whether full app review is needed during setup (Open).
- Amazon Associates India has no simple public reporting API for small accounts; plan on Dev downloading the earnings report weekly and uploading it, rather than the system scraping the dashboard. Use one tracking ID per brand and per campaign to attribute sales.

## Metrics and success criteria

Success is measured per brand, never as one combined follower number. Targets below are starting proposals; real targets are set after 4 weeks of baseline data (Recommended).

### System health (all brands)

| Metric | Target |
| --- | --- |
| Scheduled slots actually published | 95% or more |
| Items approved without edits | 70% or more by week 4 |
| Items rejected by Dev | under 15% by week 4 |
| Dev's daily review time | 30 minutes or less |
| Items that failed to publish and were not recovered | under 2% |
| Fabricated claim or missing disclosure found after publishing | 0 |
| Monthly running cost | within the budget Dev sets (Open) |

### Brand scorecards

| Brand A: India beauty | Brand B: International tech | Brand C: Build in public |
| --- | --- | --- |
| Reach and non-follower reach | Reach, views, watch time | Impressions |
| Saves and shares per post | Saves and shares | Replies, reposts, bookmarks |
| Profile visits and follows | Profile visits and follows | Profile visits and follows |
| Affiliate clicks | Link clicks, landing-page visits | Profile-visit-to-follow rate |
| Orders and commission (INR) | Leads, sales, revenue (USD) | Followers: 1k, then 5k, then 10k |
| Brand enquiries | Offer conversion rate | Inbound opportunities |

### Launch acceptance tests (from the blueprint)

1. A 7-day Brand A campaign with product shortlist, evidence, disclosures, scripts, visuals and approval.
2. A 5 to 7 piece Brand B educational series with an offer path.
3. A real changelog turned into an X post and thread without added claims.
4. Missing product data is flagged, not invented.
5. Publishing stops and waits for approval.
6. Changing one brand's voice guide does not affect the other two.
7. A failed agent or publish job retries, escalates and can be fixed by hand.
8. A report built from partial data shows gaps instead of made-up numbers.
9. (New) Three full days of running all three brands at full volume with no missed slots and under 30 minutes a day of Dev's time.

## Risks, compliance and mitigations

The biggest risks are an Instagram account being restricted for undisclosed AI content or automation patterns, and a missing affiliate or AI disclosure. Both are handled by labelling every AI persona post and passing every item through the compliance gate. This is not legal advice; Dev should confirm rules for India and the target countries before launch.

### Disclosure rules to build in

| Rule | What it says | Status | What Discharge does |
| --- | --- | --- | --- |
| Instagram AI labels ([Hootsuite summary](https://blog.hootsuite.com/ai-disclosure-policy-for-instagram/)) | Realistic AI video or audio needs the "AI info" label; accounts built around an AI-generated person should switch on the "AI-generated profile" label; unlabelled AI profiles may stop being recommended | Platform policy, in force (secondary source; confirm in Instagram help) | Turn on the AI-generated profile label on both persona accounts; state "AI-generated creator" in the bio; add an AI line to every caption |
| ASCI draft AI guidelines, India ([draft PDF](https://www.ascionline.in/wp-content/uploads/2026/05/AI-Draft-Guidelines-1.pdf)) | Virtual influencers are "medium risk, labelling required"; labels like "Video created using AI"; paid AI suggestions labelled "sponsored by" | Draft (consultation closed June 2026); check whether it is final | Brand A carries an AI label on every post and a paid label on brand deals |
| ASCI influencer guidelines ([PDF](https://www.ascionline.in/social/wp-content/uploads/2025/04/ASCI-Influencer-Guidelines.pdf)) | Material connections (including affiliate commissions) must be disclosed clearly and upfront | In force | Affiliate disclosure in the first lines of the caption and on screen in Reels |
| Amazon Associates India ([agreement](https://affiliate-program.amazon.in/gp/associates/agreement)) | Associates must disclose that they earn from qualifying purchases | In force; confirm exact wording | Standard disclosure line added to every Brand A post with a link |
| US FTC and EU rules (for Brand B audiences) | Clear disclosure of affiliate links and sponsorships; EU AI Act transparency duties for AI-generated realistic content | In force; confirm scope | Same label set as Brand A, in English |

### Risk register

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Instagram restricts or bans a persona account | Medium | High | Labels on, official API only, no follow/unfollow or DM automation, warm up new accounts with lower volume for 2 to 3 weeks, keep a backup of all assets |
| X restricts the account | Low | Medium | Official API, 1 post a day, no automated replies or likes |
| Persona face drifts and audience notices | High at start | Medium | Per-persona LoRA, face-similarity check, Dev approves every image |
| Low-quality or repetitive AI content, no growth | Medium | High | Research-led briefs, idea scoring, weekly learning loop, buffer of strong evergreen posts |
| Fabricated claims (product results, earnings, build progress) | Medium | High | Claims list with sources on every draft, compliance gate, Dev approval, Build-in-Public only from real inputs |
| Skincare or health claims | Medium | High | Banned-claims list for Brand A; no before/after; no medical advice |
| Model licence problems | Low | High | Apache 2.0 models by default; Compliance re-checks model cards before launch |
| Using real people's faces | Low | High | Persona faces are generated, never copied from a real person; no celebrity look-alikes |
| Approval bottleneck (Dev busy) | High | Medium | 2-day buffer, bulk approve, later auto-publish for low-risk types |
| Cost overrun (LLM or GPU) | Medium | Medium | Daily cost tracking, monthly cap, cheap model tier for routine work |
| Credential leak | Low | High | Tokens only in environment variables, agents never see them, 2FA on all accounts |
| Amazon Associates account closed for no qualifying sales | Medium | Medium | Amazon may close new accounts that make no qualifying sales within a set period; confirm the current rule for India and launch Brand A affiliate content early |
| Low trust in AI influencers | Medium | Medium | Be openly AI; lean into usefulness and personality rather than pretending to be human |

### Correction process

If something wrong is published: stop any reuse, alert Dev, keep the original for the record, propose a fix (edit caption, delete, or post a correction), act only after Dev approves, and add the cause to the compliance checklist.

## Costs, phases and milestones

Running all three brands at full volume should cost roughly $40 to $280 a month, depending mostly on GPU choice and how much the top-tier model is used. These are approximate estimates to be replaced by real numbers after the first month.

| Item | Low (approx.) | High (approx.) | Notes |
| --- | --- | --- | --- |
| Claude API (all agents) | $30 | $150 | About 6 items a day with several agent steps each; most work on the mid and low tiers; check current per-token prices |
| GPU for images and video | $0 (own GPU) | $90 (rented, 1 to 3 h a night) | Plus a one-time few dollars to train 2 LoRAs |
| Render worker and cron | $7 | $25 | Smallest paid worker is enough to start |
| Supabase | $0 (free tier) | $25 (Pro) | Video storage grows fast; delete raw renders after 30 days |
| X API | $1 | $10 | See the platform section |
| Dashboard hosting, domain | $0 | $10 | Vercel or Render free tier |
| **Total** | **about $40** | **about $280** | Excludes Dev's time, music licences, and paid tools Dev may add |

### Phases

1. **Phase 0, Foundations (week 1 to 2).** Dev decides the open questions marked "before build". Create and verify the three accounts and developer apps. Brand Architect drafts persona sheets and brand books; Dev approves. Generate and approve reference faces; train one LoRA per persona. **Gate:** 30 consistent images per persona approved.
2. **Phase 1, Core engine (week 2 to 4).** Database, task queue, worker, role definitions for the lean v1 agents, compliance gate, approval dashboard, Telegram alerts. **Gate:** one item per brand goes from brief to approved package with a full audit trail.
3. **Phase 2, Creative pipeline (week 3 to 5).** ComfyUI workflows for images, carousels and Reels; nightly batch; auto quality checks. **Gate:** a full day's 7 items produced overnight that Dev would publish.
4. **Phase 3, Publishing and dry run (week 5 to 6).** Instagram and X publishing, retries, cost tracking. Three days at full volume with publishing pointed at private test accounts or held. **Gate:** acceptance tests pass.
5. **Phase 4, Launch (week 6 to 7).** All three brands go live together at a lower warm-up volume (1 to 2 items per Instagram account a day) for 2 to 3 weeks, then full volume. **Gate:** no account warnings, 95% of slots published.
6. **Phase 5, Learn and grow (week 8 onward).** Metrics import, weekly reports, experiments, comment reply drafts, Brand B offer funnel, Amazon reports. **Gate:** first weekly report per brand with real data.
7. **Phase 6, Graduated autonomy (month 3 onward).** Dev unlocks auto-publish for low-risk categories; add the remaining agents as full roles; consider new platforms.

The timeline assumes one developer (Dev, or Claude building with Dev) working part-time; it is an estimate, not a commitment.

## Open questions and decisions for Dev

Nothing below blocks writing the PRD, but the first group blocks building. Each has a recommended answer so Dev can simply accept or change it.

### Before build

| # | Decision | Recommended default |
| --- | --- | --- |
| 1 | Monthly budget cap for running costs | Start at $100 a month, review after month 1 |
| 2 | GPU: own PC, rented by the hour, or free notebooks | Own GPU if 16 GB+ VRAM; otherwise rented GPU for the nightly batch |
| 3 | Is the daily volume 2 to 3 per Instagram account (4 to 6 total)? | Yes, as stated in chat; confirm |
| 4 | Start at full volume or warm up for 2 to 3 weeks | Warm up, to protect new accounts |
| 5 | Brand C voice: Dev's personal account or a brand account | Dev's personal voice (build in public works best as a real person) |
| 6 | Brand A language: English, Hindi or Hinglish | Hinglish captions, English on-screen text |
| 7 | Brand B target countries and time zone | US, UK, India English-speaking audience; schedule for US Eastern |
| 8 | Persona names, looks, personalities | Brand Architect drafts 3 options per persona; Dev picks |
| 9 | Stack: accept the recommended defaults? | Yes for v1; all parts are swappable |
| 10 | Approval tool: full dashboard or Telegram-only to start | Telegram-only approval for the first 2 weeks, dashboard after |
| 11 | New Instagram and X accounts or existing ones | New Instagram accounts for both personas; Dev's existing X account for Brand C |

### Before monetisation

| # | Decision | Recommended default |
| --- | --- | --- |
| 12 | Brand B first offer: affiliate products, Dev's own product, or both | Start with 1 to 2 affiliate offers and a free lead magnet; build an own product once the audience shows demand |
| 13 | Store and payments for Brand B | Lemon Squeezy (handles global tax) or Gumroad |
| 14 | Email list for Brand B | Yes, a free-tier email tool; adds a lead-magnet step |
| 15 | Brand A brand collaborations: when to start | After about 5,000 engaged followers and a media kit |
| 16 | Do Brand A posts show products in persona photos or only product images? | Product images plus styled persona shots, never implying the persona used the item |

### Later

| # | Decision | Recommended default |
| --- | --- | --- |
| 17 | Which content types may auto-publish | Review after 4 to 8 weeks of data |
| 18 | Auto-reply to comments | Drafts only until month 3 |
| 19 | Add platforms (YouTube Shorts, Threads, TikTok) | Repurpose Reels to Shorts in month 3 if capacity allows |
| 20 | Connect GitHub for Brand C progress | Yes, read-only, for repositories Dev chooses |

### To verify before launch

- [ ] Whether ASCI's AI labelling guidelines are final and their exact label wording.
- [ ] Instagram's AI label rules in the official help centre, and whether the API can set the label.
- [ ] Instagram's publishing limit (the docs page shows both 100 and 50 per 24 hours).
- [ ] Amazon Associates India disclosure wording and the rule for new accounts with no sales.
- [ ] Current Claude API prices for the chosen models.
- [ ] Model cards for every open model used, at the version actually downloaded.
- [ ] Whether Meta app review is needed for publishing to Dev's own accounts.

## Sources

Checked 3 December 2026: [X API pricing](https://docs.x.com/x-api/getting-started/pricing), [X billing and caps](https://docs.x.com/x-api/fundamentals/post-cap), [Instagram content publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing/), [ASCI AI draft guidelines](https://www.ascionline.in/wp-content/uploads/2026/05/AI-Draft-Guidelines-1.pdf), [ASCI influencer guidelines](https://www.ascionline.in/social/wp-content/uploads/2025/04/ASCI-Influencer-Guidelines.pdf), [Amazon Associates India agreement](https://affiliate-program.amazon.in/gp/associates/agreement), [Instagram AI disclosure summary (Hootsuite)](https://blog.hootsuite.com/ai-disclosure-policy-for-instagram/), [open image model licences (invideo)](https://invideo.io/blog/open-source-image-models-licenses/), [LTX-2.3 licence](https://huggingface.co/Lightricks/LTX-2.3/blob/main/LICENSE), [LTX-2.3 vs Wan 2.2](https://magichour.ai/blog/ltx-2-3-vs-wan-2-2), [InstantID licence discussion](https://huggingface.co/InstantX/InstantID/discussions/2), [IP-Adapter-FaceID licence discussion](https://huggingface.co/h94/IP-Adapter-FaceID/discussions/77). Main input: Dev's blueprint, "AI-Powered Creator Business and Marketing System" v1.0, 3 December 2026.
