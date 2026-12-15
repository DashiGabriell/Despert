-- E-mail de boas-vindas (ADR-0013). Rode depois das migrações, dentro de uma transação desfeita
-- no final: não grava nada.
--   begin; \i supabase/tests/boas_vindas.sql rollback;
-- Cria contas descartáveis como o cadastro faria e confere quem entra na fila: só quem abriu a
-- própria organização, com e-mail confirmado, não dev, nos últimos 7 dias e ainda não marcado.
do $$
declare
  solo    uuid := gen_random_uuid();
  pend    uuid := gen_random_uuid();
  dev     uuid := gen_random_uuid();
  conv    uuid := gen_random_uuid();
  velho   uuid := gen_random_uuid();
  org     uuid;
  org_dev uuid;
  s       public.configuracao_sistema;
  r       jsonb;
  a       jsonb;
begin
  select * into s from public.configuracao_sistema where id = 1;

  -- Convite pendente para conv@: ao criar a conta, não ganha organização própria.
  select m.organizacao_id into org from public.membros m limit 1;
  if org is null then
    insert into public.organizacoes (nome, plano, situacao) values ('bv-equipe', 'escritorio', 'ativa') returning id into org;
  end if;
  insert into public.convites (organizacao_id, email, papel) values (org, 'conv@bv.despert.dev', 'advogado');

  insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data)
  values
    (solo,  'authenticated', 'authenticated', 'solo@bv.despert.dev',  now(), '{}', '{}'),
    (pend,  'authenticated', 'authenticated', 'pend@bv.despert.dev',  null,  '{}', '{}'),
    (dev,   'authenticated', 'authenticated', 'dev@bv.despert.dev',   now(), '{"app_role": "dev"}', '{}'),
    (conv,  'authenticated', 'authenticated', 'conv@bv.despert.dev',  now(), '{}', '{}'),
    (velho, 'authenticated', 'authenticated', 'velho@bv.despert.dev', now(), '{}', '{}');

  assert not exists (select 1 from public.membros where user_id = conv), 'convidado não abre organização';
  update public.organizacoes set criado_em = now() - interval '8 days'
    where id = (select organizacao_id from public.membros where user_id = velho);
  -- O dev também ganha organização no cadastro; ela não entra na fila.
  select organizacao_id into org_dev from public.membros where user_id = dev;

  r := public.robo_boas_vindas_pendentes();
  select x into a from jsonb_array_elements(r) x where x ->> 'email' like '%@bv.despert.dev';
  assert (select count(*) from jsonb_array_elements(r) x where x ->> 'email' like '%@bv.despert.dev') = 1,
    'só o solo confirmado entra: ' || r;
  assert a ->> 'email' = 'solo@bv.despert.dev', 'é o solo';
  assert a ->> 'user_id' = solo::text, 'user_id do fundador';
  assert a ->> 'situacao' = 'teste', 'nasce em teste';
  assert (a ->> 'fim_teste')::date = (now() at time zone 'America/Sao_Paulo')::date + s.dias_teste - 1,
    'fim do teste: ' || a;
  assert (a ->> 'dias_teste')::int = s.dias_teste, 'dias de teste';

  -- Confirmou o e-mail: entra.
  update auth.users set email_confirmed_at = now() where id = pend;
  r := public.robo_boas_vindas_pendentes();
  assert (select count(*) from jsonb_array_elements(r) x where x ->> 'email' like '%@bv.despert.dev') = 2,
    'depois de confirmar, entra: ' || r;

  -- Marcado: sai, e marcar de novo não falha nem duplica.
  perform public.robo_marcar_boas_vindas((a ->> 'organizacao_id')::uuid, 'solo@bv.despert.dev');
  perform public.robo_marcar_boas_vindas((a ->> 'organizacao_id')::uuid, 'solo@bv.despert.dev');
  assert (select count(*) from public.boas_vindas where organizacao_id = (a ->> 'organizacao_id')::uuid) = 1,
    'uma marca por organização';
  assert (select user_id from public.boas_vindas where organizacao_id = (a ->> 'organizacao_id')::uuid) = solo,
    'marca guarda o fundador';
  r := public.robo_boas_vindas_pendentes();
  assert not exists (select 1 from jsonb_array_elements(r) x where x ->> 'email' = 'solo@bv.despert.dev'),
    'marcado não volta: ' || r;

  -- Pagou antes do e-mail sair: entra sem a data do teste.
  update public.organizacoes set situacao = 'ativa', pago_ate = current_date + 30
    where id = (select organizacao_id from public.membros where user_id = pend);
  r := public.robo_boas_vindas_pendentes();
  select x into a from jsonb_array_elements(r) x where x ->> 'email' = 'pend@bv.despert.dev';
  assert a ->> 'situacao' = 'ativa' and a -> 'fim_teste' = 'null'::jsonb, 'ativa sem fim de teste: ' || a;

  -- Organização criada pelo dev (sem teste_iniciado_em) não entra.
  insert into public.organizacoes (nome, plano, situacao) values ('bv-criada-pelo-dev', 'solo', 'ativa') returning id into org;
  update public.membros set organizacao_id = org where user_id = pend;
  r := public.robo_boas_vindas_pendentes();
  assert not exists (select 1 from jsonb_array_elements(r) x where x ->> 'email' = 'pend@bv.despert.dev'),
    'organização sem teste não entra: ' || r;
  assert org_dev is null or not exists (select 1 from jsonb_array_elements(r) x where x ->> 'organizacao_id' = org_dev::text),
    'dev não entra';

  -- Ninguém logado lê a fila nem chama as funções do robô.
  assert not has_table_privilege('authenticated', 'public.boas_vindas', 'select'), 'authenticated não lê boas_vindas';
  assert not has_function_privilege('authenticated', 'public.robo_boas_vindas_pendentes()', 'execute'),
    'authenticated não lê a fila';
  assert not has_function_privilege('anon', 'public.robo_marcar_boas_vindas(uuid, text)', 'execute'),
    'anon não marca';

  raise notice 'boas_vindas: ok';
end $$;
