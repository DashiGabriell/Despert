# Reel 02 — Recesso forense (prazos cíveis)

- **Formato:** 1080 × 1920, 30 fps, 26 s. Sem locução: texto na tela e efeitos do kit próprio.
- **Publicar antes de 20/12/2026.**

| Tempo | Cena | Texto principal |
|---|---|---|
| 0–3,4 s | Escritório e datas | O seu prazo para ou volta do zero? |
| 3,4–7,2 s | Regra | De 20/12 a 20/01, o prazo fica suspenso (CPC, art. 220) |
| 7,2–17,2 s | Calendário contando | Suspender não é zerar |
| 17,2–20,9 s | Opção do app | O recesso já entra na conta |
| 20,9–26 s | Cartela final | Teste grátis de 7 dias, sem cartão |

## Exemplo da contagem

15 dias úteis, disponibilizado em 09/12/2026: publicação 10/12, dia 1 em 11/12, seis dias até 18/12,
sétimo em 21/01/2027, vencimento em **02/02/2027**. Calculado com `web/src/domain/dias.ts`, recesso ligado,
**sem feriado local** (25/01, por exemplo, é feriado na capital paulista e mudaria a data lá).

## Editar

Textos, tempos e sons em `build.py`; visual e animação em `modelo.tpl`. O `index.html` é gerado.
`npm run build`, `npm run check`, `npm run render`.
