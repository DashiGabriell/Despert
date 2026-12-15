-- Alerta de vencimento pelo Telegram (ADR-0012).
--
-- Cada pessoa liga o próprio Telegram em Configurações: o site pede um código de uso único
-- (telegram_gerar_codigo) e abre o bot com ele (t.me/<bot>?start=<código>). O n8n recebe o
-- /start, chama robo_telegram_vincular e grava o chat. Toda manhã de dia útil o n8n lê
-- robo_alertas_telegram e manda uma mensagem curta a quem tem prazo vencido, vencendo hoje,
-- urgente (até 3 dias) ou para conferir.
--
-- O chat_id só é gravado pelo robô (service_role): a pessoa lê a própria linha, mas não a
-- escreve direto, para ninguém apontar os próprios prazos para o chat de outra pessoa.
-- Idempotente: pode rodar de novo.

create table if not exists public.telegram_vinculos (
  user_id          uuid primary key references auth.users (id) on delete cascade,
  chat_id          bigint unique,
  codigo           text unique,
  codigo_expira_em timestamptz,
  vinculado_em     timestamptz,
  criado_em        timestamptz not null default now()
);

alter table public.telegram_vinculos enable row level security;

drop policy if exists "dono_le" on public.telegram_vinculos;
create policy "dono_le" on public.telegram_vinculos
  for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.telegram_vinculos from anon, authenticated;
grant select on public.telegram_vinculos to authenticated;

-- ------------------------------------------------------------------ pelo site (a própria pessoa)

-- Novo código de vínculo, válido por 30 minutos. Gerar outro invalida o anterior. Um
-- Telegram já ligado continua ligado até o novo código ser usado.
create or replace function public.telegram_gerar_codigo() returns text
language plpgsql security definer set search_path = '' as $$
declare
  eu   uuid := auth.uid();
  novo text := replace(gen_random_uuid()::text, '-', '');
begin
  if eu is null then
    raise exception 'Entre na sua conta para ligar o Telegram.' using errcode = '42501';
  end if;
  insert into public.telegram_vinculos as v (user_id, codigo, codigo_expira_em)
  values (eu, novo, now() + interval '30 minutes')
  on conflict (user_id) do update
    set codigo = excluded.codigo, codigo_expira_em = excluded.codigo_expira_em;
  return novo;
end $$;

-- Desliga o Telegram da pessoa (o bot para de mandar alertas a ela).
create or replace function public.telegram_desconectar() returns void
language sql security definer set search_path = '' as $$
  delete from public.telegram_vinculos where user_id = auth.uid()
$$;

revoke all on function public.telegram_gerar_codigo() from public, anon;
revoke all on function public.telegram_desconectar() from public, anon;
grant execute on function public.telegram_gerar_codigo() to authenticated;
grant execute on function public.telegram_desconectar() to authenticated;

-- ------------------------------------------------------------------ pelo robô (service_role)

-- /start <código> no bot. Um chat atende uma pessoa só: ligar o mesmo chat a outra conta
-- desliga a anterior.
create or replace function public.robo_telegram_vincular(codigo text, chat bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v public.telegram_vinculos;
begin
  select * into v from public.telegram_vinculos t
  where t.codigo = nullif(btrim(coalesce(robo_telegram_vincular.codigo, '')), '')
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'motivo', 'codigo_invalido');
  end if;
  if v.codigo_expira_em < now() then
    return jsonb_build_object('ok', false, 'motivo', 'codigo_expirado');
  end if;

  update public.telegram_vinculos set chat_id = null, vinculado_em = null
  where chat_id = robo_telegram_vincular.chat and user_id <> v.user_id;
  update public.telegram_vinculos
  set chat_id = robo_telegram_vincular.chat, vinculado_em = now(), codigo = null, codigo_expira_em = null
  where user_id = v.user_id;

  return jsonb_build_object(
    'ok', true,
    'email', (select u.email::text from auth.users u where u.id = v.user_id),
    'organizacao', (select o.nome from public.organizacoes o where o.id = public.organizacao_de(v.user_id))
  );
end $$;

