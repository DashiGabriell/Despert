# Despert — o produto, por completo

Documento para um agente entender o Despert sem ter visto o código. Na primeira leitura, leia inteiro. Depois, use os títulos.

Se este texto divergir do código, do `GLOSSARY.md` ou de um ADR em `docs/adr/`, esses vencem e este documento deve ser atualizado. O vocabulário canônico (e as palavras a evitar) está no `GLOSSARY.md`. O porquê de cada decisão está no ADR citado. Este arquivo descreve o comportamento vigente.

O `PRODUCT.md` da raiz é um briefing curto de marca para design. Ele ainda diz que a cobrança é manual e que não há checkout. Isso foi substituído pelo [ADR-0010](adr/0010-checkout-asaas.md): a contratação mensal é pelo Checkout do Asaas. Em divergência de cobrança, valem o ADR-0010, `web/src/domain/checkout.ts` e este documento.

## O que é

O Despert é um monitor de prazos processuais para advogados no Brasil. O nome na interface é **Despert**. A assinatura é **Monitor de prazos · DJEN**. A frase da landing é: "O Diário publica. O Despert conta o prazo."

Um robô lê, em dia útil, o Diário de Justiça Eletrônico Nacional (DJEN). Identifica as publicações das OABs e dos processos que a organização monitora. Estima quantos dias a publicação concede, calcula a data de vencimento em dias úteis e grava um prazo. A aplicação mostra o que está em risco, uma agenda mensal com cada vencimento no seu dia, e manda um resumo por e-mail.

Sucesso, para o produto, é o advogado confiar na lista do Despert em vez de conferir o Diário à mão. O Despert não promete que nenhum prazo será perdido. A conferência no processo e o cumprimento do ato continuam do advogado. Essa frase está nos termos, na landing e no rodapé do app.

## Para quem

Público prioritário: o **advogado solo**. Trabalha sozinho, recebe intimações de vários tribunais, confere o DJEN à mão ou com alertas soltos e carrega sozinho o risco de perder um prazo.

Públicos secundários, no mesmo produto:

- **Escritório** com equipe (plano Escritório).
- **Departamento jurídico de empresa** (plano Corporativo). Na tela, a organização escolhe ser chamada de "Escritório" ou "Departamento jurídico".

O solo é uma organização de um membro. Não existe um segundo produto para escritório. O que muda entre os três públicos é o plano.

## Posição

Serviços de alerta (a landing cita a faixa de Escavador, Voga e DOinet) avisam que saiu uma publicação. Sistemas de gestão (Astrea, Projuris, ADVBOX) fazem o escritório inteiro, e o prazo é um módulo entre muitos. O Despert faz uma coisa, de ponta a ponta: da publicação no DJEN até a data de vencimento calculada, com o selo "Para conferir" quando o texto não dá segurança. O preço se apoia em não perder prazo, não na quantidade de funcionalidades. Não há plano anual. Não há cobrança por usuário dentro da faixa do plano.

## O que o produto faz

- Lê só o DJEN, pela API pública `https://comunicaapi.pje.jus.br/api/v1/comunicacao`. Cobertura: o que os tribunais publicam nesse Diário. Não consulta PJe, e-mail do tribunal, outros diários nem os autos.
- Monitora por **OAB com UF** e por **número de processo** (processo avulso, padrão CNJ de 20 dígitos).
- Estima os dias a partir do texto da publicação e calcula o vencimento em dias úteis.
- Mostra prazos por urgência, agenda do mês, histórico das execuções do robô e tempo sem publicação no DJEN.
- Manda resumo por e-mail.
- Manda um e-mail de boas-vindas, uma vez, a quem abre a própria organização no cadastro ([ADR-0013](adr/0013-e-mail-de-boas-vindas-pelo-n8n.md)).
- Manda alerta curto pelo Telegram, para quem ligar o próprio Telegram em Configurações ([ADR-0012](adr/0012-alerta-de-vencimento-pelo-telegram.md)).
- Permite cadastrar prazo à mão, cumprir, arquivar, editar a contagem e trocar o responsável.
- No plano com equipe: papéis, convite, auditoria e exportação CSV.
- Contratação mensal pelo Administrador, em `/checkout`, paga na página do Asaas (Pix ou cartão).

## O que o produto não faz

- Não substitui a análise do advogado nem a leitura dos autos.
- Não dobra prazo de Fazenda Pública, MP ou Defensoria: só sinaliza "Para conferir" quando o texto ou os destinatários sugerem prazo em dobro.
- A identificação de processo penal e de infância e juventude, que muda a contagem para dias corridos, é feita pela classe e pelo órgão da publicação. Classe fora da lista segue em dias úteis.
- Não garante tempestividade. Erro de digitação no DJEN, omissão do tribunal, feriado local não cadastrado ou leitura divergente do texto podem gerar data diferente da que vale no processo.
- Não acompanha juntada, conclusão ou despacho que não vira publicação no DJEN. Por isso a interface nunca chama isso de "sem andamento". O nome é **tempo sem publicação**.
- Não monitora pelo nome da parte. Homônimos no DJEN tornariam o alerta pouco confiável. O jurídico de empresa monitora pelas OABs dos advogados e por número de processo.
- Não tem audiência, reunião nem compromisso interno. Não integra com Google Agenda. A Agenda é a grade mensal dos vencimentos. Pedir sincronização com agenda externa é pedido de integração nova, não uma configuração ([ADR-0003](adr/0003-agenda-propria-sem-eventos-nem-google.md)).
- Não apaga dados por plano, downgrade ou falta de pagamento. Exclusão de dados pessoais só a pedido, por LGPD.
- Não guarda número de cartão. O cartão fica no Asaas.
- Não cobra boleto nesse checkout. Pix e cartão cabem no Checkout hospedado; boleto não ([ADR-0010](adr/0010-checkout-asaas.md)).
- Não tem plano anual.
- Não tem, hoje, um canal de contato comercial dentro do app para quem passa de 20 usuários. Acima disso a negociação é com o dev, caso a caso.
- Não inventa depoimento, logo de cliente nem número de uso. Nada disso existe no repositório. Tela de exemplo na landing leva o rótulo "Publicação de exemplo".

