-- Sorrifácil CRM — Migração 02: observações, histórico de fase e edição
-- Executar no SQL Editor do Supabase

create table if not exists paciente_notas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references pacientes(id) on delete cascade,
  texto text not null,
  autor text,
  created_at timestamptz not null default now()
);

create index if not exists idx_notas_paciente on paciente_notas(paciente_id);

create table if not exists paciente_historico_fase (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references pacientes(id) on delete cascade,
  fase_anterior text,
  fase_nova text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_historico_paciente on paciente_historico_fase(paciente_id);

-- Registra automaticamente toda mudança de fase, seja por drag-and-drop ou edição direta
create or replace function registrar_historico_fase()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    insert into paciente_historico_fase (paciente_id, fase_anterior, fase_nova)
    values (new.id, null, new.fase);
  elsif (tg_op = 'UPDATE' and old.fase is distinct from new.fase) then
    insert into paciente_historico_fase (paciente_id, fase_anterior, fase_nova)
    values (new.id, old.fase, new.fase);
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_pacientes_historico_fase on pacientes;
create trigger trg_pacientes_historico_fase
  after insert or update on pacientes
  for each row
  execute function registrar_historico_fase();
