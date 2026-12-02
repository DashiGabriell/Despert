# Pacote: agente de carrosséis e postagens do Despert

Tudo o que o agente precisa para criar carrosséis e postagens de uma imagem só (feed, quadrado, story) do Despert, de forma autônoma e com a identidade da marca. Autocontido: os caminhos são relativos a esta pasta e funcionam sem internet.

Comece por **`AGENTE.md`**: são as instruções do agente (use como prompt de sistema ou como arquivo de contexto no OpenBot).

## Mapa

| Caminho | O que é |
|---|---|
| `AGENTE.md` | Instruções do agente: qual skill usar, ordem de leitura, como gerar, regras duras |
| `ESTILO.md` | **O estilo visual** que vale para todo conteúdo (posts, carrosséis, stories) |
| `.agents/skills/carrossel-despert/SKILL.md` | Skill de **carrossel**: fluxo, componentes de layout, regras, checklist |
| `.agents/skills/postagem-despert/SKILL.md` | Skill de **post de uma imagem** (4:5, 1:1 e story 9:16), no mesmo estilo |
| `.agents/skills/post-deck/` | Skill do **kit de postagens** (HTML com cartelas + legendas + botão copiar) e `scripts/extract_posts.cjs` para extrair PNGs |
| `.agents/skills/instagram-carousel-skill/` | Skill de estratégia de conteúdo (formatos, capa, legenda, alt text). Sem scripts nem guia de postagem automática: foram removidos de propósito |
| `brand.md` | Guia de marca: cores, tipografia, logo, tom, o que não inventar |
| `brand/paleta.json`, `brand/paleta.css` | Paleta em formato de máquina |
| `brand/fontes/` | Cormorant Garamond e Source Serif 4 (variáveis, licença OFL) |
| `brand/logos/` | Selo do Despert (`logo-despert.png`, `logo-despert-256.png`, `favicon.ico`) |
| `brand/ilustracao/` | Cena de escritório (capas) em webp e jpg |
| `brand/app-css/` | `index.css` e `design-system.css` do app (fonte dos tokens; o app prevalece em divergência) |
| `PRODUCT.md`, `docs/produto.md`, `GLOSSARY.md` | Produto, público, planos, vocabulário e regras de prazo |
| `referencias/postagens-estilo/` | Estilo visual de referência: 10 postagens PNG, `apresentacao-despert-postagens.html`, `SKILL.md` do estilo, `grupos.md` |
| `referencias/tokens-reestilizacao/` | CSS de tokens da reestilização do app |
| `carrosseis/render_html.py` | **Gerador de imagem**: HTML, Chrome headless e JPG 1080x1350 |
| `carrosseis/_base/estilo.css` | CSS compartilhado de todos os carrosséis (componentes, fontes locais) |
| `carrosseis/_assets/` | `selo.png` e `escritorio.webp` usados pelos slides |
| `carrosseis/PLANO.md` | Série planejada (01 a 08) e status |
| `carrosseis/PLANO-12-POSTS.md` | Plano da primeira leva de 12 postagens: calendário, roteiros, dependências e pendências |
| `postagens/` | Posts de uma imagem: `NN-slug/post.html`, `legenda.md`, `out/post.jpg`. Exemplos 01 (4:5) e 02 (1:1) e `PLANO.md` |
| `carrosseis/01-…/`, `carrosseis/03-…/` | Carrosséis prontos: `carrossel.html`, `legenda.md`, `out/` com os JPGs. Servem de modelo |
| `requirements.txt` | Dependência Python (Pillow) |

## Instalar e testar

```
pip install -r requirements.txt
python carrosseis/render_html.py carrosseis/03-recesso-forense
python carrosseis/render_html.py postagens/01-inicio-do-prazo
```

Deve gerar 9 JPGs de 1080x1350 em `carrosseis/03-recesso-forense/out/` e o `post.jpg` em `postagens/01-inicio-do-prazo/out/`. O mesmo script renderiza carrosséis (`carrossel.html`) e posts (`post.html`); o formato vem da classe do `<body>` (`f-1x1`, `f-9x16`). Precisa de Chrome, Chromium ou Edge; se estiver fora do caminho padrão, defina `CHROME_PATH`. Em Linux (VPS, container) como root o script já usa `--no-sandbox`; instale também fontes de sistema básicas, se o Chromium reclamar.

## Estado do projeto

- Carrosséis 01 e 03 prontos. 02 e 04 a 08 a fazer (ver `carrosseis/PLANO.md`). Posts únicos 01 e 02 prontos, com ideias em `postagens/PLANO.md`.
- Faltam, e o agente deve pedir ao usuário: @ do perfil, forma de cobrança (antes de qualquer conteúdo com preço) e prints reais do app para os carrosséis 05 a 07.
- Publicação sempre manual.

## Observações

- PRODUCT.md e docs/produto.md citam caminhos do repositório do app (web/public/...); neste pacote os mesmos arquivos estão em rand/.

- O `SKILL.md` em `referencias/postagens-estilo/` é a skill antiga das postagens em grupos (Node.js + Playwright, PNG). O fluxo ativo está em `.agents/skills/post-deck/`, adaptado a este pacote.
- Esta pasta é uma cópia. Se mudar `carrosseis/_base/estilo.css` ou a skill no projeto original, copie de novo.
