-- ---------------------------------------------------------
-- NEWS RSS IMPORT
-- Source metadata for RSS deduplication and auditing
-- ---------------------------------------------------------

alter table news
    add column if not exists source_name text;

alter table news
    add column if not exists source_url text;

alter table news
    add column if not exists source_guid text;

alter table news
    add column if not exists source_published_at timestamptz;

alter table news
    add column if not exists imported_at timestamptz;

create index if not exists idx_news_source_name
    on news (source_name);

create index if not exists idx_news_source_url
    on news (source_url);

create index if not exists idx_news_source_guid
    on news (source_guid);

create index if not exists idx_news_imported_at
    on news (imported_at desc);

create unique index if not exists uq_news_source_guid
    on news (source_name, source_guid)
    where source_guid is not null;

create unique index if not exists uq_news_source_url
    on news (source_name, source_url)
    where source_url is not null;
