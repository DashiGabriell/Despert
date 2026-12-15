-- Alerta pelo Telegram (ADR-0012). Rode depois das migrações, dentro de uma transação desfeita
-- no final: não grava nada.
--   begin; \i supabase/tests/alerta_telegram.sql rollback;
-- Monta um Escritório descartável e confere: código de uso único e com validade, um chat por
-- pessoa, desvincular, o escopo "meus"/"todos" do alerta, os quatro grupos (vencidos, hoje,
-- urgentes, conferir), quem não tem nada fica de fora e a organização suspensa não recebe.
do $$
declare
  adm   uuid := gen_random_uuid();
  adv   uuid := gen_random_uuid();
  org   uuid;
  hoje  date := date '2026-10-14';
  cod   text;
  cod2  text;
  r     jsonb;
  a     jsonb;
  n     int;
begin
  insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
  select x.id, 'authenticated', 'authenticated', x.email, now(), '{}', '{}'
  from (values (adm, 'adm@tg.despert.dev'), (adv, 'adv@tg.despert.dev')) as x (id, email);
  delete from public.organizacoes o
    where o.id in (select m.organizacao_id from public.membros m where m.user_id in (adm, adv));
  insert into public.organizacoes (nome, plano, situacao) values ('tg-escritorio', 'escritorio', 'ativa')
    returning id into org;
  insert into public.membros (organizacao_id, user_id, papel) values (org, adm, 'administrador'), (org, adv, 'advogado');

  -- ---------------------------------------------------------------- vínculo
  perform set_config('request.jwt.claims', json_build_object('sub', adv, 'role', 'authenticated')::text, true);
  cod := public.telegram_gerar_codigo();
  assert length(cod) = 32, 'código tem 32 caracteres';
  cod2 := public.telegram_gerar_codigo();
  assert cod2 <> cod, 'gerar de novo troca o código';

  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  perform public.telegram_gerar_codigo();

  r := public.robo_telegram_vincular(cod, 111);
  assert r ->> 'motivo' = 'codigo_invalido', 'código antigo não vale mais: ' || r;
  r := public.robo_telegram_vincular('nada', 111);
  assert not (r ->> 'ok')::boolean, 'código inexistente é recusado';

  r := public.robo_telegram_vincular(cod2, 111);
  assert (r ->> 'ok')::boolean and r ->> 'email' = 'adv@tg.despert.dev' and r ->> 'organizacao' = 'tg-escritorio',
    'vincula o advogado: ' || r;
  r := public.robo_telegram_vincular(cod2, 111);
  assert r ->> 'motivo' = 'codigo_invalido', 'o código é de uso único';

  update public.telegram_vinculos set codigo_expira_em = now() - interval '1 minute' where user_id = adm;
  r := public.robo_telegram_vincular((select codigo from public.telegram_vinculos where user_id = adm), 222);
  assert r ->> 'motivo' = 'codigo_expirado', 'código vencido é recusado';

  -- O mesmo chat ligado a outra conta desliga a anterior.
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  r := public.robo_telegram_vincular(public.telegram_gerar_codigo(), 111);
  assert (r ->> 'ok')::boolean, 'administrador vincula o chat 111';
  assert (select chat_id from public.telegram_vinculos where user_id = adv) is null, 'advogado perde o chat 111';
  assert public.robo_telegram_desvincular(111), 'desvincula o chat';
  assert not exists (select 1 from public.telegram_vinculos where user_id = adm), 'linha do administrador sai';
  assert not public.robo_telegram_desvincular(111), 'chat desconhecido devolve false';

  -- Religa os dois, em chats diferentes.
  perform set_config('request.jwt.claims', json_build_object('sub', adv, 'role', 'authenticated')::text, true);
  perform public.robo_telegram_vincular(public.telegram_gerar_codigo(), 111);
  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  perform public.robo_telegram_vincular(public.telegram_gerar_codigo(), 222);

  -- ---------------------------------------------------------------- alerta
  r := public.robo_alertas_telegram(hoje);
  assert jsonb_array_length(r) = 0, 'sem prazo, ninguém recebe: ' || r;

  insert into public.prazos (organizacao_id, user_id, responsavel_id, djen_id, processo, tribunal, vencimento, status, origem_prazo)
  values
    (org, adv, adv, 'tg-1', '0000001-00.2026.8.26.0100', 'TJSP', hoje - 2,  'pendente', 'Identificado no texto'),
    (org, adv, adv, 'tg-2', '0000002-00.2026.8.26.0100', 'TJSP', hoje,      'pendente', 'Identificado no texto'),
    (org, adv, adv, 'tg-3', '0000003-00.2026.8.26.0100', 'TJSP', hoje + 3,  'pendente', 'Identificado no texto'),
    (org, adv, adv, 'tg-4', '0000004-00.2026.8.26.0100', 'TJSP', hoje + 20, 'conferir', 'Padrão (15 dias) - não identificado no texto'),
    (org, adv, adv, 'tg-5', '0000005-00.2026.8.26.0100', 'TJSP', hoje + 1,  'cumprido', 'Identificado no texto'),
    (org, adv, adv, 'tg-6', '0000006-00.2026.8.26.0100', 'TJSP', hoje - 40, 'pendente', 'Identificado no texto'),
    (org, adv, adv, 'tg-7', '0000007-00.2026.8.26.0100', 'TJSP', hoje + 10, 'pendente', 'Identificado no texto'),
    (org, adm, adm, 'tg-8', '0000008-00.2026.8.26.0100', 'TJSP', hoje + 1,  'pendente', 'Identificado no texto');

  r := public.robo_alertas_telegram(hoje);
  assert jsonb_array_length(r) = 2, 'os dois recebem: ' || r;

  select x into a from jsonb_array_elements(r) x where (x ->> 'chat_id')::bigint = 111;
  assert a ->> 'escopo' = 'meus', 'advogado vê só os seus';
  assert (a -> 'vencidos' ->> 'total')::int = 1, 'vencido há 2 dias entra, há 40 não: ' || a;
  assert (a -> 'hoje' ->> 'total')::int = 1, 'vence hoje';
  assert (a -> 'urgentes' ->> 'total')::int = 1, 'urgente: só o de 3 dias (o de 1 dia é do administrador, o cumprido não entra)';
  assert (a -> 'conferir' ->> 'total')::int = 1, 'conferir: o do prazo padrão';
  assert a -> 'conferir' -> 'itens' -> 0 ->> 'processo' = '0000004-00.2026.8.26.0100', 'item do conferir';
  assert (a -> 'hoje' -> 'itens' -> 0 ->> 'dias')::int = 0, 'dias até o vencimento';

  select x into a from jsonb_array_elements(r) x where (x ->> 'chat_id')::bigint = 222;
  assert a ->> 'escopo' = 'todos', 'administrador vê todos';
  assert (a -> 'urgentes' ->> 'total')::int = 2, 'administrador vê os dois urgentes: ' || a;

  -- Escopo escolhido em Configurações vale também aqui.
  update public.configuracoes set resumo_escopo = 'meus' where user_id = adm;
  r := public.robo_alertas_telegram(hoje);
  select x into a from jsonb_array_elements(r) x where (x ->> 'chat_id')::bigint = 222;
  assert (a -> 'urgentes' ->> 'total')::int = 1 and (a -> 'hoje' ->> 'total')::int = 0, 'administrador com "meus": ' || a;

  -- Também intimado recebe no escopo "meus".
  update public.prazos set tambem_intimados = array[adm] where djen_id = 'tg-2';
  r := public.robo_alertas_telegram(hoje);
  select x into a from jsonb_array_elements(r) x where (x ->> 'chat_id')::bigint = 222;
  assert (a -> 'hoje' ->> 'total')::int = 1, 'também intimado entra no "meus"';

  -- Até 5 itens por lista, mas o total conta todos.
  insert into public.prazos (organizacao_id, user_id, responsavel_id, djen_id, processo, tribunal, vencimento, status, origem_prazo)
  select org, adv, adv, 'tg-lote-' || i, lpad(i::text, 7, '0') || '-00.2026.8.26.0200', 'TJSP', hoje, 'pendente', 'Identificado no texto'
  from generate_series(1, 6) i;
  r := public.robo_alertas_telegram(hoje);
  select x into a from jsonb_array_elements(r) x where (x ->> 'chat_id')::bigint = 111;
  assert (a -> 'hoje' ->> 'total')::int = 7 and jsonb_array_length(a -> 'hoje' -> 'itens') = 5, 'limite de 5 itens: ' || a;

  -- Organização suspensa não recebe.
  update public.organizacoes set situacao = 'ativa', pago_ate = hoje - 365 where id = org;
  if public.etapa_de(org) = 'suspensa' then
    r := public.robo_alertas_telegram(hoje);
    assert jsonb_array_length(r) = 0, 'suspensa não recebe: ' || r;
  end if;

  -- Sem acesso direto: a pessoa lê a própria linha, mas não escreve nem chama as funções do robô.
  select count(*) into n from information_schema.role_table_grants
  where table_schema = 'public' and table_name = 'telegram_vinculos' and grantee = 'authenticated'
    and privilege_type in ('INSERT', 'UPDATE', 'DELETE');
  assert n = 0, 'authenticated não escreve em telegram_vinculos';
  assert not has_function_privilege('authenticated', 'public.robo_telegram_vincular(text, bigint)', 'execute'),
    'authenticated não vincula chat';
  assert not has_function_privilege('authenticated', 'public.robo_alertas_telegram(date)', 'execute'),
    'authenticated não lê os alertas';
  assert has_function_privilege('authenticated', 'public.telegram_gerar_codigo()', 'execute'),
    'authenticated gera código';

  raise notice 'alerta_telegram: ok';
end $$;
