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
