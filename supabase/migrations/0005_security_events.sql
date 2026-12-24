DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'security_event_severity'
  ) THEN
    CREATE TYPE security_event_severity AS ENUM ('info', 'warning', 'critical');
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.security_events (
    id              bigint generated always as identity primary key,
    event_type      text not null,
    severity        security_event_severity not null default 'info',
    actor_type      text,
    actor_id        uuid,
    ip_address      inet,
    user_agent      text,
    metadata        jsonb not null default '{}'::jsonb,
    created_at      timestamptz not null default now()
);

CREATE INDEX IF NOT EXISTS idx_security_events_created_at
    ON public.security_events (created_at desc);

CREATE INDEX IF NOT EXISTS idx_security_events_event_type
    ON public.security_events (event_type);

ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
