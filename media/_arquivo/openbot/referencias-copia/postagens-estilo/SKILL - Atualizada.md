---
name: post-deck
description: "Montar um único arquivo HTML de apresentação vertical em que cada bloco tem uma cartela desenhada (pronta para print e virar imagem de post) e, logo abaixo, o texto da legenda com botão de copiar. Use quando pedirem \"apresentação para postar\", \"cartelas\", \"kit de postagem\", \"posts para grupos\", \"carrossel em HTML\" ou um HTML com imagens + legendas."
---

# Post deck — cartelas para print + legenda

Gera **um arquivo HTML autocontido** que serve de two-in-one: o colaborador printa a cartela (a imagem do post) e copia o texto que está embaixo. Nada de dependências, nada de CDN, nada de exportador de imagem — o print é feito pelo próprio navegador.

## Resultado esperado

```
[ barra fixa: escala 40/55/70/100% · botão Imprimir ]
[ intro: como usar o arquivo ]

[ etiqueta: 01 · título do slide · "print só a cartela · 1080×1350" ]
[ ┌────────────────────────── cartela 1080×1350 ─┐ ]
[ │ topo: logo + marca + número da série        │ ]
[ │ corpo: manchete + mock visual da tela/fluxo  │ ]
[ │ pe: assinatura da marca                      │ ]
[ └──────────────────────────────────────────────┘ ]
[ TEXTO PARA O POST                    [Copiar texto] ]
[ legenda em parágrafos curtos…                       ]

…repete para cada slide…
```

Formatos de cartela possíveis (pergunte ao usuário se não estiver claro):

| Formato | Tamanho | Onde serve |
| --- | --- | --- |
| **4:5** (padrão) | 1080 × 1350 | feed, grupos, post comum |
| 1:1 | 1080 × 1080 | feed, quadros |
| 9:16 | 1080 × 1920 | stories, status |

## Passo 1 — Levantar a verdade do projeto

Antes de desenhar qualquer coisa, saiba do que se pode falar:

1. **Identidade** — cores, fontes, logo e ilustrações. Procure tokens de design (`*.css`, `tailwind` config, `design-system`), uma página de produto/landing e os ativos em `public/`/`assets/`. Reaproveite os valores reais (`--cor-primaria: #8b1e2d`), não aproximações.
2. **Fatos vendáveis** — leia o README, PRODUCT, GLOSSARY, docs de preço/plano. Anote o que é **verdade** (número, preço, horário, limite) e o que **não pode ser inventado** (depoimentos, logos de clientes, métricas de uso, endereço/URL que não existe no repo).
3. **Voz** — tom, registro e palavras proibidas do projeto (glossário costuma listar sinônimos a evitar).
4. **Telas reais** — se houver app, olhe os componentes para reproduzir fielmente no mock: colunas de tabela, rótulos de selo/badge, cores de status, calendário. O mock precisa parecer o produto, não um UI genérico.

**Regra dura:** nada inventado. Dados de demonstração vão rotulados como *exemplo* na própria cartela. Sem link de CTA se o usuário não informou um.

## Passo 2 — Pergunte só o que bloqueia

Duas perguntas, uma só mensagem, com opções:

1. **Formato da cartela** — 4:5 / 1:1 / 9:16 (recomende 4:5 se for grupo/feed).
2. **CTA** — qual link/endereço colocar; ou *placeholder* marcado; ou *sem link* (só chamada no texto).

Se o usuário já disse uma das coisas no pedido, não repita a pergunta. Não pergunte o conteúdo dos slides: isso é trabalho seu.

## Passo 3 — Arme a sequência de slides

De 8 a 10 cartelas. Arco persuasivo direto, sempre **uma ideia por cartela**:

1. **A dor** — manchete grande, sem mock. Para o scroll.
2. **Como funciona** — fluxo em passos numerados.
3. **O mecanismo** — antes/depois: dado de entrada → resultado calculado.
4. **A tela** — mock da lista/tabela principal do produto.
5. **A visão de conjunto** — calendário, painel, mapa do que importa.
6. **A entrega** — e-mail, notificação, resumo que chega até o usuário.
7. **A honestidade** — o caso em que o produto avisa em vez de chutar (diferencial de confiança).
8. **A diferença** — comparativo em duas colunas (concorrência genérica × produto).
9. **A oferta** — planos e preços, se existirem.
10. **A chamada** — cartela escura com o selo da marca e o convite.

