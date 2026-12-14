# Anúncio 02 — UGC "dor", versão com telas

- **Base:** `assets/video/original.mp4` (criativo1-dor-ugc-v2-gancho, 24,5 s). Fora do Git, como todo MP4.
- **Formato:** 1080 × 1920, 30 fps, 27,7 s. Áudio original mais efeitos discretos.

| Tempo | Imagem |
|---|---|
| 0–7,75 s | Pessoa falando (vídeo original) |
| 7,75–19,85 s | Telas do app: lista, datas do prazo, e-mail; legenda reescrita |
| 19,85–24,3 s | Pessoa falando |
| 24,3–27,7 s | Cartela final |

## Teste A/B

A = vídeo original; B = esta versão. Comparar clique e retenção.

## Antes de subir

- A pessoa parece gerada por IA (não confirmado): não apresentar como advogada ou cliente real; conferir o aviso de IA da plataforma.
- "Descontando feriado": nacionais já entram; locais só se cadastrados. E-mail às 7h apenas em dia útil.

## Editar

`build.py` (tempos, legendas, recortes) e `modelo.tpl` (visual). `npm run build`, `npm run render`.
`npm run check` acusa erro 422 ao carregar `base.mp4`; o render sai normal.
