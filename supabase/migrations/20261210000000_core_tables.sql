-- 001: core tables (P0-03). Columns follow Docs/Discharge tech stack and architecture.md.
-- Mutable tables carry created_at/updated_at; append-only tables (reviews, metrics, costs, audit_log) do not.

create function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create table brands (
  id text primary key,                        -- 'india_beauty' | 'intl_tech' | 'x_bip'
  name text not null,
  platform text not null check (platform in ('instagram', 'x')),
  guide jsonb not null,                       -- the brand book from brands/<id>.toml
  guide_version int not null default 1,
  goals jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table agents (
  id text primary key,                        -- '00'..'16'
  name text not null,
  model_tier text not null check (model_tier in ('top', 'mid', 'low')),
  allowed_tools text[] not null default '{}',
  output_schema text,
  instructions text not null,
  version int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table content_items (
  id bigint generated always as identity primary key,
  brand_id text not null references brands,
  slot_at timestamptz,                        -- planned publish time
  format text check (format in ('reel', 'carousel', 'image', 'x_post', 'x_thread')),
  pillar text,
  purpose text check (purpose in ('discovery', 'education', 'entertainment', 'relationship',
                                  'trust', 'conversion', 'retention')),
  brief jsonb,
  copy jsonb,                                 -- script, slides, caption, hashtags
  claims jsonb not null default '[]',         -- [{claim, source_id}]
  disclosures text[] not null default '{}',
  state text not null default 'planned' check (state in (
    'planned', 'briefed', 'drafting', 'needs_input', 'in_review', 'fix', 'awaiting_approval',
    'approved', 'scheduled', 'publishing', 'publish_failed', 'published', 'measured', 'rejected')),
  guide_version int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on content_items (brand_id, state);
create index on content_items (slot_at);

create table tasks (
  id bigint generated always as identity primary key,
  brand_id text references brands,            -- null = shared work
  agent_id text references agents,
  type text not null,                         -- brief | copy | render | review | publish ...
  content_id bigint references content_items,
  parent_id bigint references tasks,
  input jsonb,
  output jsonb,
  status text not null default 'queued'
    check (status in ('queued', 'running', 'needs_input', 'done', 'failed')),
  priority int not null default 5,
  attempts int not null default 0,
  last_error text,
  run_after timestamptz not null default now(),
  due_at timestamptz,
  cost_usd numeric(10, 4) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on tasks (status, run_after, priority);

create table assets (
  id bigint generated always as identity primary key,
  content_id bigint not null references content_items,
  kind text not null check (kind in ('image', 'clip', 'reel', 'slide')),
  storage_path text not null,
  public_url text,
  model text,
  lora_version text,
  seed bigint,
  face_score real,
  qa jsonb,
  selected boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reviews (
  id bigint generated always as identity primary key,
  content_id bigint not null references content_items,
  reviewer text not null,                     -- 'agent:13' | 'agent:02' | 'dev'
  result text not null check (result in ('pass', 'fix', 'reject', 'approve', 'regenerate')),
  notes text,
  decided_at timestamptz not null default now()
);

create table publications (
  id bigint generated always as identity primary key,
  content_id bigint not null unique references content_items,
  platform text not null check (platform in ('instagram', 'x')),
  container_id text,                          -- saved before publishing so a retry never posts twice
  platform_post_id text,
  permalink text,
  published_at timestamptz,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table metrics (
  publication_id bigint not null references publications,
  window_label text not null check (window_label in ('24h', '7d')),
  captured_at timestamptz not null default now(),
  data jsonb not null,                        -- reach, views, saves, shares, likes, comments, follows
  primary key (publication_id, window_label)
);

create table costs (
  day date not null,
  category text not null,                     -- llm | gpu | x_api
  amount_usd numeric(10, 4) not null default 0,
  primary key (day, category)
);

create table audit_log (
  id bigint generated always as identity primary key,
  actor text not null,                        -- 'dev' | 'agent:13' | 'job:publish_due'
  action text not null,
  target text,
  detail jsonb,
  at timestamptz not null default now()
);

create trigger set_updated_at before update on brands for each row execute function set_updated_at();
create trigger set_updated_at before update on agents for each row execute function set_updated_at();
create trigger set_updated_at before update on content_items for each row execute function set_updated_at();
create trigger set_updated_at before update on tasks for each row execute function set_updated_at();
create trigger set_updated_at before update on assets for each row execute function set_updated_at();
create trigger set_updated_at before update on publications for each row execute function set_updated_at();

-- RLS on with no policies: Supabase's public API keys (anon, authenticated) read nothing.
-- The worker and dashboard connect server-side as the table owner, which RLS does not restrict.
alter table brands enable row level security;
alter table agents enable row level security;
alter table content_items enable row level security;
alter table tasks enable row level security;
alter table assets enable row level security;
alter table reviews enable row level security;
alter table publications enable row level security;
alter table metrics enable row level security;
alter table costs enable row level security;
alter table audit_log enable row level security;