## Vocabulário que o agente deve usar

Use estes nomes. O `GLOSSARY.md` lista os sinônimos proibidos (deadline, trial, tenant, sem andamento, diário solto no lugar de DJEN, e outros).

| Termo | Significado |
| --- | --- |
| DJEN | Diário de Justiça Eletrônico Nacional, publicação do CNJ. Única fonte do robô. |
| Publicação | Um item do DJEN dirigido a uma OAB ou a um número de processo. Pode gerar um prazo. |
| Monitoramento | Filtro da organização: OAB+UF de um membro, ou um número de processo. |
| Processo avulso | Monitoramento por número de processo, quando a OAB dos membros não basta. |
| Prazo | Intervalo para uma manifestação, em dias, com data de vencimento. Unidade central. |
| Responsável | Membro que responde pelo prazo. Pode ser trocado. |
| Também intimados | Outros membros da organização citados na mesma publicação. Não ganham um segundo prazo. |
| Origem do prazo | De onde vieram os dias: texto, ajuste manual, ou valor padrão. |
| Para conferir | O texto não deu segurança. O advogado valida antes de confiar na data. |
| Início do prazo | Primeiro dia útil depois da publicação. Conta como dia 1. |
| Vencimento | Último dia útil em que a manifestação ainda é tempestiva. |
| Dia útil | Dia de semana que não é feriado nacional, feriado local cadastrado nem recesso. |
| Recesso forense | 20/12 a 20/01, CPC art. 220. A organização pode desligar. |
| Urgência | Quão perto está o vencimento: vencido, vence hoje, urgente, próximo, futuro. |
| Execução | Uma rodada do robô e o registro do resultado. |
| Busca agora | Disparo manual pelo botão, com intervalo e cota do plano, contados na organização. |
| Resumo diário | E-mail com vencimentos na janela, publicações novas e processos sem publicação há mais de 30 dias. |
| E-mail de boas-vindas | Mensagem única a quem abriu a organização no cadastro: três primeiros passos e o fim do teste. |
| Alerta no Telegram | Mensagem da manhã, em dia útil, com vencidos, vencendo hoje, urgentes e para conferir. Não sai se não houver nada. |
| Janela de alerta | Quantos dias à frente do vencimento o prazo entra no resumo. De 1 a 60. Padrão 7. |
| Organização | Quem contrata e é dona dos dados. Solo, escritório ou departamento jurídico. |
| Membro | Pessoa com login dentro de uma organização, com um papel. |
| Plano | Solo, Escritório ou Corporativo. Define limites. |
| Período de teste | Primeiros dias (padrão 7) de uma organização criada sozinha, com limites do Solo. |
| Período de carência | Dias depois do fim do teste ou do vencimento do pagamento, em etapas. |
| Dev | Conta que administra a aplicação inteira em `/dashitecnology`. Não é membro e não tem prazos. |
| Entrar como advogado | O dev usa as telas de um membro, na aba, sem trocar de sessão. |

## Como um prazo nasce

Há dois caminhos.

**Captura.** O robô consulta o DJEN para cada monitoramento ativo, numa janela de dias para trás (padrão 5, de 1 a 30, em dias corridos no fuso `America/Sao_Paulo`, de hoje menos N até hoje). Cada consulta pede até 100 itens. A consulta de OAB manda número e UF. A de processo manda os 20 dígitos. Publicações repetidas na mesma rodada (mesmo id do DJEN) entram uma vez.

Para cada publicação nova na organização:

1. O HTML do teor é limpo (tags, entidades, espaços). O texto guardado corta em 20.000 caracteres.
2. O robô estima os dias (seção seguinte).
3. Calcula as datas (seção de contagem).
4. O banco grava **um prazo por publicação por organização**. O índice único é `(organizacao_id, djen_id)`. Republicar a mesma comunicação não duplica o prazo.
5. O status gravado é `pendente` quando a origem é "Identificado no texto", a contagem é em dias úteis e há vencimento. Qualquer outro caso (`CONFERIR`, padrão, dias corridos ou vencimento impossível) grava `conferir`.

**Cadastro manual.** Um membro com permissão de editar prazo informa processo CNJ, vencimento e, se quiser, início, dias, tribunal, tipo e observações. A origem fica "Cadastro manual" e o status "pendente". O vencimento sugerido usa os feriados locais do tribunal informado e conta em dias úteis. O `djen_id` recebe o prefixo `manual-`. Prazo manual não entra no tempo sem publicação nem na lista de processos parados do resumo.