Cada slide tem **duas peças**: a cartela (imagem) e a legenda (texto do post). As legendas são independentes — cada uma precisa fazer sentido sozinha, porque será colada em um post diferente.

## Passo 4 — Monte o HTML

Estrutura e estilos essenciais. Adapte cores/fontes aos tokens do projeto.

### Esqueleto

```html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Nome — kit de postagens</title>
  <!-- fonte do projeto via Google Fonts + fallback Georgia/serif -->
</head>
<body>
  <header class="barra">
    <div class="grupo"> escala: 40% / 55% / 70% / 100% </div>
    <button onclick="window.print()">Imprimir</button>
  </header>

  <main class="deck">
    <section class="intro">…como usar…</section>

    <section class="slide" id="s01">
      <div class="etiqueta">
        <span class="n">01</span><span class="t">título</span>
        <span class="d">Print só a cartela · 1080 × 1350</span>
      </div>

      <div class="cartela-wrap"><article class="ct"> … </article></div>

      <div class="legenda">
        <div class="legenda-topo">
          <span>Texto para o post</span>
          <button class="copiar">Copiar texto</button>
        </div>
        <div class="texto"><p>…</p></div>
      </div>
    </section>
  </main>

  <script>…escala + copiar…</script>
</body>
</html>
```

### A cartela não pode cortar conteúdo

Essas regras evitam o erro nº 1 (conteúdo vazando para fora da área do print):

```css
:root{ --e:.5; }                       /* escala de exibição */

/* o wrap ocupa a área escalada… */
.cartela-wrap{
  width: calc(1080px * var(--e));
  height: calc(1350px * var(--e));
  overflow:hidden; border-radius: calc(28px * var(--e));
}
/* …e a cartela tem tamanho real, reduzido por transform */
.ct{
  width:1080px; height:1350px;
  transform:scale(var(--e)); transform-origin:top left;
  display:flex; flex-direction:column; overflow:hidden;
}
.ct-corpo{
  flex:1; min-height:0;
  display:flex; flex-direction:column;
  justify-content:safe center;   /* centraliza; se transbordar, gruda no topo */
}

/* a página abraça a cartela em vez de deixar vazio */
.deck{ width:min(calc(1080px * var(--e) + 48px), calc(100% - 32px)); margin:0 auto; }
```

Restrições de layout dentro da cartela:

- **Orçamento de altura**: calcule `1350 − topo − pe` e some as alturas dos blocos. Se passar, corte fonte/padding — nunca confie no `overflow`.
- **Colunas de tabela**: trilhos fixos para rótulo/data e `1fr` para o texto livre; `white-space:nowrap` em números (processo, CNPJ, código) e nas células de cabeçalho; fonte menor nas *subs* (segunda linha da célula).
- **Chips/badges**: `white-space:nowrap` + largura de coluna folgada, senão o chip estoura para a coluna vizinha.
- **Mosaicos (calendário, cards)**: min-height explícito; o texto longo quebra em 2 linhas dentro da célula.
- **Responsivo não importa** — o alvo é a tela do colaborador printando. Não gaste tempo com breakpoints da cartela.

### Print

```css
@page{ size:A4 portrait; margin:9mm; }
@media print{
  :root{ --e:.65 !important; }   /* !important vence o style inline do botão de escala */
  .barra,.intro,.etiqueta,.legenda{ display:none !important; }
  .slide{ page-break-after:always; }   /* uma cartela por página */
}
```

### Escala e copiar (JS puro)

```js
// escala
document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
  document.documentElement.style.setProperty('--e', b.dataset.e);
});

// copiar legenda (clipboard API com fallback para file://)
document.querySelectorAll('.copiar').forEach(btn => btn.onclick = async () => {
  const txt = btn.closest('.legenda').querySelector('.texto').innerText.trim();
  const ok = () => { btn.textContent = 'Copiado!';
                     setTimeout(() => btn.textContent = 'Copiar texto', 1800); };
  try { await navigator.clipboard.writeText(txt); ok(); }
  catch { const ta = document.createElement('textarea');
          ta.value = txt; ta.style.position='fixed'; ta.style.opacity='0';
          document.body.appendChild(ta); ta.select();
          document.execCommand('copy'); ta.remove(); ok(); }
});
```

