# _capturas-app — telas reais do app com dados de exemplo

Usadas em reels, carrosséis e anúncios que mostram o produto.

## telas/

Capturas das telas **do próprio app** (mesmos componentes React e CSS de `web/src`), geradas pela
vitrine em `web/vitrine/`: o Supabase é trocado por dados fictícios e o relógio fica fixo em
**segunda, 16/11/2026, 10:24** (a semana tem o feriado de 20/11). Cada execução sai idêntica.

| Arquivo | O que mostra |
|---|---|
| `prazos-*` | Lista de prazos: vence hoje, amanhã, em 3/7 dias, "conferir" e indicadores |
| `prazo-detalhe-*` | Detalhe do prazo que vence hoje (teor, datas, controle) |
| `prazo-conferir-*` | Prazo "Para conferir": robô não achou o prazo no texto e usou o padrão de 15 dias |
| `agenda-*` | Calendário de novembro com feriados (Proclamação, Consciência Negra) |
| `monitoramento-*` | OAB e processos monitorados (plano Solo: 1 OAB) |
| `historico-*` | Execuções diárias do robô às 07:00 |
| `configuracoes-desktop` | Plano, alertas, feriados locais e regras do robô |
| `email-*` | Resumo diário por e-mail, com o HTML real do robô (n8n "Montar E-mails") |

Tamanhos: `-desktop` 1440×900 @2x (2880×1800) e `-mobile` 390×844 @3x (1170×2532).

**Rótulo "Dados de exemplo":** as capturas saem limpas; o rótulo entra no layout da peça
(carrossel, reel, anúncio). Para gravar o rótulo na própria imagem, use `--selo`.

### Regerar

```bash
cd web && npm install && npm run vitrine:build && cd ..
python media/_capturas-app/capturar_telas.py                 # todas
python media/_capturas-app/capturar_telas.py agenda email    # só algumas
```

Para navegar ao vivo (e gravar a tela): `cd web && npm run vitrine` e abra
`http://localhost:5199/?tela=/agenda` (parâmetros: `tela`, `abrir=p1`…`p10`, `selo=0|1`).

Os dados ficam em `web/vitrine/dados.ts`; as datas são calculadas com as regras do app
(`src/domain/dias.ts`). Se o template de e-mail do n8n mudar, atualize `web/vitrine/Email.tsx`.

## gravacoes/

Gravações de tela (MP4, 60 fps) feitas na vitrine para usar em motion.

## dados-exemplo/

Reservado. A fonte dos dados de exemplo é `web/vitrine/dados.ts`.
