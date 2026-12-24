-- =========================================================
-- FateSilver — initial schema
-- Non-goal reminder: no orders, carts, payments, or shipping
-- tables exist anywhere in this schema, by design.
-- =========================================================

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- ---------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------

create type contact_request_status as enum ('new', 'contacted', 'closed');
create type notification_type as enum ('announcement', 'promotional', 'important');
create type notification_audience as enum ('all_users');
create type campaign_status as enum ('draft', 'sending', 'sent', 'partially_failed', 'failed');
create type recipient_status as enum ('pending', 'sent', 'failed', 'skipped');
create type product_category as enum ('bar', 'granule');
create type security_event_severity as enum ('info', 'warning', 'critical');

-- ---------------------------------------------------------
-- PROFILES (registered site users — NOT customers/orders)
-- ---------------------------------------------------------

create table profiles (
    id                  uuid primary key default gen_random_uuid(),
    first_name          text not null,
    last_name           text not null,
    email               citext not null unique,
    mobile              text not null unique,
    password_hash       text not null,
    is_active           boolean not null default true,
    email_verified_at   timestamptz,
    mobile_verified_at  timestamptz,
    last_login_at       timestamptz,
    created_at          timestamptz not null default now(),
    updated_at          timestamptz not null default now()
);

create index idx_profiles_email on profiles (email);
create index idx_profiles_mobile on profiles (mobile);

-- ---------------------------------------------------------
-- USER SESSIONS (server-side session store)
-- ---------------------------------------------------------

create table sessions (
    id              uuid primary key default gen_random_uuid(),
    profile_id      uuid not null references profiles(id) on delete cascade,
    session_token_hash text not null unique,
    user_agent      text,
    ip_address      inet,
    expires_at      timestamptz not null,
    created_at      timestamptz not null default now(),
    revoked_at      timestamptz
);

create index idx_sessions_profile_id on sessions (profile_id);
create index idx_sessions_expires_at on sessions (expires_at);

-- ---------------------------------------------------------
-- USER COMMUNICATION PREFERENCES
-- ---------------------------------------------------------

