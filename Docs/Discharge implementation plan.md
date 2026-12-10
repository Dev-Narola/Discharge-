# Discharge implementation plan

Dec 3, 2026 · @Dev Narola

## Summary

Discharge can go live with all three brands in about 6 weeks, launching on Monday 18 January 2027 at warm-up volume, and reaching the full 5 to 7 posts a day by about 8 February 2027. The plan has 7 phases and 6 gates. Nothing moves to the next phase until its gate passes.

This plan builds what the [PRD](https://claude.ai/artifact/BERinAs4b8jiPJxz7Qo5FJ), the [tech stack and architecture](https://claude.ai/artifact/CUm52pFHBbkZNdm5oAqnPt) and the [UI-UX design](https://claude.ai/artifact/VPhQmrTuqrRuSpw8ghHFQB) describe.

### Assumptions (change any of these and the dates move)

- Start date: Monday 7 December 2026.
- Builder: Claude writes the code in a GitHub repository, with Dev reviewing and doing the hands-on setup. Dev is available about 1 hour a day during the build.
- All open decisions use the recommended defaults: rented GPU by the hour, a $100 monthly cost cap, Render + Supabase + Vercel, Claude Agent SDK, Telegram-only approvals first, Lemon Squeezy for Brand B.
- The late-December holidays are counted as lighter weeks; Phase 2 and 3 overlap to absorb them.
- Meta and X developer access is approved within a few days. If Meta needs a full app review, launch can slip by 1 to 2 weeks (see Risks).

### Task ID format

Tasks are numbered by phase (`P1-04` is Phase 1, task 4). Owner is **Claude** (builds it), **Dev** (must do it by hand: accounts, approvals, keys) or **Both**. A task is done only when its acceptance criteria are met.

## Dev's hands-on checklist

These steps need Dev personally (identity, payment, phone verification or a decision), so they cannot be automated. Everything else Claude builds. Never paste passwords or keys into chat: they go straight into the Render, Vercel and Supabase environment settings.

### Week 1 (by Friday 11 December)

- [ ] Answer the 11 "before build" decisions in the PRD, or accept the defaults
- [ ] Create a GitHub repository `discharge` (private) and connect it to Claude
- [ ] Create an Anthropic API account, add billing, set a monthly spend limit, create an API key
- [ ] Create a Supabase account and two projects: `discharge-dev` and `discharge-prod`
- [ ] Create a Render account with a payment card
- [ ] Create a Vercel account (free)
- [ ] Create a Telegram bot with @BotFather and send Claude your Telegram user ID (not the token)
- [ ] Create a GPU rental account (RunPod or Vast.ai), add $20 credit, create an API key
- [ ] Turn on two-factor login on every account above

### Week 2 (by Friday 18 December)

- [ ] Create two new Instagram accounts (one per persona) with their own email addresses; switch both to Professional (Creator or Business)
- [ ] Create a Facebook Page for each persona and link each Instagram account to its Page
- [ ] Create a Meta developer app, add the Instagram API product and your accounts as testers; request the content publishing permission
- [ ] Create an X developer account for your own X account, buy $10 of pay-per-use credits, set a spending limit
- [ ] Apply for Amazon Associates India; create tracking IDs for Brand A
- [ ] Approve persona looks: pick one of 3 options per persona (from P0-05)
- [ ] Approve both brand books (from P0-04)

### Week 3 to 5

- [ ] Approve the 30-image consistency set per persona (gate G0)
- [ ] Pick 20 to 40 royalty-free music tracks with commercial licences, or approve the list Claude proposes
- [ ] In the Instagram app, turn on the AI-generated profile label for both persona accounts and add "AI-generated creator" to each bio
- [ ] Choose Lemon Squeezy or Gumroad and create the Brand B store (can wait until Phase 5)

### Week 6 (dry run and launch)

- [ ] Review 3 full days of dry-run output (gate G3)
- [ ] Flip publish mode to Live for launch day
- [ ] Clear the approval queue every morning

## Roadmap

&#91;embedded content: roadmap · 7 phases, 6 gates\]

Phases overlap where they do not depend on each other; each gate must pass before the next phase's dependent work starts.

## Phase 0: Foundations (7 to 18 December)

Goal: accounts, repository, brand identities and persona faces exist, so the build has something real to work on. **Gate G0:** both personas have an approved 30-image consistency set, and both brand books are approved.

| ID | Task | Owner | Depends on | Done when |
| --- | --- | --- | --- | --- |
| P0-01 | Accounts and keys from Dev's week 1 checklist | Dev | none | All keys saved in Render/Vercel/Supabase env settings; 2FA on |
| P0-02 | Monorepo skeleton: `worker/`, `dashboard/`, `creative/`, `db/`, `brands/`, `render.yaml`, lint, tests, CI | Claude | P0-01 | CI runs green on an empty test; README explains local setup |
| P0-03 | Database migration 001: core tables from the architecture doc (brands, agents, tasks, content\_items, assets, reviews, publications, metrics, costs, audit\_log) | Claude | P0-02 | Migration applies to `discharge-dev` and rolls forward cleanly; RLS on brand tables |
| P0-04 | Brand books for A, B, C: persona, voice, pillars and mix, banned claims, disclosure lines, hashtag rules, example posts | Claude (Brand Architect prompt), Dev approves | none | Each brand has one approved file in `brands/` and a row in `brands` |
| P0-05 | Persona look options: 3 looks per persona from the persona sheets, rendered on a rented GPU | Claude, Dev picks | P0-04, GPU account | Dev has picked one look per persona |
| P0-06 | Persona reference sets: 20 to 40 consistent images per chosen look (angles, light, outfits) | Claude | P0-05 | Sets stored in private storage, Dev has seen them |
| P0-07 | Train one LoRA per persona on the chosen base model; compute reference face embeddings | Claude | P0-06 | Two LoRA files, versioned v1 |
| P0-08 | Consistency test: 30 fresh images per persona in varied scenes | Claude, Dev approves | P0-07 | **G0:** Dev approves both sets; face-similarity scores logged |
| P0-09 | Image model bake-off: Z-Image Turbo vs Qwen-Image on 10 prompts per persona | Claude | P0-05 | Winner recorded; licence of exact version checked |
| P0-10 | Social and developer accounts from Dev's week 2 checklist | Dev | none | Accounts exist and are linked; Meta permission requested |

If the persona looks are rejected twice, P0-05 to P0-08 repeat once (about +4 days).

## Phase 1: Core engine (14 December to 1 January)

Goal: one content item per brand travels from plan to an approval-ready package, with every step logged. No visuals yet (placeholders), no publishing. **Gate G1:** for each brand, one item goes plan, brief, copy, compliance, director review, awaiting approval, and the audit trail shows every step.

| ID | Task | Owner | Depends on | Done when |
| --- | --- | --- | --- | --- |
| P1-01 | Task queue: claim with `SKIP LOCKED`, retries with backoff, stuck-task reset after 15 min | Claude | P0-03 | Unit tests: 2 workers never claim the same task; failed task retried 3 times then `failed` |
| P1-02 | Agent runner on the Claude Agent SDK: load role file, model tier, allowed tools, output schema, per-task budget | Claude | P1-01 | A test agent runs, its output validates, cost is written to the task |
| P1-03 | Tool layer as an in-process MCP server: `db_read_brand`, `db_read_shared`, `write_output`, `create_task`, `ask_dev`, `web_search` | Claude | P1-02 | Brand ID comes from the task, not the model; a test proves an agent on Brand A cannot read Brand B rows |
| P1-04 | Role files for the lean v1 agents: 01, 02, 03, 04, 05, 07, 09, 13, 14, 16 (+ 11 later) | Claude | P1-02, P0-04 | Each role has instructions, tools, output schema and 3 sample tasks that pass |
| P1-05 | Content state machine (planned to published) with guards | Claude | P0-03 | Illegal transitions raise errors; a state can only change through pipeline code |
| P1-06 | Weekly planner: CMO priorities + Content Strategist calendar per brand meeting volume and mix | Claude | P1-04, P1-05 | A 7-day calendar for each brand with 2 to 3 IG slots/day (A, B) and 1 X slot/day (C) |
| P1-07 | Daily brief, copy and research tasks for tomorrow's slots | Claude | P1-06 | Every slot has a brief and copy by 15:00 IST |
| P1-08 | Compliance agent + rule checks: disclosures, banned claims, claims-with-sources, length and hashtag limits | Claude | P1-04 | Test set of 20 bad drafts: all caught; 10 good drafts: all pass |
| P1-09 | Amazon product researcher (manual-capture mode until API eligible) | Claude | P1-04 | Product rows with price, stock, checked\_at; stale prices block approval |
| P1-10 | Brand C input: Telegram bot receives text and voice notes, Whisper transcribes, stored as `bip_inputs` | Claude | P0-01 | A voice note becomes text in the database within 1 minute |
| P1-11 | Memory: pgvector table, embeddings, brand-scoped retrieval, expiry | Claude | P0-03 | Retrieval returns only the task's brand plus shared rows |
| P1-12 | Cost tracking and monthly cap ($100 default) | Claude | P1-02 | Daily costs per category; non-essential tasks pause at 80% of cap |
| P1-13 | Scheduler: Render cron jobs for plan\_week, brief\_day, approval\_digest, bip\_prompt, housekeeping | Claude | P1-06, P1-07 | Jobs run on schedule in the dev environment for 3 days |
| P1-14 | Gate G1 run | Both | all above | One item per brand reaches `awaiting_approval` with a full audit trail |

## Phase 2: Creative pipeline (21 December to 8 January)

Goal: a full day of visuals for all three brands is produced overnight, unattended. **Gate G2:** one nightly batch produces all of tomorrow's assets (about 15 to 21 stills or slide sets and 10 to 14 Reels) that pass QA, and Dev would publish at least 80% of them as they are.

| ID | Task | Owner | Depends on | Done when |
| --- | --- | --- | --- | --- |
| P2-01 | GPU image: Docker image with ComfyUI, chosen image model, Wan 2.2 TI2V-5B, Qwen-Image-Edit, upscaler; models on a network volume | Claude | P0-09 | Pod starts from API, renders a test image within 10 minutes of start |
| P2-02 | ComfyUI workflows: `persona_still`, `persona_edit`, `product_scene`, `img2video`, `upscale` | Claude | P2-01, P0-07 | Each workflow runs by API with parameters and returns files |
| P2-03 | `comfy_render` tool and `render_batch` job: start pod, queue all renders, upload to storage, stop pod | Claude | P2-02, P1-01 | Batch for 1 day finishes and the pod is stopped; no idle GPU billing |
| P2-04 | Visual Production agent (10): shot lists and prompts from briefs | Claude | P1-04 | Prompts reference the brand LoRA and visual spec |
| P2-05 | QA checks: face similarity, hands and text artefacts, size, format, NSFW filter, duplicate check vs last 60 days | Claude | P2-03 | Bad renders auto-retry up to 3 times; scores saved on `assets` |
| P2-06 | Carousel builder: Pillow on per-brand templates, 1080x1350 JPEG, up to 10 slides | Claude | P0-04 | 3 templates per brand; text never overflows (tested with long copy) |
| P2-07 | Reel builder: FFmpeg/MoviePy joins 2 to 5 clips, Kokoro voiceover, Whisper-timed captions, music, end card; MP4 H.264 1080x1920 30 fps AAC | Claude | P2-03 | 10 test Reels pass a spec check; audio levels consistent |
| P2-08 | Voice choice per persona (Kokoro voices; Hindi quality check for Brand A) | Both | P2-07 | Dev approves one voice per persona |
| P2-09 | Music library: approved tracks with licence records | Both | none | At least 20 tracks with licence proof stored |
| P2-10 | Gate G2 run: one full overnight batch for all brands | Both | all above | **G2** met; GPU cost per day recorded |

If Dev has a 16 GB+ GPU, P2-01 and P2-03 change: ComfyUI runs as a service on Dev's PC behind Tailscale, and the job does not start or stop pods (saves about 1 day of work).

## Phase 3: Approvals and publishing (4 to 12 January)

Goal: Dev can approve on the phone and approved items publish on time, safely. **Gate G3** is the dry run in Phase 4.

| ID | Task | Owner | Depends on | Done when |
| --- | --- | --- | --- | --- |
| P3-01 | Telegram approvals: morning digest, one card per item with preview, Approve / Redo / Reject buttons, reason chips | Claude | P1-10, P2-03 | Dev can clear a 7-item queue in Telegram alone |
| P3-02 | Dashboard v1 (Next.js, UI-UX design): Home Penta, Review, Queue, Settings; Supabase Auth locked to Dev | Claude | P0-03 | Matches the design on a 390 px phone; approve, edit caption, redo, reject all work |
| P3-03 | Approval rules: undo for 5 s, bulk approve only for zero-flag items, unapproved never publishes, audit log entry per action | Claude | P3-01 | Tests prove an unapproved item cannot reach `publishing` |
| P3-04 | Instagram publisher: image, carousel, Reel containers, status polling, `media_publish`, publishing-limit check, idempotency | Claude | P0-10, P2-03 | Each format published to a private test account; retry never double-posts |
| P3-05 | X publisher: post, thread, media upload, links in self-reply by default | Claude | P0-10 | Test posts published and deleted on Dev's account (with Dev's OK) |
| P3-06 | `publish_due` job every 5 minutes; `PUBLISH_MODE` off / dry\_run / live | Claude | P3-04, P3-05 | In dry\_run, the log shows exactly what would post and when |
| P3-07 | Token handling: secure storage, refresh job, 7-day expiry alert | Claude | P3-04 | Alert fires in a test with a short-lived token |
| P3-08 | Failure handling: 3 retries, `publish_failed` alert, buffer fill for empty slots | Claude | P3-06 | Simulated API errors are recovered or alerted |
| P3-09 | Health page and Sentry | Claude | P1-01 | Stuck tasks, failures and queue size visible |
| P3-10 | Production deploy: Render worker + cron, Vercel dashboard, `discharge-prod` migrated | Claude | all above | Prod runs in `dry_run` mode |

