-- ---------------------------------------------------------
-- NEWS CATEGORIES
-- Independent category system for News CMS
-- ---------------------------------------------------------

create table if not exists public.news_categories (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    description text,
    is_active boolean not null default true,
    sort_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_news_categories_active_order
    on public.news_categories (is_active, sort_order, name);

-- ---------------------------------------------------------
-- Seed initial categories
-- ---------------------------------------------------------

insert into public.news_categories
    (name, slug, sort_order)
values
    ('تحلیل بازار', 'analysis', 10),
    ('خبر اقتصادی', 'economy', 20),
    ('مقالات', 'articles', 30),
    ('راهنمای خرید', 'buying-guide', 40)
on conflict (slug) do nothing;

-- ---------------------------------------------------------
-- Add category reference to news
-- ---------------------------------------------------------

alter table public.news
    add column if not exists category_id uuid;

-- ---------------------------------------------------------
-- Map existing text categories to the new categories
-- ---------------------------------------------------------

update public.news n
set category_id = nc.id
from public.news_categories nc
where
    (
        n.category in ('بازار نقره', 'تحلیل بازار', 'تحلیل بازار نقره')
        and nc.slug = 'analysis'
    )
    or
    (
        n.category in ('سرمایه‌گذاری', 'معدن و استخراج نقره', 'اخبار جهانی نقره')
        and nc.slug = 'economy'
    )
    or
    (
        n.category = 'دانستنی‌های نقره'
        and nc.slug = 'articles'
    )
    or
    (
        n.category = 'راهنمای خرید'
        and nc.slug = 'buying-guide'
    );

-- ---------------------------------------------------------
-- Foreign key
-- Do not cascade-delete news when a category is deleted.
-- ---------------------------------------------------------

alter table public.news
    drop constraint if exists news_category_id_fkey;

alter table public.news
    add constraint news_category_id_fkey
    foreign key (category_id)
    references public.news_categories(id)
    on delete restrict;

-- ---------------------------------------------------------
-- Updated timestamp
-- ---------------------------------------------------------

create or replace function set_news_categories_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_news_categories_updated_at
    on public.news_categories;

create trigger trg_news_categories_updated_at
before update on public.news_categories
for each row
execute function set_news_categories_updated_at();

-- ---------------------------------------------------------
-- RLS
-- Public can read active categories.
-- Admin operations remain handled by the application.
-- ---------------------------------------------------------

alter table public.news_categories enable row level security;

drop policy if exists "public can read active news categories"
    on public.news_categories;

create policy "public can read active news categories"
    on public.news_categories
    for select
    to anon
    using (is_active = true);
