---
name: postagem-despert
description: Cria postagens de uma imagem só (post fixo de feed, quadrado ou story) do Despert (monitor de prazos, DJEN), no mesmo estilo visual dos carrosséis e das postagens de referência, com cartela em HTML renderizada pelo Chrome em JPG. Use quando pedirem "post", "postagem", "post único", "imagem para o feed", "story", "arte para Instagram" ou "post fixo" deste projeto. Para vários slides em sequência, use carrossel-despert.
---

# Postagem Despert (uma imagem só)

Produz **um post de uma imagem**, com a mesma identidade dos carrosséis: selo de lacre no topo, kicker dourado, título azul-marinho com a palavra de destaque em vinho, cartões, rodapé "O Diário publica. O Despert conta o prazo.". É a mesma cartela do carrossel, sem a numeração `NN/TT`.

Antes de tudo, leia `ESTILO.md` (regras visuais, valem para posts e carrosséis) e `brand.md`.

## Quando usar cada skill

| Pedido | Skill |
|---|---|
| Uma imagem (feed 4:5, quadrado 1:1 ou story 9:16) | **esta** |
| Vários slides em sequência (carrossel) | `carrossel-despert` |
| Kit de postagens com legenda e botão "Copiar" num HTML (grupos) | `post-deck` |

## Formatos

| Formato | Tamanho | Como pedir no HTML | Uso |
|---|---|---|---|
| **4:5** (padrão) | 1080x1350 | `<body>` sem classe | feed, melhor ocupação de tela |
| 1:1 | 1080x1080 | `<body class="f-1x1">` | feed quadrado, quando o conteúdo é curto |
| 9:16 | 1080x1920 | `<body class="f-9x16">` | stories e reels (o CSS já reserva a zona segura) |

Sem formato indicado pelo usuário: 4:5. O renderizador lê a classe e ajusta o tamanho sozinho.

## Fontes de verdade (ler antes de escrever)

| O quê | Onde |
|---|---|
| Regras visuais (as mesmas dos carrosséis) | `ESTILO.md` |
| Cores, fontes, logo, tom, o que não inventar | `brand.md` |
| Vocabulário e regras de prazo | `GLOSSARY.md` |
| Produto, público, planos | `PRODUCT.md`, `docs/produto.md` |
| Estratégia de conteúdo (gancho, legenda, alt text) | `.agents/skills/instagram-carousel-skill/` (só estratégia; ignore render e postagem automática) |
| CSS e componentes | `carrosseis/_base/estilo.css` |
| Referência visual | `_referencias/reestilizacao/postagens/` (10 postagens), `postagens/` (exemplos prontos) |
| Lista e status | `postagens/PLANO.md` |

## Fluxo

1. **Entender o pedido:** tema, objetivo (salvar, enviar ou comentar) e formato. Pergunte só o que bloqueia.
2. **Escolher o tipo de post** (abaixo) e escrever **5 ganchos** de até 8 palavras. O usuário escolhe um (se ele já deu o texto, pule).
3. **Propor o conteúdo** da cartela em poucas linhas e esperar aprovação: kicker, título (até 8 palavras), corpo (até 25 palavras) e o componente visual. Uma ideia só. Regra de prazo apenas com o que está em `GLOSSARY.md`; interpretação jurídica nova é sinalizada ao usuário, que faz a revisão final.
4. **Montar `postagens/NN-slug/post.html`** copiando `postagens/01-inicio-do-prazo/post.html` (4:5) ou `02-suspender-nao-e-zerar/post.html` (1:1). Uma única `<section class="slide" id="s01">` com `<article class="ct">`. No topo à direita vai um chip de categoria (`<span class="chip chip-coin">Dica de prazo</span>`), não o número. Para story, adicione `class="f-9x16"` ao `<body>`.
5. **Renderizar** a partir da raiz do pacote:

   ```
   python carrosseis/render_html.py postagens/NN-slug
   ```

   Gera `out/post.jpg` (e `out/cover-grid.png` em 4:5, prévia do grid do perfil).
6. **Inspecionar** (obrigatório): abrir `out/post.jpg` em tamanho real. Procurar texto cortado, palavra sozinha na última linha, chip estourando, conteúdo colado no rodapé ou vazio grande sobrando. Ajustar e renderizar de novo.
7. **Escrever `legenda.md`** na pasta do post: legenda (primeiras palavras com a busca principal; no máximo 5 hashtags), alt text, observações de revisão e como gerar de novo. Modelo: `postagens/01-inicio-do-prazo/legenda.md`.
8. **Atualizar `postagens/PLANO.md`** e **entregar** com os caminhos e os pontos que o usuário precisa revisar.

