# Captura: tela `/prazos` (dados de exemplo)

Para o carrossel 05 ("Do DJEN ao vencimento"). Não é a arte do carrossel: é a imagem da lista, para usar no slide de produto.

## Arquivos

| Arquivo | Uso |
|---|---|
| `prazos-dados-exemplo.png` | Captura original 1600×1200 |
| `prazos-dados-exemplo.jpg` | Mesma imagem, JPEG |
| `tela-prazos.html` | Fonte HTML da tela (regera a captura) |

## O que a imagem mostra

- Indicadores reais do app: Vencidos, Vencem hoje, Próximos 7 dias, Para conferir, Em aberto.
- Lista com vários níveis de urgência e um item "Para conferir" (faixa dourada + texto "conferir").
- Colunas com os rótulos do app: Situação, Vencimento, Processo, Tribunal / Órgão, Tipo, Prazo.
- Chip **dados de exemplo**. Processos, e-mails e nomes ocultos (`••••`).

## Regenerar

```
# Chrome headless, a partir da raiz do projeto
chrome --headless=new --disable-gpu --hide-scrollbars --window-size=1600,1200 --screenshot=_capturas-app/telas/prazos/prazos-dados-exemplo.png _capturas-app/telas/prazos/tela-prazos.html
```

Fontes em `../_fonts/`. Selo em `../../../_brand/logos/logo-despert-256.png`.