The Brand overview and Reports screens from the design come in Phase 5, when there is real data to show.

## Phase 4: Dry run and launch (13 January to 5 February)

Goal: all three brands go live on the same day and ramp to full volume without account warnings.

### Dry run (13 to 15 January)

Production runs end to end in `dry_run` for 3 consecutive days at full volume: planning, briefs, overnight renders, morning queue, Dev's approvals, and logged "would-publish" events at each slot.

**Gate G3 (all must pass):**

- 3 days with every slot filled by an approved item, or by the buffer.
- Dev's review time 30 minutes or less each day (timed in the dashboard).
- Dev approves at least 70% of items without edits by day 3.
- All 8 PRD acceptance tests pass, plus: no item without disclosures reaches the queue.
- Monthly cost projection under the cap.
- 2 days of approved buffer exist per Instagram brand.

### Launch (Monday 18 January)

| ID | Task | Owner | Done when |
| --- | --- | --- | --- |
| P4-01 | Final pre-launch check: AI profile labels on, bios set, disclosure lines live, tokens valid for 30+ days, Telegram alerts on | Both | Checklist signed off by Dev |
| P4-02 | Re-verify open rules: ASCI AI guidelines status, Instagram AI label rules, Amazon disclosure wording, model licences | Claude | Notes added to the compliance rule file |
| P4-03 | Switch `PUBLISH_MODE` to `live` on launch morning | Dev | First post of each brand published |
| P4-04 | Launch-day watch: Claude checks every publish and alert during the first 48 hours | Claude | Zero unrecovered failures |

