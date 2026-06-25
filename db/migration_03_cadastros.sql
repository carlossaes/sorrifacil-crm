-- Sorrifácil CRM — Migração 03: cadastros de especialidades e ações
-- Executar no SQL Editor do Supabase

create table if not exists especialidades (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists acoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  created_at timestamptz not null default now()
);

-- Popula com os valores já existentes na base de pacientes, para não perder histórico
insert into especialidades (nome)
select distinct especialidade from pacientes
where especialidade is not null and trim(especialidade) <> ''
on conflict (nome) do nothing;

insert into acoes (nome)
select distinct acao from pacientes
where acao is not null and trim(acao) <> ''
on conflict (nome) do nothing;
