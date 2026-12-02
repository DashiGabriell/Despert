---
status: accepted
---

# Feriado por tribunal, dias corridos no penal e na infância e detecção restrita do prazo

Três pontos do cálculo podiam mostrar um vencimento **depois** do real, que é o erro que faz o advogado perder prazo. Corrigimos os três na captura (n8n) e na edição (aplicação), mantendo a regra duplicada do [ADR-0002](./0002-regra-de-vencimento-duplicada.md) e o teste de paridade.

1. **Feriado local por tribunal.** O feriado cadastrado pela organização ganha um tribunal (sigla do DJEN, como `TJSP`, `TRT2`). Ele só conta nos prazos daquele tribunal. Sem tribunal, conta em todos, que é o certo para Carnaval e Corpus Christi. Antes, um feriado municipal do TJSP também adiava um prazo do TRT. Prazo sem tribunal (cadastro manual sem sigla) só recebe os feriados de todos: na dúvida, menos feriados e vencimento mais cedo.
2. **Dias corridos no processo penal (CPP, art. 798) e na infância e juventude (ECA, art. 152, § 2º).** A publicação é classificada pela classe e pelo órgão. Nesses casos o prazo conta todos os dias a partir do início, sem recesso, e o vencimento que cair em fim de semana ou feriado passa para o próximo dia útil. O prazo entra sempre como **Para conferir**, com o motivo na origem, e guarda `contagem = 'corridos'` para a edição recalcular do mesmo jeito.
3. **Detecção do prazo no texto mais restrita.** Só vira "Identificado no texto" (pendente) o número que aparece numa ordem clara de intimação ("no prazo de 15 dias", "intime-se para contestar em 15 dias"). Número perto de suspensão, sobrestamento, audiência, sessão, arquivamento, prorrogação ou depois de "decorrido o prazo de", e "em N dias" sem verbo de ordem, vão para Para conferir.

Prazo possivelmente em dobro (Fazenda Pública, MP, Defensoria) só é sinalizado: o texto fala em dobro, ou todos os destinatários são entes públicos. O cálculo não dobra, porque dobrar por engano daria uma data mais tarde.

## Considered Options

- **Feriado por tribunal, com tribunal vazio = todos** (escolhido): os feriados já cadastrados continuam valendo como antes, com um aviso na tela de Configurações pedindo a sigla dos que forem locais.
- **Pausar os feriados antigos até alguém indicar o tribunal**: faria prazos de quem só cadastrou Carnaval vencerem antes do real de uma hora para outra.
- **Penal só marcado para conferir, contado em dias úteis**: a data mostrada continuaria depois da real até o advogado mexer.
- **Penal em dias corridos e para conferir** (escolhido): a data mostrada fica no mesmo dia ou antes da contagem em dias úteis, e o advogado confere.
- **Dobrar o prazo de ente público automaticamente**: o advogado particular é intimado em processos contra a Fazenda o tempo todo; dobrar adiaria prazos que não são em dobro.

## Consequences

- `feriados_organizacao` ganha `tribunal` (vazio = todos) e a chave passa a ser `(organizacao_id, data, tribunal)`. `robo_lote()` entrega cada feriado com o tribunal; o robô ainda aceita a lista antiga, só com datas.
- `prazos` ganha `contagem` (`uteis` ou `corridos`). `robo_gravar_prazos()` nunca grava `corridos` como pendente.
- A classificação (`web/src/domain/classificacao.ts`) e a detecção (`web/src/domain/deteccao.ts`) também existem em dois lugares; o nó "Processar Publicações" tem uma cópia de cada, entre `// <classificacao>` e `// <deteccao-prazo>`, e o teste de paridade compara as duas.
- Haverá mais prazos Para conferir do que antes. É o efeito desejado: conferir é mais barato que perder.
- Os prazos já gravados não mudam sozinhos; a edição recalcula com o tribunal e a contagem do prazo.
- A classificação por classe e órgão é heurística. Classe penal com nome fora da lista continua em dias úteis; a lista fica no módulo e cresce com os casos reais.