Campos que a captura preenche, quando o DJEN manda: processo (com máscara), tribunal (sigla), órgão, tipo (tipo de comunicação e tipo de documento), classe, partes (destinatários com polo), link (ou `https://comunica.pje.jus.br/` se faltar), teor, datas e origem.

## Como os dias são lidos no texto

A função está no nó **Processar Publicações** do workflow `n8n/monitor-prazos-djen-supabase.n8n.json`. O texto vai para minúsculas. Números por extenso reconhecidos: um/uma, dois/duas, três, quatro, cinco, seis, sete, oito, nove, dez, onze, doze, quinze, vinte, trinta, quarenta, sessenta, noventa.

A regra está em `web/src/domain/deteccao.ts`, com cópia no nó, e o teste de paridade compara as duas ([ADR-0011](adr/0011-feriado-por-tribunal-dias-corridos-e-deteccao-restrita.md)).

Procura trechos no formato `(prazo|em|dentro de)` + até duas palavras + opcional `de` + número de 1 a 365 ou palavra da lista + opcional `(15)` ou `(quinze)` + `dia`/`dias`. Cada número achado é **claro** ou **duvidoso**:

- Claro: âncora `prazo` ou `dentro de` ("no prazo de 15 dias"), ou `em N dias` numa frase com verbo de ordem (intime-se, manifeste-se, apresente, junte, comprove, pague, recolha, contrarrazoe…).
- Duvidoso: `em N dias` sem verbo de ordem, ou qualquer número numa frase que fala em suspensão, sobrestamento, audiência, sessão, pauta, arquivamento, prorrogação, dilação, adiamento ou aguardar, ou logo depois de "após/decorrido/transcorrido/esgotado o prazo de".

| O que achou | Dias usados | Origem gravada | Selo |
| --- | --- | --- | --- |
| Um único número, claro | Esse número | `Identificado no texto` | Pendente |
| Um único número, duvidoso | Esse número | `Prazo de N dias citado fora de uma ordem clara de intimação - CONFERIR` | Para conferir |
| Vários números diferentes | O menor | `Mais de um prazo no texto (… dias) - usado o menor, CONFERIR` | Para conferir |
| Nenhum dia, mas um número de horas | `max(1, teto(horas / 24))` | `Prazo em horas (Nh) - CONFERIR` | Para conferir |
| Nada | Prazo padrão da organização (padrão 15, de 1 a 365) | `Padrão (N dias) - não identificado no texto` | Para conferir |

Depois da leitura dos dias, a publicação é classificada (`web/src/domain/classificacao.ts`, com cópia no nó):

- **Dias corridos** quando a classe ou o órgão indicam processo penal (ação penal, inquérito, habeas corpus, execução penal, júri, vara ou câmara criminal…) ou infância e juventude (ato infracional, adoção, poder familiar, vara da infância e juventude). A origem ganha `Processo penal: contado em dias corridos (CPP, art. 798) - CONFERIR` ou `Infância e juventude: contado em dias corridos (ECA, art. 152, § 2º) - CONFERIR`, e o prazo guarda `contagem = corridos`.
- **Possível prazo em dobro** quando o texto fala em dobro, ou quando todos os destinatários são entes públicos, Ministério Público ou Defensoria. Só acrescenta o aviso à origem e manda conferir; os dias não são dobrados.

"Para conferir" também dispara se a origem contiver `Padrão` ou `CONFERIR`, ou se o status for `conferir`, enquanto o prazo estiver em aberto. Prazo cumprido ou arquivado não pede conferência.

Quando o advogado edita a contagem (dias, início ou vencimento), a origem passa a "Ajustado manualmente" e, se estava em conferir, o status volta a pendente. Se ele só tira de conferir sem mudar a contagem, a origem passa a "Conferido pelo advogado".

## Como a data de vencimento é contada

A mesma regra existe em dois lugares, de propósito ([ADR-0002](adr/0002-regra-de-vencimento-duplicada.md)):

- No robô, na captura (`n8n/…json`, trecho entre `// <regra-vencimento>` e `// </regra-vencimento>`).
- Na aplicação, quando alguém edita ou cria um prazo (`web/src/domain/dias.ts`).

O teste `web/src/domain/paridade-n8n.test.ts` compara os dois trechos. Mudou um, mude o outro. A especificação que os dois seguem é esta.

Datas de prazo são calendário `AAAA-MM-DD`, sem hora. A conta usa UTC só para não escorregar de dia.

**Não é dia útil:** sábado, domingo, Sexta-feira Santa (dois dias antes do domingo de Páscoa), e estes feriados nacionais fixos: 01/01 Confraternização Universal, 21/04 Tiradentes, 01/05 Dia do Trabalho, 07/09 Independência, 12/10 Nossa Senhora Aparecida, 02/11 Finados, 15/11 Proclamação da República, 20/11 Consciência Negra, 25/12 Natal.

**Também não é dia útil**, se estiver cadastrado na organização para o tribunal do prazo ou para todos os tribunais: feriado estadual, municipal ou suspensão de expediente. A sigla do feriado é comparada com a do prazo (a que o DJEN manda) em maiúsculas e sem hífens ou espaços. Feriado de outro tribunal não conta. Prazo sem tribunal só considera os feriados de todos. **E**, se a organização não desligou o recesso (o padrão é ligado): qualquer dia de 20/12 a 20/01, inclusive.

