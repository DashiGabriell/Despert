# Reel 01 — Do DJEN ao prazo

- **Objetivo:** mostrar o caminho da publicação no DJEN até a data de vencimento, com as telas reais do app.
- **Formato:** 1080 × 1920, 30 fps, 25,5 s. Sem locução: texto na tela e efeitos do kit próprio.

| Tempo | Cena | Texto principal |
|---|---|---|
| 0–3,8 s | Escritório e publicação de exemplo | O Diário publicou. Quando vence o seu prazo? |
| 3,8–8,2 s | Indicadores da lista | O Despert lê o DJEN por você. |
| 8,2–13,4 s | Datas do detalhe do prazo | O vencimento vem em dias úteis. |
| 13,4–16,8 s | Aviso "Para conferir" | O texto não deu segurança? Ele avisa. |
| 16,8–21 s | Agenda e e-mail | Agenda do mês e resumo por e-mail. |
| 21–25,5 s | Cartela final | Teste grátis de 7 dias, sem cartão |

## Editar

Textos, tempos, recortes e sons em `build.py`; visual e animação em `modelo.tpl`. O `index.html` é gerado.

```powershell
npm run build
```

```powershell
npm run check
```

```powershell
npm run render
```

Telas novas: regerar com `media/_capturas-app/capturar_telas.py` e copiar para `assets/telas/`. Os recortes
usam coordenadas em pixels da captura: se o layout do app mudar, ajuste-os em `build.py`.
