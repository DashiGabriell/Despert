-- Falhas do robô que não pertencem a uma organização (ou que acontecem antes de se saber qual).
--
-- `robo_concluir` grava a execução de UMA organização e exige que ela exista. Quando o lote nem
-- chega a ser montado, ou o n8n quebra num nó antes de concluir, não havia onde registrar: a
-- rodada sumia do painel dev (Execuções). Esta função grava a falha mesmo assim, com
-- `organizacao_id` e `user_id` nulos; só o dev vê essas linhas ("Geral" no painel).
--
-- Só a service_role executa, como as outras funções `robo_*`.
create or replace function public.robo_registrar_falha(
  origem  text,
  detalhe text,
  org     uuid default null
) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  novo bigint;
begin
  insert into public.execucoes (organizacao_id, user_id, origem, encontradas, novas, status, detalhe)
  values (
    -- Organização que já não existe não pode derrubar o registro da falha.
    (select o.id from public.organizacoes o where o.id = robo_registrar_falha.org),
    null,
    coalesce(nullif(btrim(robo_registrar_falha.origem), ''), 'n8n'),
    0,
    0,
    'falha',
    nullif(left(coalesce(robo_registrar_falha.detalhe, ''), 2000), '')
  )
  returning id into novo;
  return novo;
end $$;

revoke all on function public.robo_registrar_falha(text, text, uuid) from public, anon, authenticated;
grant execute on function public.robo_registrar_falha(text, text, uuid) to service_role;
