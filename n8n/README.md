# n8n — robô do Despert

Três fluxos importáveis:

- [`monitor-prazos-djen-supabase.n8n.json`](./monitor-prazos-djen-supabase.n8n.json) — o robô. Percorre as **organizações** (ADR-0007), consulta o DJEN para as OABs e processos ativos de cada uma, calcula os vencimentos, grava um prazo por publicação com o responsável certo, registra a execução e manda o resumo a cada membro.
- [`convites-despert.n8n.json`](./convites-despert.n8n.json) — a cada 5 minutos, manda o e-mail dos convites criados ou reenviados na tela **Equipe**.
- [`erros-despert.n8n.json`](./erros-despert.n8n.json) — rede de segurança do robô: quando ele para por erro em qualquer nó, grava a falha em **Execuções** no painel dev.

As regras ficam no banco (`supabase/migrations/`, seção "robô por organização"), em funções que só a chave `service_role` executa e que são testadas em `supabase/tests/robo_organizacao.sql`. O n8n só consulta o DJEN, calcula o vencimento e manda os e-mails.

```
Executar manualmente ─┐
Dia útil 07:00 ───────┤
Dia útil 12:00 ───────┼─ Configurar → Montar Lote (robo_lote) → Organizações ─┐
Disparo pelo Site ────┘                                                       │
  ┌──────────────────────────── Uma organização por vez ◄─────────────────────┘
  │   Expandir Consultas → Consultar DJEN → Processar Publicações
  │   → Gravar Prazos (robo_gravar_prazos) → Resultado → Concluir Execução (robo_concluir)
  │   → Montar E-mails → Tem destinatário? → Enviar Resumo (um por membro)
  └── ◄ Avisar suporte? (+ E-mail ao Suporte se falhou)
```

## O que o robô faz

- **07:00 (seg. a sex.)**: todas as organizações. **12:00**: só as que têm 2 buscas automáticas no plano (Escritório e Corporativo; o Solo fica só com a das 07:00). **Executar manualmente**: todas.
- **Buscar agora**: o site registra o disparo no banco (`registrar_busca_agora`, que confere intervalo mínimo e cota diária da organização) e chama o webhook com o token da organização. O robô só processa se o token existir **e** houver um registro dos últimos 5 minutos ainda não usado; cada registro vale uma busca. Token desconhecido ou chamada direta sem registro: nada acontece.
- **Etapas do plano** (ADR-0008): em aviso e em somente leitura a organização continua sendo buscada e avisada; depois da carência (suspensa), não.
- **Prazo único por publicação na organização**: a mesma publicação que intima duas OABs da casa vira um prazo só. Responsável: o dono da primeira OAB da casa listada na publicação (os demais ficam como "também intimados"); sem OAB da casa, quem cadastrou o processo avulso; sem nenhum, o Administrador.
- **Resumo por membro**: cada um recebe com a própria janela de alerta e preferência ("meus prazos", que inclui os em que é também intimado, ou "todos"; padrão: Advogado "meus", demais "todos"). Às 12:00, só quem tem publicação nova; no Buscar agora, só quem clicou. O Administrador recebe o aviso de pagamento vencido nas etapas de aviso e somente leitura. Quando há processos sem publicação há mais de 30 dias (`robo_processos_parados`, mesma regra do filtro da tela Prazos), o resumo lista os 10 mais parados, fora do turno das 12:00. A seção só aparece depois de aplicar as migrações atualizadas no Supabase; sem isso o resumo sai como antes.
- **Falhas**: uma falha no DJEN ou na gravação de uma organização não interrompe as outras. Vira uma execução com status `falha`, o resumo sai com o aviso para conferir manualmente e o suporte recebe o detalhe.
- **Vencimento**: a mesma regra da aplicação (ADR-0002). O trecho entre `// <regra-vencimento>` e `// </regra-vencimento>` no nó **Processar Publicações** é comparado com `web/src/domain/dias.ts` pelo teste `web/src/domain/paridade-n8n.test.ts`: mudou de um lado, mude do outro.
- **Feriado por tribunal, dias corridos e leitura do prazo** (ADR-0011): cada publicação usa só os feriados locais do tribunal dela (`siglaTribunal`) e os cadastrados para todos. Processo penal e de infância e juventude são contados em dias corridos e gravados como Para conferir; possível prazo em dobro só é sinalizado. A leitura dos dias no texto só aceita como "Identificado no texto" uma ordem clara de intimação. Os trechos `// <classificacao>` e `// <deteccao-prazo>` são cópias de `web/src/domain/classificacao.ts` e `web/src/domain/deteccao.ts` sem os tipos, também cobertas pelo teste de paridade.
- **Atualização**: aplique as migrações (`supabase db push`) antes de reimportar este fluxo. O robô novo envia a `contagem` de cada prazo, e a função `robo_gravar_prazos` antiga não tem a coluna. O fluxo ainda aceita a lista de feriados antiga, só com datas.

