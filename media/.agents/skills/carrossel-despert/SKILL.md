---
name: carrossel-despert
description: Cria carrosséis de Instagram do Despert (monitor de prazos, DJEN) no estilo visual das postagens do projeto, com cartelas em HTML renderizadas pelo Chrome. Use quando pedirem "carrossel", "post de Instagram", "slides para Instagram", "próximo carrossel" ou qualquer conteúdo de Instagram deste projeto. Substitui o renderizador da skill global instagram-carousel-skill.
---

# Carrossel Despert (Instagram)

Produz carrosséis 4:5 (1080x1350) com a identidade do Despert: selo de lacre no topo, título azul-marinho com a palavra de destaque em vinho, kicker dourado, cartões e rodapé "O Diário publica. O Despert conta o prazo.".

> Uma imagem só (post fixo, quadrado ou story)? Use `postagem-despert`. Esta skill é para carrosséis.

## Regra principal: como este projeto difere da skill global

A skill `instagram-carousel-skill` (em `.agents/skills/instagram-carousel-skill/`, só estratégia e conteúdo) vem de uma skill que renderiza com Python e Pillow. **Aqui não usamos esse renderizador (os scripts nem estão no pacote)**: ele só tem uma cor de destaque e nenhum componente visual, e o resultado ficou sem graça.

- **Conteúdo e estratégia: seguir a skill global.** Formatos, capa, slide 2, uma ideia por slide, legenda, alt text e checagem de honestidade. Se precisar de detalhes, leia `SKILL.md` e `references/carousel-formats.md` dela.
- **Visual e renderização: seguir esta skill.** Cartelas em HTML com o CSS compartilhado e `carrosseis/render_html.py`.
- **Postagem: nunca automática.** Não usar WoopSocial. Entregar os JPGs, a legenda e o alt text; o usuário publica pelo app.

## Fontes de verdade (ler antes de escrever)

| O quê | Onde |
|---|---|
| Regras visuais (valem para posts e carrosséis) | `ESTILO.md` |
| Cores, tipografia, logo, tom, o que não inventar | `brand.md` |
| Produto, planos, público, compromissos de marca | `PRODUCT.md` |
| Vocabulário e regras de prazo (início, vencimento, dia útil, recesso, Para conferir) | `GLOSSARY.md` |
| Estilo visual de referência | `_referencias/reestilizacao/postagens/` (10 postagens PNG, `apresentacao-despert-postagens.html`, `SKILL.md` do estilo, `grupos.md`) |
| Tokens do app e da reestilização | `_brand/app-css/` (`index.css`, `design-system.css`), `_referencias/reestilizacao/proposta-v2/` |
| Logos, ilustração, fontes, paleta | `_brand/logos/`, `_brand/ilustracoes/`, `_brand/fontes/`, `_brand/paleta/paleta.json`, `_brand/paleta/paleta.css` |
| Produto, planos, telas (contexto) | `docs/produto.md` |
| Estratégia de conteúdo (formatos, capa, legenda) | `.agents/skills/instagram-carousel-skill/` |
| CSS dos carrosséis | `carrosseis/_base/estilo.css` |
| Série planejada e status | `carrosseis/PLANO.md` |
| Modelo de carrossel pronto | `carrosseis/01-como-contar-prazo/carrossel.html` |

Todos os caminhos são relativos à raiz deste pacote e não têm acento.

## Fluxo

1. **Escolher o carrossel** em `carrosseis/PLANO.md` (ou o tema que o usuário pedir). Registrar objetivo (salvar ou enviar) e formato.
2. **Escrever 10 capas** de até 8 palavras, que nomeiam resultado ou tensão, sem promessa. O usuário escolhe uma. Guardar as outras no `PLANO.md` ou na conversa.
3. **Propor o roteiro** slide a slide (título curto, corpo curto) e esperar aprovação. Regras:
   - Uma ideia por slide. Título de até 8 palavras; corpo de até 30.
   - O slide 2 funciona como uma segunda capa, sozinho.
   - O produto aparece uma vez, perto do fim.
   - Último slide com um único pedido (salvar, enviar ou comentar).
   - Regras de prazo só com o que está em `GLOSSARY.md`. Se o roteiro depender de interpretação jurídica, destaque o ponto e peça confirmação ao usuário, que faz a revisão jurídica.
4. **Montar `carrosseis/NN-slug/carrossel.html`** copiando o modelo `01-como-contar-prazo/carrossel.html`. Cada slide é uma `<section class="slide" id="sNN">` com `<article class="ct">`. Numeração `NN/TT` no topo direito.
5. **Renderizar** a partir da raiz do projeto:

   ```
   python carrosseis/render_html.py carrosseis/NN-slug
   ```

   Gera `out/slide-NN.jpg` (1080x1350), `contact-sheet.png` e `cover-grid.png`.
6. **Inspecionar** (obrigatório): abrir a folha de contato e depois cada slide em tamanho real. Procurar texto cortado, palavra sozinha na última linha, chip estourando, e vazio grande sobrando. Ajustar CSS ou HTML e renderizar de novo.
7. **Escrever `legenda.md`** na pasta do carrossel, no formato do modelo: legenda (primeiras palavras com a busca principal; no máximo 5 hashtags), alt text de cada slide, observações de revisão e como gerar de novo.
8. **Atualizar `carrosseis/PLANO.md`** com o status do carrossel.
9. **Entregar** com os caminhos de `out/`, `carrossel.html` e `legenda.md`, e a lista de pontos que o usuário precisa revisar.