### Warm-up (18 January to 5 February)

New accounts posting at full volume immediately can look automated. Volume ramps per Instagram account; X starts at 1 a day.

| Week starting | Brand A per day | Brand B per day | Brand C per day |
| --- | --- | --- | --- |
| 18 January | 1 | 1 | 1 |
| 25 January | 2 | 2 | 1 |
| 1 February | 2 to 3 | 2 to 3 | 1 |
| 8 February onward | 3 | 3 | 1 |

During warm-up the account owner (Dev) should also use each Instagram account by hand a little (browse, reply to comments) as a normal creator would. Any warning or reach drop pauses the ramp for a week.

**Gate G4:** by 8 February, no account warnings, 95% of slots published, Dev's time 30 minutes a day or less.

## Phase 5 and 6: Learn, earn, then automate

### Phase 5: Learning loop and monetisation (from 25 January)

Goal: every week's plan is shaped by real results, and revenue is tracked. **Gate G5:** the first weekly report per brand uses only real data, and next week's plan cites at least 2 lessons from it.

| ID | Task | Owner | Depends on | Done when |
| --- | --- | --- | --- | --- |
| P5-01 | Metrics pulls at 24h and 7d (Instagram insights, X owned reads) | Claude | P3-04, P3-05 | Metrics rows for every published post |
| P5-02 | Analytics agent (12) and weekly report per brand; Monday 07:00 | Claude | P5-01 | Report shows top and weakest posts, lessons, 1 to 2 experiments; missing data shown as gaps |
| P5-03 | Learning log written to memory; planner reads it | Claude | P5-02, P1-11 | Plans reference lessons by ID |
| P5-04 | Dashboard: Brand overview and Reports screens; Calendar | Claude | P5-02 | Match the design; numbers trace to metrics rows |
| P5-05 | Amazon earnings CSV import, matched by tracking ID | Both | P1-09 | Weekly upload takes Dev under 2 minutes |
| P5-06 | Brand B store (Lemon Squeezy default), sales webhook, UTM links in bio | Both | Dev's store decision | A test purchase appears in `revenue_events` |
| P5-07 | Funnel Strategist (15): first lead magnet and offer plan for Brand B | Claude, Dev approves | P5-06 | Offer page and lead magnet approved |
| P5-08 | Comment triage: classify new comments, draft replies into the queue | Claude | P5-01 | Replies post only after Dev approves |
| P5-09 | Remaining roles as full agents: 00 CMO weekly, 06 Brand Architect audits, 08 Creative Director, 11 Distribution | Claude | P1-04 | All 17 roles active |

