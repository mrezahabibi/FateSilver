-- ---------------------------------------------------------
-- NEWS CMS
-- Status workflow:
-- draft -> disabled / published
-- is_featured is independent from status.
-- ---------------------------------------------------------

alter table news
    add column if not exists status text;

alter table news
    add column if not exists category text;

alter table news
    add column if not exists is_featured boolean not null default false;

alter table news
    add column if not exists seo_title text;

alter table news
    add column if not exists meta_description text;

alter table news
    add column if not exists canonical_url text;

alter table news
    add column if not exists robots_index boolean not null default true;

alter table news
    add column if not exists robots_follow boolean not null default true;

alter table news
    add column if not exists og_title text;

alter table news
    add column if not exists og_description text;

alter table news
    add column if not exists og_image text;

-- ---------------------------------------------------------
-- Backfill status from the legacy is_published field.
-- Existing published records become published.
-- Existing unpublished records become draft.
-- ---------------------------------------------------------

update news
set status = case
    when is_published = true then 'published'
    else 'draft'
end
where status is null;

-- ---------------------------------------------------------
-- Default + constraint
-- ---------------------------------------------------------

alter table news
    alter column status set default 'draft';

alter table news
    alter column status set not null;

alter table news
    drop constraint if exists news_status_check;

alter table news
    add constraint news_status_check
    check (status in ('draft', 'disabled', 'published'));

-- ---------------------------------------------------------
-- Indexes for public/admin news queries
-- ---------------------------------------------------------

create index if not exists idx_news_status_published_at
    on news (status, published_at desc);

create index if not exists idx_news_featured
    on news (is_featured, published_at desc);

-- ---------------------------------------------------------
-- Keep the legacy field aligned during the transition.
-- Application code also writes both status and is_published.
-- ---------------------------------------------------------

update news
set is_published = (status = 'published');

-- ---------------------------------------------------------
-- Public RLS policy
-- Only published and currently available articles are public.
-- Draft and disabled articles must never be publicly readable.
-- ---------------------------------------------------------

drop policy if exists "public can read published news" on news;

create policy "public can read published news"
    on news for select
    to anon
    using (
        status = 'published'
        and (published_at is null or published_at <= now())
    );

-- ---------------------------------------------------------
-- Updated timestamp helper
-- ---------------------------------------------------------

create or replace function set_news_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_news_updated_at on news;

create trigger trg_news_updated_at
before update on news
for each row
execute function set_news_updated_at();