A captura deriva quatro datas, nesta ordem:

1. **Disponibilização** — a data que o DJEN informa (`data_disponibilizacao`).
2. **Publicação** — o primeiro dia útil **depois** da disponibilização. É o que o CPC trata como o dia em que a intimação se considera publicada.
3. **Início do prazo** — o primeiro dia útil **depois** da publicação. É o dia 1 da contagem.
4. **Vencimento** — a partir do início, avança dias úteis até completar N, e o dia de início já vale como dia 1. Um prazo de 1 dia vence no próprio início, se o início for dia útil.

**Dias corridos** (processo penal, infância e juventude): publicação e início seguem as regras acima, mas sem recesso. A partir do início, que vale como dia 1, contam todos os dias, sem pular fim de semana, feriado ou recesso. Se o último dia não for dia útil (fim de semana, feriado nacional ou feriado local do tribunal), o vencimento passa para o próximo dia útil. Com isso a data fica no mesmo dia ou antes da contagem em dias úteis.

Exemplo, sem feriado local e com recesso desligado nessa época: disponibilização em 30/09/2026 (quarta). Publicação em 01/10/2026. Início em 02/10/2026 (dia 1 de um prazo de 15 dias). 12/10 é feriado nacional e não conta. O 15º dia útil cai em 23/10/2026.

Feriado local cadastrado **depois** não reescreve sozinho os prazos já gravados. A landing diz isso: feriados novos valem nos cálculos seguintes; os prazos que já existem se ajustam na edição, que recalcula.

Sem data de disponibilização legível, publicação, início e vencimento ficam vazios e o prazo entra como "Para conferir".

## Responsável

Uma publicação que cita duas OABs da mesma organização gera **um** prazo.

1. O responsável é o dono da primeira OAB da organização que aparece na lista de advogados da publicação. As outras OABs da casa vão para `tambem_intimados`.
2. Se nenhuma OAB da casa aparece, o responsável é quem cadastrou o processo avulso cujo número (só dígitos) bate com o da publicação.
3. Se nenhum dos dois existe, o responsável é o Administrador mais antigo.

O dono da OAB precisa ser Administrador ou Advogado, com a OAB ativa. Advogado só altera a própria OAB. No limite "1 por advogado", no máximo uma OAB ativa por pessoa.

Quando um membro sai, ou deixa de ser Advogado/Administrador: a OAB dele é pausada; os prazos em aberto e os processos avulsos dele passam para um Administrador. Sempre sobra pelo menos um Administrador.

"Meus prazos", na lista e na agenda, é um filtro. Em organização com mais de um membro ele começa ligado (o próprio usuário). Todos os membros **veem** todos os prazos da organização. No solo, o filtro de responsável não aparece.

O resumo por e-mail trata "meus" como: prazos em que a pessoa é responsável **ou** também intimada. O padrão, se a pessoa não escolheu: Advogado vê "meus"; Administrador, Assistente e Leitura veem "todos".

## Tempo sem publicação

Dias **corridos** entre a disponibilização da publicação mais recente do processo no DJEN e hoje. Junta todos os prazos daquele número (qualquer status, cumprido inclusive). A chave do processo são só os dígitos, então a máscara do CNJ não separa o mesmo processo.

Não entra: prazo manual, prazo sem número, andamento que não gerou publicação. Processo em que **todos** os prazos estão arquivados não entra na lista do resumo.

Na tela de prazos dá para filtrar "mais de 15, 30, 60 ou 90 dias" e ordenar do processo mais parado para o mais recente. No detalhe, o texto explica o que a conta mede. No resumo (exceto o turno das 12:00), entram os processos parados há **mais de 30 dias**, no máximo 10, do mais parado ao menos, respeitando o escopo "meus" ou "todos" de quem recebe.

## Status, urgência e o que a lista mostra

Status do prazo: `pendente`, `conferir`, `cumprido`, `arquivado`. Em aberto = pendente ou conferir.

Urgência, só para prazo em aberto, comparando o vencimento com o dia de hoje (data local da aplicação):

| Condição | Urgência | Selo |
| --- | --- | --- |
| Cumprido ou arquivado | fechado | "Cumprido" ou "Arquivado" |
| Sem vencimento | sem data | "Sem data" |
| Vencimento anterior a hoje | vencido | "Vencido há N dias" |
| Vence hoje | hoje | "Vence hoje" |
| Falta 1 dia | urgente | "Amanhã" |
| Faltam 2 ou 3 dias | urgente | "Em N dias" |
| Faltam 4 a 7 dias | próximo | "Em N dias" |
| Faltam 8 dias ou mais | futuro | "Em N dias" |

Os cinco números do topo da lista de prazos contam só os em aberto: vencidos, vencem hoje, vencem nesta semana (hoje + urgente + próximo, ou seja, até 7 dias), para conferir, e o total de abertos. No celular, a aba Prazos mostra um contador dos críticos.

Filtros da lista: texto (processo, tribunal, órgão, tipo, classe, partes, teor, observações), status (abertos, todos, ou um status), atalhos (vencido, hoje, semana, conferir, abertos), responsável, tempo sem publicação, ordem por vencimento ou por tempo sem publicação.

Cumprir grava `cumprido` e a data `cumprido_em` na hora, se ainda não havia. Arquivar tira o prazo da lista de abertos. Excluir é definitivo para aquele registro e só Administrador e Advogado podem.

