-- FateSilver — Admin Security Hardening
-- 0006_admin_security_hardening.sql

alter table public.admin_users
  add column if not exists username varchar(10),
  add column if not exists two_factor_enabled boolean not null default false,
  add column if not exists two_factor_secret text,
  add column if not exists must_change_password boolean not null default false,
  add column if not exists recovery_codes_hashes jsonb not null default '[]'::jsonb,
  add column if not exists mobile varchar(20),
  add column if not exists sms_otp_enabled boolean not null default false;

-- The original schema only allowed admin / super_admin.
-- The new security model also uses administrator.
alter table public.admin_users
  drop constraint if exists admin_users_role_check;

alter table public.admin_users
  add constraint admin_users_role_check
  check (role in ('admin', 'administrator', 'super_admin'));

create unique index if not exists idx_admin_users_username_unique
  on public.admin_users(username)
  where username is not null;

create index if not exists idx_admin_users_mobile
  on public.admin_users(mobile);

-- Standardize the legacy super_admin role.
update public.admin_users
set role = 'administrator'
where role = 'super_admin';

-- Ensure at least one active Administrator exists.
do $$
begin
  if not exists (
    select 1
    from public.admin_users
    where role = 'administrator'
  ) then
    update public.admin_users
    set role = 'administrator'
    where id = (
      select id
      from public.admin_users
      where is_active = true
      order by created_at asc
      limit 1
    );
  end if;
end $$;
