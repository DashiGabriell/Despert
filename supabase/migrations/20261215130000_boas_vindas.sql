-- E-mail de boas-vindas (ADR-0013).
--
-- Quem abre a própria organização no cadastro (o advogado solo, ou o Administrador que começa
-- o teste) recebe um e-mail curto com os primeiros passos. A confirmação do endereço continua
-- com o Supabase Auth; este e-mail só sai depois dela (email_confirmed_at preenchido).
-- Quem entra por convite não recebe: já ganhou o e-mail do convite e não abriu organização.
--
-- Fila no banco, como a dos convites: o n8n lê robo_boas_vindas_pendentes() a cada 5 minutos,
-- manda pelo Gmail e marca com robo_marcar_boas_vindas(). Falhou o envio, tenta na próxima
-- rodada; marcado, nunca sai de novo.
--
-- Idempotente: pode rodar de novo. A carga inicial (as organizações que já existiam contam como
-- já recebidas, para ninguém ganhar boas-vindas atrasadas) só roda quando a tabela é criada.

do $$
begin
  if to_regclass('public.boas_vindas') is null then
    create table public.boas_vindas (
      organizacao_id uuid primary key references public.organizacoes (id) on delete cascade,
      user_id        uuid references auth.users (id) on delete set null,
      email          text,
      enviada_em     timestamptz not null default now()
    );
    insert into public.boas_vindas (organizacao_id, enviada_em)
    select o.id, o.criado_em from public.organizacoes o;
  end if;
end $$;

-- Só o robô (service_role) lê e escreve: sem política, ninguém logado enxerga a tabela.
alter table public.boas_vindas enable row level security;
revoke all on public.boas_vindas from anon, authenticated;

-- Organizações que ainda devem o e-mail de boas-vindas, com o que o texto precisa:
--   criada no cadastro (teste_iniciado_em preenchido; as criadas pelo dev ficam de fora),
--   há no máximo 7 dias (quem não confirmou o e-mail nesse tempo não recebe mais),
--   com o primeiro Administrador de e-mail confirmado e que não é dev.
-- fim_teste só vem enquanto a organização está em teste (a mesma conta de robo_concluir).
create or replace function public.robo_boas_vindas_pendentes() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'organizacao_id', o.id,
    'user_id', u.id,
    'email', btrim(u.email::text),
    'organizacao', o.nome,
    'situacao', o.situacao,
    'dias_teste', s.dias_teste,
    'fim_teste', case when o.situacao = 'teste'
      then (coalesce(o.teste_iniciado_em, o.criado_em) at time zone 'America/Sao_Paulo')::date + s.dias_teste - 1
    end
  ) order by o.criado_em, o.id), '[]'::jsonb)
  from public.organizacoes o
  cross join lateral (
    select m.user_id from public.membros m
    where m.organizacao_id = o.id and m.papel = 'administrador'
    order by m.criado_em, m.user_id
    limit 1
  ) fundador
  join auth.users u on u.id = fundador.user_id
  join public.configuracao_sistema s on s.id = 1
  where o.teste_iniciado_em is not null
    and o.criado_em > now() - interval '7 days'
    and not exists (select 1 from public.boas_vindas b where b.organizacao_id = o.id)
    and u.email_confirmed_at is not null
    and coalesce(u.raw_app_meta_data ->> 'app_role', '') <> 'dev'
    and btrim(coalesce(u.email::text, '')) ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
$$;

-- O Gmail aceitou: não manda mais para esta organização.
create or replace function public.robo_marcar_boas_vindas(org uuid, email text) returns void
language sql security definer set search_path = '' as $$
  insert into public.boas_vindas (organizacao_id, user_id, email)
  select o.id,
    (select m.user_id from public.membros m
     where m.organizacao_id = o.id and m.papel = 'administrador'
     order by m.criado_em, m.user_id limit 1),
    nullif(btrim(coalesce(robo_marcar_boas_vindas.email, '')), '')
  from public.organizacoes o
  where o.id = robo_marcar_boas_vindas.org
  on conflict (organizacao_id) do nothing
$$;

revoke all on function public.robo_boas_vindas_pendentes() from public, anon, authenticated;
revoke all on function public.robo_marcar_boas_vindas(uuid, text) from public, anon, authenticated;
grant execute on function public.robo_boas_vindas_pendentes() to service_role;
grant execute on function public.robo_marcar_boas_vindas(uuid, text) to service_role;