## Componentes disponíveis (`_base/estilo.css`)

- **Estrutura:** `.ct-topo` (selo, marca, número), `.ct-corpo`, `.ct-pe` (rodapé fixo).
- **Texto:** `.ct-kicker`, `.ct-h1` (capa e chamada), `.ct-h2` (miolo), `.ct-lead`, `<span class="vinho">` para a palavra de destaque.
- **Capa:** `.capa-img` com `../../_brand/ilustracoes/bg-login-desktop.webp` e `.capa-fita` com chips.
- **Passo a passo:** `.semana` + `.dia` (linhas por dia, variantes `.pub`, `.fds`, `.ini`).
- **Comparar:** `.colunas` + `.col.fraca` / `.col.forte`.
- **Calendário:** `.grade`, `.dias-semana`, `.celulas`, `.cel` (variantes `.fora`, `.fds`) com `.pt-pub`, `.pt-dia`, `.pt-venc`; legenda em `.legenda-grade`.
- **Resultado:** `.painel` → `.seta` → `.resultado` (cartão azul-marinho com data grande e chips).
- **Lista de negações:** `.nunca` com chips riscados.
- **Para conferir:** `.selo-grande`, `.casos` + `.caso`, `.faixa-confere`.
- **Etapas (antes / pausa / depois):** `.etapas` + `.etapa` (`.pausa` dourado, `.segue` azul-marinho).
- **Linha do tempo compacta:** `.dia.compacto`; `.dia.cont` para dias de contagem em dourado claro.
- **Rótulo em vez de ícone:** `.caso .ic.rotulo` (pílula com texto curto).
- **Opção do app:** `.config` (caixa vinho marcada + texto), reproduzido graficamente.
- **Passos numerados com fio vertical:** `.passos` + `.passo` (`.destaque` pinta o círculo em vinho).
- **Chamada final:** `<article class="ct ct--navy">` com `.selo-final`, `.ct-h1` com `<span class="ouro">` e `.selo-sub`.
- **Chips:** `.chip` com `chip-linha`, `chip-coin`, `chip-navy`, `chip-danger`, `chip-vinho`.

Precisa de um componente novo? Adicione-o a `_base/estilo.css` (vale para todos os carrosséis), não inline em um só carrossel, e mantenha as cores e fontes de `brand.md`.

## Regras duras

- **Nada inventado:** sem depoimento, cliente, logo de cliente, número de usuários ou métrica de uso. Exemplos com datas ou números levam o rótulo "exemplo ilustrativo" dentro da cartela.
- **Prints:** só reais ou claramente rotulados como exemplo. Se for reproduzir um componente do app em HTML (como o selo "Para conferir"), registrar isso nas observações de `legenda.md`.
- **Preços:** só os de `PRODUCT.md` (ADR-0009) e só depois de o usuário confirmar a forma de cobrança. O `PRODUCT.md` diz cobrança manual (Pix ou boleto, sem checkout); a postagem 09 antiga diz "Pix ou cartão". Não repetir essa frase sem confirmação.
- **Vocabulário:** o do `GLOSSARY.md`. Evitar "deadline", "trial", "tenant", "sem andamento", "dia útil bancário".
- **Texto:** pt-BR, tom direto e sóbrio, sem emojis nos slides (emoji só na legenda, se o usuário pedir).
- **Link e @:** sem link nem handle até o usuário informar. Não escrever "link na bio" sem confirmação.
- **Sem promessa de resultado:** o Despert mostra o mecanismo; não garante que prazo nenhum será perdido. Para conferir sempre vale.
- **Fonte dos fatos jurídicos:** `GLOSSARY.md`. Citar artigo de lei só se o glossário já citar (hoje: CPC art. 220 no recesso).

## Cuidados técnicos (Windows)

- O renderizador abre o Chrome (ou o Edge) sem janela, com um perfil novo a cada captura. Não rode duas renderizações ao mesmo tempo.
- Funciona sem internet: as fontes (Cormorant Garamond e Source Serif 4) são carregadas de `_brand/fontes/` por `@font-face` em `_base/estilo.css`.
- Navegador: Chrome, Chromium ou Edge. Em outro caminho, defina `CHROME_PATH`. Em Linux como root o script já usa `--no-sandbox`.
- Dependência: Python 3 com Pillow (`pip install -r requirements.txt`).
- A primeira renderização pode levar mais de 1 minuto.
- Não gravar JSON ou HTML com BOM; usar UTF-8 sem BOM.
- Se um slide sair com tamanho diferente de 1080x1350, o script avisa e corrige; investigue o CSS.

## Estrutura de pastas

```
carrosseis/
  PLANO.md                    série planejada e status
  render_html.py              renderizador (HTML -> JPG)
  _base/estilo.css            estilo compartilhado
  NN-slug/
    carrossel.html            fonte dos slides
    legenda.md                legenda, alt text e observações
    out/                      slide-NN.jpg, contact-sheet.png, cover-grid.png
```

## Checklist de saída

- [ ] Roteiro e capa aprovados pelo usuário antes de montar.
- [ ] Revisão jurídica sinalizada quando há regra de prazo.
- [ ] Todos os slides renderizados e inspecionados em tamanho real: nada cortado, sem palavra sozinha, sem vazio grande.
- [ ] Nada inventado; exemplos rotulados.
- [ ] `legenda.md` com legenda, até 5 hashtags e alt text de todos os slides.
- [ ] `carrosseis/PLANO.md` atualizado.
- [ ] Entrega com caminhos e pendências.