## Tipos de post (escolha um)

| Tipo | Quando | Componentes principais |
|---|---|---|
| **Dica de prazo** | Uma regra, uma conta | `.painel` → `.seta` → `.resultado` |
| **Mito x fato** | Corrigir erro comum | `.colunas` com `.col.fraca` (mito) e `.col.forte` (fato) |
| **Passo a passo curto** (até 4 passos) | Processo | `.passos` + `.passo` |
| **Exemplo de contagem** | Mostrar a conta com datas | `.semana` + `.dia` (rótulo "exemplo ilustrativo") |
| **Calendário** | Datas do mês | `.grade` + `.cel` (rótulo "dados de exemplo") |
| **Para conferir** | O produto avisa em vez de chutar | `.selo-grande`, `.casos`, `.faixa-confere` |
| **Data de época** (recesso, feriado) | Antes de 20/12, feriados | `.etapas`, `.resultado`, `.nota` |
| **Manchete** | Gancho forte, sem mock | só `.ct-h1` + `.ct-lead` |
| **Chamada** | Convite final | `.ct--navy` com `.selo-final` |

Componentes completos e variantes: lista em `carrossel-despert/SKILL.md` (mesmo `estilo.css`). Componente novo vai para `_base/estilo.css`, não inline.

## Regras duras

- **Estilo:** sempre o de `ESTILO.md`. Não inventar cor, fonte, ícone de IA, ilustração ou layout fora dele.
- **Uma ideia por imagem.** Título de até 8 palavras; corpo de até 25. Se precisa de mais, é um carrossel.
- **Nada inventado:** sem depoimento, cliente, número de usuários ou métrica. Exemplos com datas ou números levam o rótulo "exemplo ilustrativo" dentro da cartela.
- **Prints:** só reais ou claramente rotulados como exemplo. Componentes do app reproduzidos em HTML são registrados em `legenda.md`.
- **Preços:** só os de `docs/produto.md` (ADR-0009). Cobrança: Pix ou cartão, pelo Checkout do Asaas (ADR-0010). Confirmar valores com o usuário antes de publicar.
- **Texto:** pt-BR, tom direto e sóbrio, sem emojis nas imagens. Vocabulário do `GLOSSARY.md`; evitar "deadline", "trial", "tenant", "sem andamento", "dia útil bancário".
- **Link e @:** perfil @despert.adv. Link na bio ainda não definido: não escrever "link na bio" sem confirmação.
- **Sem promessa de resultado:** o Despert mostra o mecanismo; não garante que prazo nenhum será perdido.
- **Postagem nunca automática.** Entregar JPG, legenda e alt text; o usuário publica pelo app.

## Cuidados técnicos

- Chrome, Chromium ou Edge instalado (ou `CHROME_PATH`); Python 3 com Pillow. Sem internet: fontes e logo vêm do pacote.
- Não rode duas renderizações ao mesmo tempo. HTML e JSON em UTF-8 sem BOM.
- Se o JPG sair com tamanho diferente do esperado, o script avisa e corrige; investigue o CSS.
- Story (9:16): o CSS reserva a zona segura (topo e rodapé). Não coloque texto importante nessas faixas.

## Estrutura de pastas

```
postagens/
  PLANO.md                    lista de posts e status
  NN-slug/
    post.html                 fonte da cartela
    legenda.md                legenda, alt text e observações
    out/                      post.jpg (+ cover-grid.png em 4:5)
```

## Checklist de saída

- [ ] Gancho e conteúdo aprovados pelo usuário antes de montar.
- [ ] Revisão jurídica sinalizada quando há regra de prazo.
- [ ] `post.jpg` inspecionado em tamanho real: nada cortado, sem palavra sozinha, sem vazio grande.
- [ ] Estilo conferido contra `ESTILO.md`.
- [ ] Nada inventado; exemplos rotulados.
- [ ] `legenda.md` com legenda, até 5 hashtags e alt text.
- [ ] `postagens/PLANO.md` atualizado.
- [ ] Entrega com caminhos e pendências.