## Passo 5 — Embuta os ativos (base64)

O arquivo deve funcionar sozinho: qualquer pessoa abre e printa. Grave os placeholders no HTML e troque depois por `data:` URIs. **Resolva os caminhos com glob** — pastas com acento/`ç` quebram o shell.

```powershell
$p = (Get-ChildItem -Path . -Recurse -Filter 'arquivo.html' | Select-Object -First 1).FullName   # relativo ao projeto
$h = [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8)
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($caminhoDaImagem))
$h = $h.Replace('__LOGO__', "data:image/png;base64,$b64")
[IO.File]::WriteAllText($p, $h, (New-Object Text.UTF8Encoding($false)))   # UTF-8 sem BOM
```

Valide depois: `placeholders restantes: 0` e confera a contagem de `data:image/`.

## Passo 6 — Verifique renderizando (não pule)

1. **Tags balanceadas**: conte `<section>`/`</section>`, `<div>`/`</div>`, `<article>`/`</article>` — devem bater.
2. **Screenshot por cartela.** O scroll por `#âncora` não é confiável no headless; extraia um slide por vez com regex e renderize cada arquivo isolado:

```powershell
$dir = Join-Path $env:TEMP 'postdeck'   # precisa de nome ASCII: pastas com acento/ç quebram
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'   # ou msedge.exe
$h = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8).Replace('--e:.5;', '--e:1;')  # ver em tamanho real
$cab  = $h.Substring(0, $h.IndexOf('<main class="deck">'))
$cauda= $h.Substring($h.IndexOf('</main>'))
foreach ($s in @('s01','s02','s03')) {          # todos os slides
  $m = [regex]::Match($h, '(?s)<section class="slide" id="' + $s + '">.*?</section>')
  [IO.File]::WriteAllText("$dir\so_$s.html", $cab + '<main class="deck">' + $m.Value + $cauda,
                          (New-Object Text.UTF8Encoding($false)))
  $ud = "$dir\u$([guid]::NewGuid().ToString('N'))"   # profile único por execução — instâncias paralelas geram PNG em branco
  & $chrome --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$ud" `
            --virtual-time-budget=6000 --window-size=1250,1750 `
            --screenshot="$dir\so_$s.png" "file:///$dir/so_$s.html" 2>$null
}
```

3. **Leia as imagens** com a ferramenta de leitura e procure: texto cortado na base da cartela, chip estourando coluna, linha de tabela quebrada, vazio grande sobrando no pé. Corrija fonte/padding e re-renderize.
4. **Procura de typos** no texto final (o console pode mojibarcar acentos — confira o arquivo com a ferramenta de leitura, não com `Get-Content`).
5. **Botão Copiar** — código com fallback `execCommand`; não dá para testar no headless, então revise o caminho de erro.

Chrome/Edge ficam em `C:\Program Files\Google\Chrome\Application\chrome.exe` (ou Edge em `...\Microsoft\Edge\Application\msedge.exe`).

## Passo 7 — Revisão do conteúdo

Antes de entregar, releia as legendas:

- [ ] Cada legenda faz sentido sozinha, sem a imagem.
- [ ] Frase de abertura que prende; corpo em parágrafos curtos; fecha com convite.
- [ ] Nenhum número, preço, depoimento, cliente ou URL inventado.
- [ ] Dados de exemplo rotulados como exemplo **dentro** da cartela.
- [ ] Vocabulário do glossário do projeto; nada de sinônimos que o glossário proíbe.
- [ ] Texto em pt-BR, tom direto, sem emojis (a menos que o usuário peça).
- [ ] Nenhum link clicável — grupos de postagem não mostram link; o endereço, se existir, fica na chamada.

## Checklist de saída

- [ ] Arquivo único, autocontido, salvo na pasta pedida pelo usuário (ou na raiz, se não indicada).
- [ ] Imagens/logo embutidas em base64 — `data:image/` presente, zero placeholder.
- [ ] Toda cartela renderizada e inspecionada: nada cortado, nada estourado.
- [ ] Escala e Imprimir funcionam; print cabe em A4 com `--e` forçado por `!important`.
- [ ] Contagem de tags balanceada; sem typo.