## Telas de quem usa

Visitante sem sessão em `/` vê a landing. Quem já entrou vai para `/prazos` (o dev, para o painel). Rotas desconhecidas voltam para `/`.

| Rota | Quem | O que é |
| --- | --- | --- |
| `/` | Público, ou app se logado | Landing: promessa, exemplo de publicação, contagem, planos, perguntas, teste de 7 dias sem cartão. |
| `/login` | Público | Entrar ou criar conta. Criar conta exige aceite dos termos e da privacidade. |
| `/termos`, `/privacidade` | Público | Textos em `web/src/domain/legal.ts`. Atualizados em 2026-11-16. |
| `/convite/:token` | Quem foi convidado | Aceita o convite. O e-mail da conta tem de ser o do convite. Vale 7 dias. |
| `/prazos` | Membro | Lista, indicadores, filtros, cumprir, exportar (se o plano permitir), guia de início se ainda não há publicação. |
| `/agenda` | Membro | Mês. Cada vencimento no seu dia. Clique num dia cria prazo manual, se a pessoa pode editar e a organização aceita escrita. |
| `/monitoramento` | Membro | OABs e processos avulsos. Ativar, pausar, cadastrar. Advogado mexe na própria OAB. |
| `/historico` | Membro | Execuções: data, origem (automática 07:00, manual no n8n, Busca agora), encontradas, novas, ok ou falha, detalhe. |
| `/configuracoes` | Membro | Alertas pessoais. Plano e contratação, só o Administrador. Robô, feriados e token, só o Administrador. |
| `/checkout` | Administrador | Escolhe Solo, Escritório ou Corporativo e abre a página do Asaas. |
| `/checkout/retorno` | Administrador | Volta do Asaas: pago, cancelado ou expirado. **Não libera o plano.** |
| `/equipe` | Administrador, e só se o plano tem papéis | Convites, papéis, saída de membro. |
| `/auditoria` | Administrador, e só se o plano tem auditoria | Registro da organização e exportação CSV do período. |
| `/dashitecnology/…` | Dev | Painel da aplicação inteira. |

No celular, a barra inferior tem Prazos, Agenda e Monitoramento, um botão central de novo prazo, e o resto em "Mais". O app pode ser instalado (PWA). Instalado, mostra um vídeo de abertura uma vez por abertura, exceto se o sistema pede redução de movimento.

A lista e o histórico atualizam sem recarregar: `prazos` e `execucoes` estão na publicação em tempo real do Supabase.

### Guia da primeira vez

Se ainda não há publicação capturada, a tela de prazos mostra três passos: cadastrar OAB ou processo; esperar o dev conectar o robô; clicar em Busca agora. Dá para criar um prazo manual antes disso. O guia não inventa dados de exemplo.

### Configurações

**Pessoais** (cada membro): e-mail do resumo, janela de alerta (1 a 60 dias), escopo "meus prazos" ou "todos". A conta nova já nasce com o próprio e-mail como destino.

**Alerta no Telegram** (cada membro, todos os planos): "Conectar Telegram" gera um código de 30 minutos e abre o bot (`t.me/<bot>?start=<código>`); ao tocar em Iniciar, o robô grava o chat e a tela passa a "Ligado". "Desconectar" ou /parar no bot desligam. O dev, ao entrar como advogado, não liga nem desliga o Telegram de ninguém. Sem `VITE_TELEGRAM_BOT` no site, o cartão não aparece. Detalhes no [ADR-0012](adr/0012-alerta-de-vencimento-pelo-telegram.md).

**Da organização** (só Administrador): dias para trás na busca (1 a 30, padrão 5), prazo padrão quando o texto não informa (1 a 365, padrão 15), considerar recesso forense (padrão sim), token do Busca agora. O token é único, gerado sozinho, e pode ser trocado. Sem ele conferir, o robô ignora o disparo.

**Feriados e suspensões locais** (só Administrador): uma data, uma descrição e, opcionalmente, a sigla do tribunal (como aparece nos prazos: TJSP, TRT2, TRF3). Com tribunal, só conta nos prazos dele; sem tribunal, em todos. Não duplica a mesma data para o mesmo tribunal. Quando há feriado valendo para todos, a tela avisa que isso só está certo para Carnaval, Corpus Christi e afins, e que feriado estadual ou municipal deve ser cadastrado de novo com o tribunal. Os nacionais não se cadastram: já entram na conta.

**Plano** (só Administrador vê): nome do plano, situação (teste, ativa, aviso, somente leitura, suspensa), fim do teste ou vencimento da mensalidade, e o link "Contratar ou renovar".

## Organização, papéis e convite

No código o tenant se chama `organizacao`. Uma pessoa pode ser membro de várias organizações (dois escritórios, correspondente) e troca por um seletor. A escolha fica no `localStorage` (`despert:organizacao:<userId>`). Se a preferida não existir mais, vale a organização mais antiga da pessoa.

Papéis e o que cada um pode fazer. O banco repete esta matriz; mudar um lado exige mudar o outro (`web/src/domain/permissoes.ts` e o RLS).