-- /parar no bot, ou o Telegram recusou a mensagem (bot bloqueado): desliga aquele chat.
create or replace function public.robo_telegram_desvincular(chat bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.telegram_vinculos where chat_id = robo_telegram_desvincular.chat;
  return found;
end $$;

-- O alerta do dia, um por Telegram ligado. Prazos em aberto (pendente ou conferir) da
-- organização da pessoa, no mesmo escopo do resumo por e-mail ("meus": responsável ou também
-- intimado; padrão: Advogado "meus", demais "todos"):
--   vencidos: venceram há até 30 dias (a mesma janela do resumo);
--   hoje:     vencem hoje;
--   urgentes: vencem em 1 a 3 dias (a urgência "urgente" de web/src/domain/urgencia.ts);
--   conferir: "Para conferir" (status conferir, ou origem com Padrão/CONFERIR), qualquer data.
-- Cada lista traz o total e até 5 itens, do vencimento mais próximo ao mais distante. Quem não
-- tem nada nas quatro listas fica de fora (o bot não manda mensagem vazia). Organização suspensa
-- não recebe.
create or replace function public.robo_alertas_telegram(hoje date default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  with dia as (
    select coalesce(robo_alertas_telegram.hoje, (now() at time zone 'America/Sao_Paulo')::date) as d
  ),
  pessoas as (
    select v.chat_id, v.user_id, o.id as org, o.nome as organizacao,
      coalesce(c.resumo_escopo, case when m.papel = 'advogado' then 'meus' else 'todos' end) as escopo
    from public.telegram_vinculos v
    join public.organizacoes o on o.id = public.organizacao_de(v.user_id)
    join public.membros m on m.organizacao_id = o.id and m.user_id = v.user_id
    left join public.configuracoes c on c.user_id = v.user_id
    where v.chat_id is not null and public.etapa_de(o.id) <> 'suspensa'
  ),
  abertos as (
    select pe.chat_id, p.processo, p.tribunal, p.vencimento,
      p.vencimento - (select d from dia) as dias,
      (p.status = 'conferir' or coalesce(p.origem_prazo, '') ~ '(Padrão|CONFERIR)') as conferir
    from pessoas pe
    join public.prazos p on p.organizacao_id = pe.org
    where p.status in ('pendente', 'conferir')
      and (pe.escopo = 'todos' or p.responsavel_id = pe.user_id or pe.user_id = any (p.tambem_intimados))
  ),
  marcados as (
    select a.*,
      case
        when a.dias between -30 and -1 then 'vencidos'
        when a.dias = 0 then 'hoje'
        when a.dias between 1 and 3 then 'urgentes'
      end as grupo
    from abertos a
  ),
  listas as (
    select x.chat_id, x.grupo,
      jsonb_build_object(
        'total', count(*),
        'itens', (jsonb_agg(jsonb_build_object(
          'processo', x.processo, 'tribunal', x.tribunal, 'vencimento', x.vencimento, 'dias', x.dias
        ) order by x.vencimento nulls last, x.processo) filter (where x.ordem <= 5))
      ) as lista
    from (
      select m.chat_id, m.grupo, m.processo, m.tribunal, m.vencimento, m.dias,
        row_number() over (partition by m.chat_id, m.grupo order by m.vencimento nulls last, m.processo) as ordem
      from (
        select chat_id, grupo, processo, tribunal, vencimento, dias from marcados where grupo is not null
        union all
        select chat_id, 'conferir', processo, tribunal, vencimento, dias from marcados where conferir
      ) m
    ) x
    group by x.chat_id, x.grupo
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'chat_id', pe.chat_id,
    'organizacao', pe.organizacao,
    'escopo', pe.escopo,
    'vencidos', coalesce((select l.lista from listas l where l.chat_id = pe.chat_id and l.grupo = 'vencidos'), '{"total":0,"itens":[]}'::jsonb),
    'hoje',     coalesce((select l.lista from listas l where l.chat_id = pe.chat_id and l.grupo = 'hoje'),     '{"total":0,"itens":[]}'::jsonb),
    'urgentes', coalesce((select l.lista from listas l where l.chat_id = pe.chat_id and l.grupo = 'urgentes'), '{"total":0,"itens":[]}'::jsonb),
    'conferir', coalesce((select l.lista from listas l where l.chat_id = pe.chat_id and l.grupo = 'conferir'), '{"total":0,"itens":[]}'::jsonb)
  ) order by pe.chat_id), '[]'::jsonb)
  from pessoas pe
  where exists (select 1 from listas l where l.chat_id = pe.chat_id)
$$;

revoke all on function public.robo_telegram_vincular(text, bigint) from public, anon, authenticated;
revoke all on function public.robo_telegram_desvincular(bigint) from public, anon, authenticated;
revoke all on function public.robo_alertas_telegram(date) from public, anon, authenticated;
grant execute on function public.robo_telegram_vincular(text, bigint) to service_role;
grant execute on function public.robo_telegram_desvincular(bigint) to service_role;
grant execute on function public.robo_alertas_telegram(date) to service_role;