### Phase 6: Graduated autonomy (from about 1 March)

Goal: Dev's daily time falls below 15 minutes without lowering quality.

| ID | Task | Owner | Done when |
| --- | --- | --- | --- |
| P6-01 | Permissions screen: per brand, per content type auto-publish toggles, logged | Claude | Toggle works; affiliate and sales posts cannot be unlocked |
| P6-02 | Unlock rule: a category is eligible after 4 weeks with at least 90% approval without edits and zero compliance misses | Claude | Eligible categories shown to Dev |
| P6-03 | Dev unlocks first category (e.g. Brand B educational carousels with no links) | Dev | Auto-published items still appear in a daily digest with a one-tap pull-down |
| P6-04 | Review: repurpose Reels to YouTube Shorts? Add Threads? | Both | Decision logged |

## Testing strategy

Every phase ends with its gate; inside each phase, code is tested at four levels.

| Level | What | Tools | When |
| --- | --- | --- | --- |
| Unit | Queue claiming, state machine guards, compliance rules, caption limits, idempotent publishing, cost cap | pytest | Every push (CI) |
| Agent evals | Each role file runs against 3 to 10 fixed sample tasks; outputs checked by schema and by a grader prompt for brand voice, claims and disclosures | pytest + recorded fixtures | When a role file changes |
| Integration | Worker + test database + mocked Instagram/X APIs + a stub ComfyUI; full item from plan to `published` | pytest, Docker | Nightly in CI |
| End to end | Real APIs against private test accounts and the dry-run mode | Manual + scripts | Phases 3 and 4 |

