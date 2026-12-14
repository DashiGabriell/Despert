---
name: criativo-ugc-despert
description: Avalia e reedita um criativo em vídeo com pessoa falando (UGC, selfie, avatar) para o Despert, intercalando telas reais do app, corrigindo legendas e fechando com a cartela da marca. Use quando o usuário entregar um MP4 de criativo e pedir opinião, ajuste, versão com o produto na tela ou variação para teste A/B.
---

# Criativo UGC do Despert: versão com o produto na tela

Entra um MP4 vertical com alguém falando e legenda gravada. Sai a versão B: a mesma fala, com telas do app
no meio e cartela final. O original é a versão A do teste.

Modelo pronto: `media/anuncios/02-ugc-dor/` (`build.py`, `modelo.tpl`, `SPEC.md`). Copie a pasta para
`media/anuncios/NN-slug/` e ajuste. Caminhos abaixo partem da raiz do repositório.

## 1. Avaliar antes de editar

Olhe o vídeo (quadros e volume) e dê o parecer antes de mexer. Diga o que não conferiu: sem transcrição,
a fala não foi ouvida, só lida pela legenda.

```bash
F="caminho/do/criativo.mp4"   # use uma pasta temporária para os quadros
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$F"
ffmpeg -v error -y -i "$F" -vf "fps=1,scale=270:-2,tile=5x6:padding=6" -frames:v 1 quadros.jpg
ffmpeg -v error -y -i "$F" -vf "fps=4,scale=270:-2,tile=6x2:padding=6" -t 3 -frames:v 1 gancho.jpg
ffmpeg -i "$F" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'
```

Confira:

| Item | Bom |
|---|---|
| Gancho | público e dor legíveis no primeiro quadro |
| Produto | aparece na tela enquanto a fala trata dele |
| Marca | selo e nome visíveis, com cartela final |
| Área segura (1920 px de altura) | texto entre y≈270 e y≈1450; em anúncio, o rodapé coberto pode subir até y≈1250 |
| Legenda | um bloco por vez; procure blocos empilhados nas trocas |
| Áudio | perto de -15 LUFS, pico abaixo de -1 dB |
| Promessas | só o que está em `docs/produto.md`; sem garantia de prazo |

Sobre a pessoa: se parecer gerada por IA, avise. Não apresentar como advogada, advogado ou cliente real,
sem depoimento de uso, e conferir o aviso de IA da plataforma.

## 2. Mapear a legenda gravada

Procure antes o original sem legenda: com ele, reposicione tudo. Sem ele, a legenda dos trechos com rosto
fica como está; só a dos trechos de tela é reescrita.

Amostre a faixa da legenda a cada 0,2 s (ajuste `crop` à altura dela) e anote o instante de cada palavra:

```bash
ffmpeg -v error -y -ss 4 -t 12 -i "$F" -vf "crop=iw:ih*0.16:0:ih*0.73,fps=5,scale=360:-2,drawtext=fontfile='C\:/Windows/Fonts/arial.ttf':text='%{pts\:flt}':fontsize=16:fontcolor=yellow:box=1:boxcolor=black:x=4:y=4,tile=5x12" -frames:v 1 legenda.jpg
```

O relógio do quadro começa em zero: some o valor de `-ss`.

**Blocos empilhados:** ache os quadros exatos (mesmo recorte, sem `fps`, numerando com `text='%{n}'`) e
preencha `FALHAS` no `build.py` com `(primeiro, último, quadro_limpo)` a 30 fps. O script gera
`assets/video/base.mp4` repetindo o quadro limpo; são cerca de 0,1 s, o áudio não muda. Apague
`base.mp4` para refazer.

## 3. Roteiro da montagem

| Trecho | Imagem |
|---|---|
| Gancho e dor | rosto (nunca cubra os primeiros 3 s) |
| Explicação do produto | telas, uma por assunto da fala |
| Convite | rosto |
| Fim, 3 a 3,5 s a mais | cartela azul-marinho |

- Troque de tela na mudança de frase, com entrada de 0,3 s.
- A tela mostra o que está sendo dito: captura → indicadores; vencimento → datas do detalhe; e-mail → resumo.
- Toda tela leva o selo no topo e o rótulo "Dados de exemplo".
- Legenda reescrita: uma frase curta por vez, fontes da marca, palavra atual em vinho, em y≈1360.
- Cartela: selo, "Despert", "Monitor de prazos · DJEN", lema, "Teste grátis de 7 dias, sem cartão",
  "Toque em Saiba mais" e a ressalva "Vencimentos estimados. A conferência no processo continua com o advogado."

Telas: `media/_capturas-app/telas/` (regerar com `python media/_capturas-app/capturar_telas.py`). Recorte
pedaços legíveis com `recorte()`; não encolha a tela inteira. Coordenadas são em pixels da captura.
Antes de usar, confira se as datas de exemplo não caem em fim de semana ou feriado onde não podem.

## 4. Construir e renderizar

Em `media/anuncios/NN-slug/`: copie o original para `assets/video/original.mp4`; ajuste `DUR`, os tempos
de `secao()`, os blocos de `legenda()` e os tempos de animação em `modelo.tpl`.

```bash
python build.py
npx --yes hyperframes@0.10.29 snapshot --at 2,9,13,18,21,27
npx --yes hyperframes@0.10.29 render --output out/video.mp4
```

Se o HyperFrames não estiver no cache do npm, peça autorização antes de baixar.

- `check` acusa erro 422 em `base.mp4`; o render saiu normal mesmo assim. Confira o MP4.
- A voz sai cerca de 3 dB mais alta no render: `data-volume="0.71"` no áudio da voz devolve o nível original.
- Efeitos do kit (`media/_audio/sfx/procedural/`) com volume 0,3, para não competir com a fala.
- O HyperFrames lê como composição qualquer `.html` com `data-composition-id`: o molde é `.tpl`.

## 5. Conferir o arquivo final

```bash
ffmpeg -v error -y -i out/video.mp4 -vf "fps=1,scale=216:-2,tile=7x4:padding=4" -frames:v 1 final.jpg
ffmpeg -i out/video.mp4 -t 24 -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'
ffmpeg -v error -y -ss 0.5 -i out/video.mp4 -frames:v 1 -q:v 2 out/capa.jpg
```

- [ ] Volume igual ao original (diferença de até 1 LU)
- [ ] Sem legenda empilhada nos instantes corrigidos
- [ ] Nenhuma tela cobre o gancho ou corta uma frase no meio
- [ ] Nada importante abaixo de y≈1450
- [ ] `SPEC.md` atualizado com tempos e pontos a revisar

## 6. Entregar

Envie o MP4 e diga: o que mudou, o que não deu para corrigir, que o áudio não foi ouvido e que o usuário
deve comparar A (original) com B em clique e retenção. Nunca publique o anúncio.
