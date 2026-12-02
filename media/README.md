# media — conteúdo de redes sociais do Despert

Raiz do pacote de conteúdo: comandos rodam a partir desta pasta (`python carrosseis/render_html.py carrosseis/NN-slug`). Instruções do agente em `AGENTE.md`; estilo em `ESTILO.md`.

## Mapa

| Pasta / arquivo | O que é |
|---|---|
| `AGENTE.md`, `ESTILO.md`, `brand.md` | Instruções do agente, regras visuais, guia de marca |
| `GLOSSARY.md`, `PRODUCT.md`, `docs/produto.md` | Vocabulário, regras de prazo, produto (cópias de trabalho; a raiz do repositório prevalece) |
| `.agents/skills/` | Skills: carrossel, postagem única, kit de postagens, estratégia de Instagram |
| `_brand/` | **Fonte única da marca**: logos (PNG + SVG), fontes, paleta, ilustrações, CSS do app, motion |
| `_audio/` | Trilhas, efeitos e locuções (com licença e parâmetros de voz) |
| `_capturas-app/` | Telas e gravações do app com dados de exemplo |
| `_templates/` | Moldes reutilizáveis: estático, carrossel, motion, capas |
| `_pauta/` | Calendário editorial, roteiros, revisão jurídica |
| `_referencias/reestilizacao/` | Estilo de referência (10 postagens, propostas do design system) |
| `carrosseis/` | Carrosséis + `render_html.py` (HTML → JPG) + `_base/estilo.css` |
| `postagens/` | Posts fixos de uma imagem (4:5, 1:1, story 9:16) |
| `reels/`, `stories/` | Vídeos orgânicos 9:16 |
| `anuncios/` | Peças pagas. `01-meta-teste-7-dias/` = projeto HyperFrames do anúncio Meta |
| `_arquivo/` | Testes, versões antigas e as cópias antigas do pacote `openbot-carrossel-despert` |

## Regras

- Saídas renderizadas ficam em `out/` de cada peça e não vão para o Git (ver `.gitignore`), assim como MP4/MOV/MP3/WAV e caches do HyperFrames.
- Marca sempre a partir de `_brand/`. O vídeo HyperFrames mantém cópia em `assets/` porque só serve arquivos de dentro do projeto.
- Sem acentos em nomes de pasta.