## Pré-requisitos

- n8n self-hosted (1.x ou 2.x) com URL pública em HTTPS — o navegador chama o webhook direto.
- Banco aplicado com as [migrações em `supabase/migrations/`](../supabase/migrations) (fase 4 ou posterior).
- Uma conta Google para enviar os e-mails (Gmail).

## 1. Importar

No n8n: **Workflows → Add workflow → ⋯ → Import from File**, uma vez para cada arquivo. Se o fluxo antigo (por advogado) estiver importado, **desative-o e apague-o**: ele lê colunas que não existem mais.

## 2. Credenciais

### Supabase (chave secreta)

1. No Supabase: **Project Settings → API Keys**, copie a chave **secreta** (`sb_secret_…`). A `service_role` em **Legacy API Keys** também funciona. É segredo: nunca vai para o site nem para o repositório.
2. No n8n: **Credentials → Add credential → Supabase API**. Nesta instalação o nome é **DESPERT** (é o id que os JSON já referenciam).
   - **Host**: `https://pcjyqwiuqphuiqgfvxqj.supabase.co`
   - **Service Role Secret**: a chave copiada, inteira e sem espaço ou quebra de linha. Uma letra a mais ou a menos e o Supabase responde 401 em todas as chamadas.
3. Selecione **DESPERT** nos nós HTTP que falam com o banco: **Montar Lote**, **Gravar Prazos** e **Concluir Execução** (robô); **Ler Convites** e **Marcar Enviado** (convites). Neles, *Authentication* já vem como *Predefined Credential Type → Supabase API*. Não use outra credencial Supabase do mesmo n8n (por exemplo **RotaCerta**): a chave é de outro projeto e o **Montar Lote** fecha com 401 `Invalid API key` antes de consultar o DJEN.

A chave secreta ignora o RLS de propósito (ADR-0001); as funções `robo_*` só aceitam ela (ou a `service_role` legada).

### Gmail

1. **Credentials → Add credential → Gmail OAuth2 API** e siga o assistente do n8n.
2. Selecione a credencial em **Enviar Resumo**, **E-mail ao Suporte** e **E-mail de Falha Geral** (robô) e **Enviar Convite** (convites).

## 3. Endereços

No nó **Configurar** de cada fluxo:

```js
const SUPABASE_URL = 'https://pcjyqwiuqphuiqgfvxqj.supabase.co'; // URL do projeto (não é segredo)
const EMAIL_SUPORTE = 'dashicorporate@gmail.com';                 // robô: quem recebe as falhas
const URL_SITE = 'https://despert-tau.vercel.app';               // convites: de onde sai o link
```

`EMAIL_SUPORTE` só é ignorado se ainda contiver o texto `troque-este`. `URL_SITE` só interrompe o fluxo de convites se ainda contiver o texto `troque-pelo-endereco`. O endereço público do site é `https://despert-tau.vercel.app`: ele entra no link do convite e não pode ser a condição que devolve lista vazia no nó **Configurar**. Com essa condição invertida o fluxo marca sucesso a cada 5 minutos e não lê a fila.

## 4. Ativar e ligar o site

1. Selecione a credencial **Supabase** também no nó **Registrar Falha** do fluxo de erros. Salve e **ative** os três fluxos (chave *Active* no topo). Isso liga os agendamentos e a Production URL do webhook.
   Depois, no fluxo do robô: **⋯ → Settings → Error workflow** e escolha *Despert - Registro de falhas do robô*. Sem isso o n8n não chama o fluxo de erros. Não ligue-o ao de convites (roda a cada 5 minutos e uma falha repetida lotaria o painel).
2. Abra o nó **Disparo pelo Site** e copie a **Production URL** (algo como `https://seu-n8n.com/webhook/monitor-prazos`). Não use a *Test URL*.
3. Entre no site com a conta dev, abra `/dashitecnology/n8n`, cole essa URL, salve e clique em **Testar conexão**. O token de cada organização já vem gerado (o Administrador troca em Configurações).

## 5. Teste ponta a ponta