### Must-pass tests (from the PRD, plus safety)

1. A 7-day Brand A campaign with products, evidence, disclosures, scripts, visuals and approval.
2. A 5 to 7 piece Brand B educational series with an offer path.
3. A real Brand C changelog becomes an X post and thread with no added claims.
4. Missing product data is flagged, never invented.
5. Nothing publishes without an approval record (tested by trying to force it).
6. Changing Brand A's voice guide leaves B and C unchanged.
7. A failed agent or publish job retries, alerts and can be fixed by hand.
8. A report from partial data shows gaps, not made-up numbers.
9. Brand isolation: an agent on one brand cannot read another brand's memory.
10. Cost cap: at 80% non-essential work pauses; at 100% only publishing of approved items continues.

## How open decisions change the plan

The plan uses the recommended defaults. If Dev chooses differently, these are the effects.

| Decision | Default in this plan | If Dev chooses otherwise | Effect on plan |
| --- | --- | --- | --- |
| GPU | Rented by the hour | Own PC with 16 GB+ VRAM | P2-01 and P2-03 simpler (about 1 day saved); PC must be on 22:00 to 02:00; GPU cost falls to about $0 |
| GPU | Rented by the hour | Own PC under 16 GB | Low-VRAM models (FLUX.1 schnell quantised), shorter Reels or more carousels; quality risk at G2 |
| Monthly cap | $100 | Lower, e.g. $50 | More work on the low model tier, fewer Opus runs, Reels share drops to about 1 in 3 items |
| Monthly cap | $100 | Higher | No plan change; more research and experiments |
| Launch volume | Warm-up over 3 weeks | Full volume on day 1 | Saves 3 weeks; higher risk of account restrictions |
| Approvals UI | Telegram first, dashboard in Phase 3 | Dashboard only | P3-01 dropped; P3-02 must be done before G3 |
| Brand C account | Dev's existing X account | New brand account | One extra account to create; no audience to start from |
| Brand A language | Hinglish captions | Hindi only | Voiceover voice check is harder (Kokoro Hindi quality); may need Piper or a paid voice |
| Hosting | Render | Railway, Fly.io or VPS | `render.yaml` replaced; about 0.5 day |
| Meta app review | Not needed for own accounts | Review required | Launch slips 1 to 2 weeks; build continues, publishing tested in dry-run |
| Store for Brand B | Lemon Squeezy | Gumroad | Webhook handler differs; no date change |