| Ação | Administrador | Advogado | Assistente | Leitura |
| --- | --- | --- | --- | --- |
| Ver prazos e agenda | sim | sim | sim | sim |
| Criar, editar, cumprir, trocar responsável | sim | sim | sim | não |
| Excluir prazo | sim | sim | não | não |
| Monitoramentos | sim | sim (a própria OAB) | não | não |
| Feriados, robô, token, nome da organização | sim | não | não | não |
| Equipe e convites | sim | não | não | não |
| Ver o plano e contratar | sim | não | não | não |
| Ver auditoria da organização | sim | não | não | não |
| Exportar prazos em CSV | sim | sim | não | sim |
| Exportar auditoria | sim | não | não | não |
| Busca agora | sim | sim | sim | não |

No plano Solo, `papeis` é falso: a interface de equipe não aparece e o banco recusa papel que não seja Administrador.

Convite: o Administrador informa e-mail e papel. O link é `/convite/<token>`. O e-mail sai pelo fluxo n8n `convites-despert`, a cada 5 minutos. Enquanto o n8n não estiver com a URL do site configurada, nenhum e-mail sai, e o Administrador ainda copia o link. Reenviar renova 7 dias e devolve o e-mail à fila. Cancelar existe. Membros mais convites ainda pendentes ocupam vaga no limite de usuários. Convite expirado não ocupa. Só a conta com aquele e-mail, já confirmado, aceita.

OAB: número com no máximo 8 dígitos e uma das 27 UFs. Não cadastra a mesma OAB/UF duas vezes na organização. Processo avulso: 20 dígitos, máscara `NNNNNNN-DD.AAAA.J.TR.OOOO`.

## Planos, preços, teste e carência

Preços mensais de lançamento ([ADR-0009](adr/0009-precos-dos-planos-no-lancamento.md)), em `web/src/domain/precos.ts`. O navegador não escolhe o valor: o servidor manda o preço do plano.

| | Solo | Escritório | Corporativo |
| --- | --- | --- | --- |
| Preço | R$ 79,90 | R$ 397,90 | R$ 849,90 |
| Usuários | 1 | 2 a 10 | 11 a 20 |
| OABs | 1 | 1 por advogado | 1 por advogado |
| Processos avulsos | 10 | 50 | 70 |
| Buscas automáticas em dia útil | 1, às 07:00 | 2, às 07:00 e às 12:00 | 2, às 07:00 e às 12:00 |
| Busca agora | 1 por dia, intervalo mínimo 30 min | 15 por dia, intervalo 10 min | 20 por dia, intervalo 10 min |
| Papéis além do Administrador | não | sim | sim |
| Auditoria e exportação CSV | não | sim | sim |
| Histórico de execuções | ilimitado | ilimitado | ilimitado |

Acima de 20 usuários continua Corporativo, com limite de usuários ajustado pelo dev e preço negociado. O dev pode sobrescrever qualquer limite de uma organização. Faixas aceitas no ajuste: usuários 1–500, OABs 0–500 ou "por advogado", processos 0–5000, buscas automáticas 1–2, intervalo do Busca agora 1–1440 minutos, Busca agora por dia 0–500, papéis sim/não, auditoria sim/não.

A cota do Busca agora é da organização inteira, zera à meia-noite de Brasília e não acumula. Aviso de limite "perto" aparece a partir de 80% do uso.

O que não muda com o plano: captura, cálculo em dias úteis, alerta de vencimento e resumo. Nada é apagado por troca de plano.

**Teste.** Conta criada em `/login` ganha uma organização em situação `teste`, com os limites do Solo, por `dias_teste` (padrão 7, o dev pode pôr de 1 a 90). Para testar com equipe, o dev ajusta o plano ou os limites no painel. O teste não pede cartão.

**Carência**, depois que o teste acaba ou que `pago_ate` passa. Os números são o padrão; o dev altera em configuração do sistema (aviso 0–60, total 0–120, e o aviso não pode passar do total).

| Dia da carência | Etapa | O que acontece |
| --- | --- | --- |
| 0 (ainda no teste ou pago) | teste ou ativa | Uso normal. |
| 1 até `carencia_aviso_dias` (padrão 5) | aviso | Tudo funciona. O Administrador vê o aviso. O resumo dele avisa que o pagamento venceu. |
| Dia seguinte até `carencia_total_dias` (padrão 15) | leitura | Membros não alteram nada. O robô continua buscando e avisando. Exportação continua. |
| Depois disso | suspensa | O robô para de buscar essa organização. Os dados ficam para consulta e exportação. |

A etapa é calculada na hora pelas datas (`etapa_de` no banco, `etapaDaOrganizacao` no app). Não há tarefa que "vire o dia".

**Downgrade ou limite estourado.** Nada se apaga. Ao aplicar um plano menor, os monitoramentos ativos mais novos acima do limite são pausados e os usuários excedentes viram Leitura. Enquanto houver excesso, não se adiciona usuário, OAB nem processo. Quem escolhe o que continua ativo é o Administrador.

**Checkout.** Só o Administrador, e não enquanto o dev está "entrando como" alguém. Ele escolhe o plano em `/checkout`. O Despert abre a página hospedada do Asaas. A referência do pagamento é `organizacaoId:plano`. O retorno do navegador (`/checkout/retorno?resultado=pago|cancelado|expirado`) só explica o que aconteceu naquela página. Quem libera é o webhook `CHECKOUT_PAID`, conferido pelo token do Asaas, chamando `registrar_checkout_pago`. Isso, uma vez por evento:

- marca a organização como `ativa`;
- grava o plano escolhido;
- estende `pago_ate` em um mês, a partir do vencimento atual se ele ainda não passou, senão a partir de hoje (o dia do mês se mantém; 31/01 + 1 mês cai no último dia de fevereiro).

O mesmo evento não estende duas vezes. O dev continua podendo registrar um pagamento e ajustar limites no painel, fora do Asaas.

Plano menor escolhido no checkout usa a mesma regra de excesso: pausa ou vira Leitura, sem apagar.

## O robô

Dois workflows importáveis, n8n self-hosted com HTTPS público:

- `n8n/monitor-prazos-djen-supabase.n8n.json` — a captura.
- `n8n/convites-despert.n8n.json` — e-mail de convite a cada 5 minutos.

O n8n entra com a chave `service_role` do Supabase, que ignora o RLS de propósito ([ADR-0001](adr/0001-multitenancy-rls-fora-do-rls.md), ainda válido quanto a isso; o dono dos dados passou a ser a organização no [ADR-0007](adr/0007-organizacao-e-o-tenant.md)). As regras de quem buscar, de quem é o responsável e de quem recebe e-mail estão em funções `robo_*` no `supabase/schema.sql`, testadas em `supabase/tests/robo_organizacao.sql`. O n8n consulta o DJEN, calcula o vencimento e manda os e-mails.

**Quando roda.**

- Seg–sex 07:00: todas as organizações que não estão suspensas.
- Seg–sex 12:00: só as com 2 buscas automáticas no plano (Escritório e Corporativo, ou um Solo cujo dev subiu esse limite).
- Executar manualmente no n8n: todas.
- Busca agora: só a organização do token, e só se o site tiver registrado o disparo nos últimos 5 minutos ainda não processado. Cada registro libera uma busca. Token errado, ou token certo sem o clique, não processa ninguém.

O botão, no navegador, faz GET na URL de produção do webhook com o token no cabeçalho `X-Despert-Token`, fora da URL ([ADR-0004](adr/0004-busca-agora-get-direto-no-navegador.md)). O resultado da execução aparece na tabela de execuções; se o navegador não conseguir chamar o robô (rede ou CORS), o site desfaz o registro do disparo e avisa. O botão fica em "Buscando…" até a execução surgir, no máximo 3 minutos. Antes de disparar, o banco confere etapa (leitura e suspensa recusam), intervalo mínimo e cota do dia.

A URL do webhook é **uma só**, em `configuracao_sistema`, lida por qualquer autenticado e alterada só pelo dev em `/dashitecnology/n8n` ([ADR-0006](adr/0006-url-do-webhook-global-e-exclusiva-do-dev.md)). Sem URL, o botão pede para aguardar o administrador do sistema. A URL não é segredo: sem token válido o robô não processa.

**Resumo.** Um e-mail por membro, com a janela e o escopo dele.

- Depois das 07:00 (e da execução manual do n8n): sai sempre, mesmo sem nada na janela.
- Às 12:00: só quem tem publicação nova. Não lista processos parados.
- No Busca agora: só quem clicou.
- Conteúdo: vencimentos dentro da janela de alerta, publicações novas, e (fora das 12:00) até 10 processos sem publicação há mais de 30 dias.
- Se a rodada daquela organização falhou: o resumo avisa para conferir o Diário à mão, e o suporte recebe o detalhe — se `EMAIL_SUPORTE` no nó Configurar não for o endereço de exemplo.
- Nas etapas aviso e somente leitura, o Administrador também recebe o aviso de pagamento vencido.

Uma falha no DJEN ou na gravação de uma organização não para as outras. Vira execução com status `falha`.

Origens gravadas no histórico: `agendado` (a automática das 07:00), `manual` (disparo no n8n), `site` (Busca agora).

## Quem administra o produto (dev)

Papel em `auth.users.raw_app_meta_data.app_role = 'dev'`. Só a `service_role` grava isso; o usuário não se promove. O RLS libera tudo ao dev por `is_dev()`, que lê o papel na tabela de usuários, não no JWT — rebaixar vale na consulta seguinte ([ADR-0005](adr/0005-papel-dev-no-app-metadata.md)). O site também pergunta `is_dev()` ao carregar, porque o papel na sessão só muda quando o token renova.

O dev não é membro de organização e não tem prazos. Não pode tirar o próprio papel, se bloquear nem se excluir.

Painel `/dashitecnology`:

| Modo | Função |
| --- | --- |
| `visao-geral` | Métricas de todas as contas, estado do robô, últimas falhas. |
| `usuarios` | Criar conta, redefinir senha, promover ou rebaixar dev, bloquear, excluir, trocar token, entrar como. |
| `organizacoes` | Plano, limites, `pago_ate`, situação, ajustes. |
| `dados` | Ler prazos, monitoramentos, feriados, configuração e execuções de qualquer organização. |
| `execucoes` | Todas as rodadas, com filtro. |
| `n8n` | URL do webhook, teste de conexão, disparo de busca. |
| `auditoria` | Ações dos devs e, nos planos com auditoria, as alterações dos membros. |

Criar conta, senha, bloqueio, exclusão e troca de papel passam pela Edge Function `admin`, que confere o papel no banco de novo. "Entrar como" não troca a sessão: o dev continua dev e a aba guarda, no `sessionStorage`, o `user_id` de quem ele está vendo. Cada alteração nessa atuação vai para a auditoria. Na tela da organização, o dev aparece como "Suporte Despert".