1. No site, entre como Administrador (ou use **Usuários → Entrar como** no painel dev) e cadastre uma OAB em **Monitoramento**.
2. Clique em **Buscar agora**. O botão mostra "Buscando…" e, em até um minuto:
   - **Histórico** ganha uma linha "Buscar agora" com encontradas/novas;
   - os prazos capturados aparecem em **Prazos** sem recarregar a página, com o responsável preenchido;
   - o resumo chega no e-mail de alertas de quem clicou.
3. No n8n, **Executions** mostra a execução; se algo falhou, o nó em vermelho indica onde.
4. Teste o token: `curl -H 'X-Despert-Token: errado' https://seu-n8n.com/webhook/monitor-prazos`. A execução termina em **Montar Lote** sem processar ninguém. O mesmo acontece com o token certo sem clicar no botão (não há registro do Buscar agora). O token vai no cabeçalho `X-Despert-Token`; a query `?token=` ainda é aceita só para sites antigos (remova a leitura dela no nó **Configurar** depois de atualizar o site).
5. Teste o CORS, que o cabeçalho exige: `curl -i -X OPTIONS -H 'Origin: https://seu-site.com' -H 'Access-Control-Request-Method: GET' -H 'Access-Control-Request-Headers: x-despert-token' https://seu-n8n.com/webhook/monitor-prazos` deve responder com `Access-Control-Allow-Origin` e liberar o cabeçalho `x-despert-token`. O nó **Disparo pelo Site** já tem `Allowed Origins (CORS) = *`. Se atrás de um proxy (nginx, Traefik) o preflight for barrado, libere `OPTIONS` e o cabeçalho `X-Despert-Token`.

**Ordem de atualização:** importe o fluxo novo no n8n primeiro (ele aceita cabeçalho e query) e só depois publique o site.
5. Em **Equipe**, convide um e-mail seu. Em até 5 minutos o convite chega e a linha passa de "E-mail na fila" para "E-mail enviado em…".
6. Para rodar todas as organizações na hora, abra o robô e clique em **Test workflow** (gatilho "Executar manualmente").

## Onde ficam as falhas

Toda falha do robô aparece em **Execuções** (`/dashitecnology/execucoes`, filtro *Falhas*), com o detalhe completo:

| Falha | Como chega ao painel | Quem aparece em "Conta" |
| --- | --- | --- |
| DJEN fora do ar, erro ao gravar prazos (uma organização) | `robo_concluir` com `falhou = true` | a organização |
| `robo_concluir` falhou | nó **Registrar Falha ao Concluir** (`robo_registrar_falha`) | a organização |
| **Montar Lote** falhou (lote não montado) | nós **Falha Geral** e **Registrar Falha Geral** | Geral (sem organização) |
| Erro não tratado em qualquer nó (ex.: erro de código) | fluxo `erros-despert.n8n.json` | Geral (sem organização) |
| Chave do Supabase inválida (401) | **não dá para gravar**: o banco recusa até o registro da falha | nada; valem o e-mail ao suporte (rodadas agendadas e manuais) e o alerta de robô parado na Visão geral |

A função `robo_registrar_falha(origem, detalhe, org)` vem da migração `20261215000000_robo_registrar_falha.sql`: aplique-a **antes** de importar os fluxos novos.

## Problemas comuns

| Sintoma | Causa provável |
| --- | --- |
| "Buscar agora" fica em "Buscando…" e expira em 3 min | URL errada em `/dashitecnology/n8n` (Test URL em vez de Production URL), fluxo inativo, organização sem monitoramento ativo ou fluxo antigo ainda importado |
| Site diz que o robô não foi ativado pelo administrador | A URL do webhook está vazia em `/dashitecnology/n8n` |
| Nó HTTP do Supabase com 401 | Credencial com a chave `anon`/publishable em vez da secreta, credencial não selecionada no nó, ou chave colada errada (nos logs do Supabase aparece `Invalid API key` / `bad_checksum`). O robô dispara mas não grava nada no Histórico; o suporte recebe o e-mail "FALHA GERAL do robô" e o painel dev mostra o alerta de robô parado |
| Nó HTTP do Supabase com 404 em `/rpc/robo_...` | migrações da fase 4 não aplicadas, ou `SUPABASE_URL` de outro projeto |
| Resumo ou convite não chega | Credencial Gmail expirada; reautorize. A execução continua registrada no Histórico e o convite segue na fila |
| Convite fica em "E-mail na fila" | Fluxo de convites inativo, `URL_SITE` com o valor de exemplo no nó **Configurar**, ou credencial Gmail sem selecionar em **Enviar Convite** |
| Execução com status `falha` | DJEN fora do ar ou lento; o detalhe aparece no Histórico e no e-mail ao suporte |