create table user_preferences (
    profile_id      uuid primary key references profiles(id) on delete cascade,
    sms_opted_in    boolean not null default false,
    email_opted_in  boolean not null default false,
    updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------
-- OTP VERIFICATION (mobile OTP via MeliPayamak)
-- ---------------------------------------------------------

create table otp_codes (
    id              uuid primary key default gen_random_uuid(),
    mobile          text not null,
    code_hash       text not null,
    purpose         text not null default 'login', -- login | register | verify_mobile
    attempt_count   int not null default 0,
    expires_at      timestamptz not null,
    consumed_at     timestamptz,
    created_at      timestamptz not null default now()
);

create index idx_otp_codes_mobile on otp_codes (mobile);
create index idx_otp_codes_expires_at on otp_codes (expires_at);

-- ---------------------------------------------------------
-- ADMIN USERS (separate identity space from public profiles)
-- ---------------------------------------------------------

create table admin_users (
    id              uuid primary key default gen_random_uuid(),
    email           citext not null unique,
    password_hash   text not null,
    display_name    text not null,
    role            text not null default 'admin', -- admin | super_admin
    is_active       boolean not null default true,
    last_login_at   timestamptz,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create table admin_2fa (
    admin_user_id       uuid primary key references admin_users(id) on delete cascade,
    totp_secret_encrypted text not null,
    is_enabled          boolean not null default false,
    enabled_at          timestamptz,
    created_at          timestamptz not null default now()
);

create table admin_recovery_codes (
    id              uuid primary key default gen_random_uuid(),
    admin_user_id   uuid not null references admin_users(id) on delete cascade,
    code_hash       text not null,
    used_at         timestamptz,
    created_at      timestamptz not null default now()
);

create index idx_admin_recovery_codes_admin_user_id on admin_recovery_codes (admin_user_id);

-- Admin sessions: separate table so a pre-2FA state can never be confused
-- with a fully authenticated admin session.
create table admin_sessions (
    id                  uuid primary key default gen_random_uuid(),
    admin_user_id       uuid not null references admin_users(id) on delete cascade,
    session_token_hash  text not null unique,
    is_2fa_verified     boolean not null default false,
    user_agent          text,
    ip_address          inet,
    expires_at          timestamptz not null,
    created_at          timestamptz not null default now(),
    revoked_at          timestamptz
);

create index idx_admin_sessions_admin_user_id on admin_sessions (admin_user_id);

-- ---------------------------------------------------------
-- PRODUCTS (showcase/catalog only — no price, no stock)
-- ---------------------------------------------------------

create table products (
    id              uuid primary key default gen_random_uuid(),
    name            text not null,
    slug            text not null unique,
    category        product_category not null,
    weight_grams    numeric(10,2),
    purity          text, -- e.g. "999.9"
    short_description text,
    description     text,
    specifications  jsonb not null default '{}'::jsonb,
    image_url       text,
    is_active       boolean not null default true,
    created_by      uuid references admin_users(id),
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create index idx_products_category on products (category);
create index idx_products_is_active on products (is_active);
create index idx_products_slug on products (slug);

-- ---------------------------------------------------------
-- NEWS / ARTICLES
-- ---------------------------------------------------------

create table news (
    id              uuid primary key default gen_random_uuid(),
    title           text not null,
    slug            text not null unique,
    summary         text,
    content         text not null,
    image_url       text,
    is_published    boolean not null default false,
    published_at    timestamptz,
    created_by      uuid references admin_users(id),
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create index idx_news_is_published on news (is_published, published_at desc);
create index idx_news_slug on news (slug);

-- ---------------------------------------------------------
-- SITE CONTENT (lightweight CMS — key/value editable text)
-- ---------------------------------------------------------

create table site_content (
    key             text primary key, -- e.g. 'hero.title', 'footer.address'
    value           text not null,
    value_type      text not null default 'text', -- text | html | json
    updated_by      uuid references admin_users(id),
    updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------
-- PAGE VIEWS (basic analytics for dashboard KPI)
-- ---------------------------------------------------------

create table page_views (
    id              bigint generated always as identity primary key,
    path            text not null,
    profile_id      uuid references profiles(id) on delete set null,
    ip_address      inet,
    user_agent      text,
    referrer        text,
    created_at      timestamptz not null default now()
);

create index idx_page_views_created_at on page_views (created_at);
create index idx_page_views_path on page_views (path);

-- ---------------------------------------------------------
-- NOTIFICATIONS (admin-authored, broadcast to users)
-- ---------------------------------------------------------

create table notifications (
    id              uuid primary key default gen_random_uuid(),
    title           text not null,
    body            text not null,
    image_url       text,
    type            notification_type not null default 'announcement',
    audience        notification_audience not null default 'all_users',
    is_published    boolean not null default false,
    published_at    timestamptz,
    expires_at      timestamptz,
    created_by      uuid references admin_users(id),
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create index idx_notifications_is_published on notifications (is_published, published_at desc);

-- Per-user read state, created lazily when a notification is delivered/read
create table user_notifications (
    id                  uuid primary key default gen_random_uuid(),
    notification_id     uuid not null references notifications(id) on delete cascade,
    profile_id          uuid not null references profiles(id) on delete cascade,
    read_at             timestamptz,
    created_at          timestamptz not null default now(),
    unique (notification_id, profile_id)
);

create index idx_user_notifications_profile_id on user_notifications (profile_id, read_at);

-- ---------------------------------------------------------
-- CONTACT REQUESTS (leads — the core conversion goal)
-- ---------------------------------------------------------

create table contact_requests (
    id              uuid primary key default gen_random_uuid(),
    name            text not null,
    mobile          text not null,
    email           citext,
    subject         text,
    message         text not null,
    product_id      uuid references products(id) on delete set null,
    status          contact_request_status not null default 'new',
    handled_by      uuid references admin_users(id),
    admin_notes     text,
    ip_address      inet,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create index idx_contact_requests_status on contact_requests (status, created_at desc);

-- ---------------------------------------------------------
-- SMS CAMPAIGNS
-- ---------------------------------------------------------

create table sms_campaigns (
    id              uuid primary key default gen_random_uuid(),
    name            text not null,
    message         text not null,
    status          campaign_status not null default 'draft',
    total_recipients int not null default 0,
    sent_count      int not null default 0,
    failed_count    int not null default 0,
    created_by      uuid references admin_users(id),
    sent_at         timestamptz,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create table sms_campaign_recipients (
    id                      uuid primary key default gen_random_uuid(),
    campaign_id             uuid not null references sms_campaigns(id) on delete cascade,
    profile_id              uuid references profiles(id) on delete set null,
    destination_mobile      text not null,
    status                  recipient_status not null default 'pending',
    provider_message_id     text,
    error_message           text,
    sent_at                 timestamptz,
    created_at              timestamptz not null default now()
);

create index idx_sms_campaign_recipients_campaign_id on sms_campaign_recipients (campaign_id, status);

-- ---------------------------------------------------------
-- EMAIL CAMPAIGNS
-- ---------------------------------------------------------

create table email_campaigns (
    id              uuid primary key default gen_random_uuid(),
    name            text not null,
    subject         text not null,
    html_body       text not null,
    status          campaign_status not null default 'draft',
    total_recipients int not null default 0,
    sent_count      int not null default 0,
    failed_count    int not null default 0,
    created_by      uuid references admin_users(id),
    sent_at         timestamptz,
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create table email_campaign_recipients (
    id                      uuid primary key default gen_random_uuid(),
    campaign_id             uuid not null references email_campaigns(id) on delete cascade,
    profile_id              uuid references profiles(id) on delete set null,
    destination_email       text not null,
    status                  recipient_status not null default 'pending',
    provider_message_id     text,
    error_message           text,
    sent_at                 timestamptz,
    created_at              timestamptz not null default now()
);

create index idx_email_campaign_recipients_campaign_id on email_campaign_recipients (campaign_id, status);

-- ---------------------------------------------------------
-- SECURITY EVENTS (audit log)
-- ---------------------------------------------------------

create table security_events (
    id              bigint generated always as identity primary key,
    event_type      text not null, -- e.g. 'admin_login_failed', 'otp_rate_limited'
    severity        security_event_severity not null default 'info',
    actor_type      text, -- 'user' | 'admin' | 'system' | 'anonymous'
    actor_id        uuid,
    ip_address      inet,
    user_agent      text,
    metadata        jsonb not null default '{}'::jsonb,
    created_at      timestamptz not null default now()
);

create index idx_security_events_created_at on security_events (created_at desc);
create index idx_security_events_event_type on security_events (event_type);

-- ---------------------------------------------------------
-- updated_at trigger helper
-- ---------------------------------------------------------

create or replace function set_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated_at before update on profiles
    for each row execute function set_updated_at();
create trigger trg_products_updated_at before update on products
    for each row execute function set_updated_at();
create trigger trg_news_updated_at before update on news
    for each row execute function set_updated_at();
create trigger trg_contact_requests_updated_at before update on contact_requests
    for each row execute function set_updated_at();
create trigger trg_sms_campaigns_updated_at before update on sms_campaigns
    for each row execute function set_updated_at();
create trigger trg_email_campaigns_updated_at before update on email_campaigns
    for each row execute function set_updated_at();
create trigger trg_admin_users_updated_at before update on admin_users
    for each row execute function set_updated_at();
-- =========================================================
-- FateSilver — Row Level Security
--
-- Model: the Express backend is the only writer/reader of privileged
-- data, using the Supabase service-role key (which bypasses RLS by
-- design and must never leave the server). RLS here exists as
-- defense-in-depth in case the anon/public key is ever used directly
-- against Postgres, and to make the "no public PII exposure" rule
-- enforceable at the database layer, not just in application code.
--
-- Anonymous (anon) role: only the minimum public read access needed
-- for the public website (active products, published news, published
-- notifications metadata, site content, no PII anywhere).
-- =========================================================

alter table profiles enable row level security;
alter table sessions enable row level security;
alter table user_preferences enable row level security;
alter table otp_codes enable row level security;
alter table admin_users enable row level security;
alter table admin_2fa enable row level security;
alter table admin_recovery_codes enable row level security;
alter table admin_sessions enable row level security;
alter table products enable row level security;
alter table news enable row level security;
alter table site_content enable row level security;
alter table page_views enable row level security;
alter table notifications enable row level security;
alter table user_notifications enable row level security;
alter table contact_requests enable row level security;
alter table sms_campaigns enable row level security;
alter table sms_campaign_recipients enable row level security;
alter table email_campaigns enable row level security;
alter table email_campaign_recipients enable row level security;
alter table security_events enable row level security;

-- No default policies are created for: profiles, sessions, otp_codes,
-- admin_users, admin_2fa, admin_recovery_codes, admin_sessions,
-- page_views, contact_requests, sms_*, email_*, security_events.
-- With RLS enabled and zero policies, these tables are unreadable and
-- unwritable by anon/authenticated roles — only the service role
-- (used exclusively by the backend) can touch them. This is
-- intentional: none of this data should ever be publicly queryable.

-- --- Public read access (anon role) ---

create policy "public can read active products"
    on products for select
    to anon
    using (is_active = true);

create policy "public can read published news"
    on news for select
    to anon
    using (is_published = true and (published_at is null or published_at <= now()));

create policy "public can read site content"
    on site_content for select
    to anon
    using (true);

create policy "public can read published, unexpired notifications metadata"
    on notifications for select
    to anon
    using (
        is_published = true
        and (published_at is null or published_at <= now())
        and (expires_at is null or expires_at > now())
    );

-- user_preferences and user_notifications intentionally have no anon or
-- authenticated policies here: the backend enforces "a user may only see
-- their own rows" using the profile_id from the verified server-side
-- session, since this project does not use Supabase Auth's built-in JWT
-- identity. If migrated to Supabase Auth in the future, replace with:
--   using (profile_id = auth.uid())
-- ============================================================
-- MARKET RATE HISTORY
-- ============================================================

create table if not exists public.market_rate_snapshots (
  id bigint generated by default as identity primary key,

  recorded_at timestamptz not null default now(),

  dollar_toman numeric(24,6),
  usdt_toman numeric(24,6),
  gold_toman18 numeric(24,6),
  silver_toman999 numeric(24,6),

  created_at timestamptz not null default now()
);

create index if not exists idx_market_rate_snapshots_recorded_at
  on public.market_rate_snapshots (recorded_at desc);
