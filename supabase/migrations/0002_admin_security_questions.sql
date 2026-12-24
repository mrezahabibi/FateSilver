create table if not exists public.admin_security_questions (
  id uuid primary key default gen_random_uuid(),

  admin_user_id uuid not null
    references public.admin_users(id)
    on delete cascade,

  question_key varchar(50) not null,

  answer_hash text not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint admin_security_questions_one_per_user
    unique (admin_user_id),

  constraint admin_security_questions_valid_key
    check (
      question_key in (
        'favorite_instrument',
        'pet_name',
        'mom_date_of_birth'
      )
    )
);

create index if not exists idx_admin_security_questions_admin_user
  on public.admin_security_questions(admin_user_id);
