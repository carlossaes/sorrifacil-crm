-- Sorrifácil CRM — Schema inicial (Fase 1 MVP)
-- Executar no SQL Editor do Supabase

create extension if not exists "pgcrypto";

create table if not exists dentistas (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists pacientes (
  id uuid primary key default gen_random_uuid(),
  numero_orcamento text not null unique,
  dentista_id uuid references dentistas(id),
  nome text not null,
  cpf text,
  data_nascimento date,
  telefone text,
  celular text,
  cep text,
  dt_orcamento date,
  dt_simulacao date,
  indicacao text,
  especialidade text,
  valor_orcamento numeric(12,2) default 0,
  qtd_tratamentos integer default 0,
  acao text,
  ultimo_contato_por text,
  data_ultimo_contato date,
  data_agendada_retorno timestamptz,
  score text check (score in ('Recomendado', 'Consulte', 'NaoRecomendado')),
  fase text not null default 'Lead' check (
    fase in ('Lead', 'Orcamento Enviado', 'Em Negociacao', 'Retorno Agendado', 'Ganho', 'Perdido')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pacientes_fase on pacientes(fase);
create index if not exists idx_pacientes_dentista on pacientes(dentista_id);

-- Atualiza updated_at automaticamente a cada alteração
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_pacientes_updated_at on pacientes;
create trigger trg_pacientes_updated_at
  before update on pacientes
  for each row
  execute function set_updated_at();