## Dados, isolamento e auditoria

Dono dos dados: a organização. Tabelas de negócio levam `organizacao_id`. Um membro só lê e escreve organizações às quais pertence. Esquecer a policy de uma tabela vaza dados entre organizações.

O `user_id` que resta nas linhas é o autor (na captura, o responsável). Segredos não entram no repositório. O site só recebe a URL do Supabase e a chave pública `anon`. A `service_role` fica no n8n e na Edge Function.

Auditoria (`auditoria`): insert, update e delete feitos com sessão em prazos, monitoramentos, feriados, configurações, organização, membros e convites. Ação de dev é sempre registrada. Ação de membro só entra se o plano tem auditoria. O robô, sem sessão de usuário, não entra nesse gatilho; o rastro dele é a tabela `execucoes`. Em update, `antes` e `depois` guardam só o que mudou. Tokens aparecem como `•••`.

Qualquer membro vê, no detalhe de um prazo, o histórico **daquele** prazo (status, vencimento, responsável, início, dias, observações), via `alteracoes_do_prazo`. A auditoria geral da organização é só do Administrador, e só no plano que inclui.

Exportação é CSV montado no navegador para o Excel em pt-BR: BOM UTF-8, separador `;`, vírgula decimal, datas `dd/mm/aaaa`. Exportar prazos usa os filtros da tela. Exportar auditoria usa o período. As duas funções do banco conferem papel e plano, registram a exportação e continuam valendo com o acesso suspenso.

Cadastro: e-mail e senha pelo Supabase Auth, com confirmação de e-mail ligada. O remetente padrão do Supabase não serve para abrir o cadastro ao público; produção precisa de SMTP próprio. Cada conta nova ganha organização em teste, linha de configuração pessoal e configuração da organização com token.

Isolamento tem teste SQL em `supabase/tests/` (RLS entre organizações, papéis, limites, robô, auditoria). Roda-se dentro de transação desfeita.

## Marca e tom

Identidade que o app já usa. Detalhe para postagem está em `brand.md`.

- Selo: lacre vinho com "D" dourado. `web/public/logo-despert-256.png` e `web/public/logo-despert.png`.
- Cores: vinho `#8B1E2D`, azul-marinho `#14213D`, dourado `#C9A227` (em texto longo sobre papel claro, `#735A0C`), papel `#F8F5EF`, texto `#191F2E`.
- Títulos: Cormorant Garamond. Texto: Source Serif 4.
- Tom: pt-BR, direto, sóbrio, de colega de profissão. Sem promessa de resultado. Sem emoji nas peças de marca.
- Ilustração de escritório: `web/public/bg-login-desktop.webp` e `bg-login-mobile.webp`.
- Handle de Instagram: ainda não definido. Não inventar `@`.
- Rodapé de postagem: "O Diário publica. O Despert conta o prazo."

Conteúdo de Instagram segue a skill `carrossel-despert`, não o renderizador Pillow da skill global.

## Onde cada regra vive

| Regra | Onde mudar |
| --- | --- |
| Dia útil, feriado nacional, feriado por tribunal, recesso, dias corridos, vencimento | `web/src/domain/dias.ts` e o trecho espelhado no workflow n8n |
| Leitura dos dias no texto | `web/src/domain/deteccao.ts` e o trecho espelhado no workflow n8n |
| Dias corridos (penal, infância) e possível prazo em dobro | `web/src/domain/classificacao.ts` e o trecho espelhado no workflow n8n |
| Leitura dos dias no texto da publicação | Nó Processar Publicações do workflow n8n |
| Urgência, selo, filtros, indicadores | `web/src/domain/urgencia.ts`, `selo.ts`, `filtros.ts`, `indicadores.ts` |
| Tempo sem publicação | `web/src/domain/publicacoes.ts` e `robo_processos_parados` |
| Limites, etapa, carência | `web/src/domain/planos.ts` e `limites_padrao` / `etapa_de` no schema |
| Preço | `web/src/domain/precos.ts` |
| Checkout | `web/src/domain/checkout.ts`, tabela `checkouts`, `registrar_checkout_pago` |
| Papéis | `web/src/domain/permissoes.ts` e as policies |
| Edição e origem do prazo | `web/src/domain/edicao.ts` |
| Quem o robô busca e o que o e-mail contém | `robo_lote`, `robo_gravar_prazos`, `robo_concluir` |
| Vocabulário | `GLOSSARY.md` |
| Porquê | `docs/adr/` |

Regras de prazo não ficam dentro de componente React. Ficam em `web/src/domain/` e têm teste.

## Stack, em uma frase cada

- `web/` — Vite, React, TypeScript estrito, Tailwind, Vitest. Publicada na Vercel com a raiz do projeto em `web`. Variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
- `supabase/` — Postgres, Auth, RLS, Realtime, Edge Function `admin`. O schema inteiro é `supabase/schema.sql`, idempotente.
- `n8n/` — robô e convites, na VPS, com Gmail para os e-mails.
- Asaas — checkout hospedado e webhook de pagamento confirmado.

Subir do zero, nesta ordem: schema no Supabase, site na Vercel, workflows no n8n, Edge Function `admin`, URL do webhook no painel dev, OAB no Monitoramento, Busca agora. O passo a passo operacional está nos README de `supabase/`, `n8n/` e da raiz. Este documento não o repete.
