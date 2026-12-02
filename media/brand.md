# Despert: marca para conteúdo (carrosséis e postagens)

Fonte: extraído do app (cópias em `_brand/app-css/`, `_brand/logos/`, `_brand/ilustracoes/`) e de `PRODUCT.md`. Em caso de divergência, o código do app prevalece.

Regras visuais completas (posts, carrosséis e stories): `ESTILO.md`.

## Conta

- Nome: **Despert**
- Assinatura: **Monitor de prazos · DJEN**
- Rodapé usado nas postagens: "O Diário publica. O Despert conta o prazo."
- Handle: ainda não definido. Não usar @ até confirmar.

## Público

Advogados brasileiros que respondem por prazos processuais. Prioridade: advogado solo. Secundário: escritórios e departamentos jurídicos.

## Tom

Direto, sóbrio, de colega de profissão. Português do Brasil. Sem emojis nos slides. Sem promessas de resultado: o produto mostra o mecanismo (publicação no DJEN, contagem em dias úteis, data de vencimento) e não garante que nenhum prazo será perdido.

Palavras a evitar (ver `GLOSSARY.md`): deadline, trial, tenant, sem andamento, dia útil bancário.

## Cores

| Papel | Hex |
|---|---|
| Destaque principal (vinho) | `#8B1E2D` |
| Títulos e fundo escuro (azul-marinho) | `#14213D` |
| Detalhe (dourado) | `#C9A227` |
| Dourado para texto sobre fundo claro | `#735A0C` |
| Fundo (papel) | `#F8F5EF` |
| Texto corrido | `#191F2E` |
| Texto secundário | `#6B6157` |
| Linhas | `#E6DFD3` |

Use o vinho como acento das palavras-chave. O dourado aparece em kickers e detalhes, nunca em texto longo sobre fundo claro (contraste baixo; usar `#735A0C`).

## Tipografia

- Títulos: **Cormorant Garamond** (700), como no app.
- Texto corrido: **Source Serif 4** (400 a 700), como no app.
- Kickers: caixa-alta, espaçamento largo, cor dourado escuro (`#735A0C`).
- Arquivos das fontes (variáveis, licença OFL): `_brand/fontes/`. Os carrosséis as carregam por `@font-face` em `carrosseis/_base/estilo.css`, sem internet.

## Logo

- Selo de lacre vinho com "D" dourado.
- Arquivo principal: `_brand/logos/logo-despert-256.png` (cópia em `_brand/logos/logo-despert-256.png`, usada no topo dos carrosséis).
- Versões: `_brand/logos/logo-despert.png` (alta resolução, 1,8 MB), `_brand/logos/favicon.ico`.
- Usar a logo sem distorção e sem alterar cores.

## Ilustração

Cena de escritório (mesa, cadeira, notebook, estante, skyline) em vinho, marinho e dourado sobre papel. Arquivos: `_brand/ilustracoes/bg-login-desktop.webp`, `bg-login-mobile.webp` e `bg-login-desktop.jpg`. Serve para slides de foto e capas.

## Dados que não podem ser inventados

- Depoimentos, logos de clientes, número de usuários, métricas de uso.
- Preços: confirmar antes de publicar. A postagem 09 das postagens existentes diz "Pix ou cartão"; o `PRODUCT.md` diz que a cobrança é manual, por Pix ou boleto, sem checkout.
- Planos vigentes: Solo R$ 79,90; Escritório R$ 397,90; Corporativo R$ 849,90 (ADR-0009). Teste grátis de 7 dias no plano Solo.

## Referências visuais

Postagens já feitas em `_referencias/reestilizacao/postagens/` (1080x1350). Seguir o mesmo padrão: papel de fundo, título em duas cores, kicker dourado, rodapé com "DESPERT".