## Risks to the plan

| Risk | Likelihood | Impact on dates | Mitigation |
| --- | --- | --- | --- |
| Meta developer access or permission takes longer | Medium | 1 to 2 weeks | Request in week 2; build and test everything else in dry-run; X can launch first if needed |
| Persona consistency not good enough at G0 | Medium | +4 to 7 days | Second LoRA round with more reference images; try the other base model |
| Open video models give weak Reels | Medium | +3 days | Slower, simpler camera moves; more carousels in the mix until quality improves; LTX-2.3 as alternative |
| GPU rental capacity or price spikes | Low | 0 to 2 days | Two providers configured; batch window has 4 hours of slack |
| Dev unavailable for approvals during build | Medium | Gates wait | Gates batch Dev's work into one 30 to 60 minute session each |
| Holidays (24 December to 1 January) | High | Absorbed | Phases 1 and 2 overlap; Phase 2 ends 8 January |
| New accounts restricted during warm-up | Medium | Ramp pauses a week | Official APIs only, labels on, slow ramp, normal manual use |
| Amazon Associates application rejected or delayed | Medium | Brand A affiliate links later | Brand A launches with content-only posts; links added when approved |
| Costs higher than estimate | Medium | None | Cap pauses non-essential work; first-month review resets the budget |
| Platform rules change (AI labels, API prices) | Low | Days | Compliance re-check before launch (P4-02) and monthly |

## Definition of done

Discharge v1 is done when, for 2 consecutive weeks after warm-up:

- All three brands publish their full daily volume (2 to 3 per Instagram account, 1 on X) with 95% or more of slots filled.
- Dev spends 30 minutes or less a day and about 30 minutes a week on the report.
- Zero posts went out without approval, and zero missing disclosures were found after publishing.
- Every metric in the reports traces to a platform or store record.
- Monthly cost is within the cap Dev set.

### First step

Dev works through the week 1 checklist above (or tells us which defaults to change). Claude then starts P0-02 and P0-04 the same day.

### Related documents

- [Discharge PRD](https://claude.ai/artifact/BERinAs4b8jiPJxz7Qo5FJ): what and why
- [Discharge tech stack and architecture](https://claude.ai/artifact/CUm52pFHBbkZNdm5oAqnPt): how it is built
- [Discharge UI-UX](https://claude.ai/artifact/VPhQmrTuqrRuSpw8ghHFQB): what Dev sees
