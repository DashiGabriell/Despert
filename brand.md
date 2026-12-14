# Despert: marca para conteúdo (carrosséis e postagens)

Fonte: extraído de `web/src/index.css`, `web/src/design-system.css`, `web/public/` e `PRODUCT.md`. Em caso de divergência, o código do app prevalece.

## Conta

- Nome: **Despert**
- Assinatura: **Monitor de prazos · DJEN**
- Rodapé usado nas postagens: "O Diário publica. O Despert conta o prazo."
- Handle: **@despert.adv** (Instagram).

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
- Nos carrosséis de Instagram as duas fontes vêm do Google Fonts, carregadas pelo HTML (`media/carrosseis/_base/estilo.css`).

## Logo

- Selo de lacre vinho com "D" dourado.
- Arquivo principal: `web/public/logo-despert-256.png` (cópia em `media/_brand/logos/logo-despert-256.png`, usada no topo dos carrosséis).
- Versões: `web/public/logo-despert.png` (alta resolução).
- Usar a logo sem distorção e sem alterar cores.

## Ilustração

Cena de escritório (mesa, cadeira, notebook, estante, skyline) em vinho, marinho e dourado sobre papel. Arquivos: `web/public/bg-login-desktop.webp` e `bg-login-mobile.webp`. Serve para slides de foto e capas.

## Dados que não podem ser inventados

- Depoimentos, logos de clientes, número de usuários, métricas de uso.
- Preços: os do `docs/produto.md` (ADR-0009). Cobrança: Pix ou cartão, pelo Checkout do Asaas (ADR-0010). Confirmar valores antes de publicar.
- Planos vigentes: Solo R$ 79,90; Escritório R$ 397,90; Corporativo R$ 849,90 (ADR-0009). Teste grátis de 7 dias no plano Solo.

## Referências visuais

Postagens já feitas em `media/_referencias/reestilizacao/postagens/` (1080x1350). Seguir o mesmo padrão: papel de fundo, título em duas cores, kicker dourado, rodapé com "DESPERT".
