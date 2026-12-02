# Estilo visual do Despert (posts e carrosséis)

Regras que valem para **toda** imagem do Despert: carrossel (`carrossel-despert`), post único (`postagem-despert`) e kit de postagens (`post-deck`). Origem: as 10 postagens em `_referencias/reestilizacao/postagens/`, aprovadas pelo usuário. Implementação: `carrosseis/_base/estilo.css`. Cores e fontes: `brand.md`.

Em dúvida, abra uma postagem de referência e um exemplo pronto (`carrosseis/01-como-contar-prazo/out/`, `postagens/01-inicio-do-prazo/out/`) e compare.

## Em uma frase

Papel quente de fundo, títulos em serifa elegante azul-marinho com a palavra-chave em vinho, detalhes dourados, cartões brancos com sombra suave, uma cartela escura azul-marinho para o resultado e a chamada, e sempre o selo de lacre no topo e a assinatura no rodapé. Tom de documento jurídico bem cuidado, não de anúncio.

## Anatomia da cartela

```
┌───────────────────────────────────────┐
│ [selo]  Despert                  NN/TT│  topo: selo 74px + marca + número (carrossel)
│         MONITOR DE PRAZOS · DJEN      │        ou chip de categoria (post único)
│                                       │
│ KICKER EM CAIXA-ALTA DOURADA          │  corpo: centralizado na vertical
│ Título em duas cores                  │
│ texto de apoio                        │
│ [componente visual]                   │
│                                       │
│───────────────────────────────────────│
│ O Diário publica. O Despert conta o prazo.     DESPERT │  rodapé fixo
└───────────────────────────────────────┘
```

Margens laterais de 76 px. Rodapé sempre igual. Selo e marca sempre presentes (exceto na capa ilustrada, que também os traz no topo).

## Cores

| Uso | Cor |
|---|---|
| Fundo da cartela | papel `#F8F5EF` |
| Título | azul-marinho `#14213D` |
| Palavra de destaque (uma por título) | vinho `#8B1E2D` |
| Kicker, detalhes sobre claro | dourado-texto `#735A0C` |
| Detalhes sobre escuro, setas | dourado `#C9A227` |
| Texto corrido | `#191F2E`; secundário `#6B6157` |
| Cartão | branco, borda `#E6DFD3` |
| Cartela e cartão escuros (resultado, chamada) | azul-marinho `#14213D` |
| Pausa, atenção, "para conferir" | dourado suave `#FBF0DC` / `#FBEEC4` |
| Vence hoje | vermelho `#C62828` |

Dourado `#C9A227` nunca em texto sobre fundo claro (contraste baixo): usar `#735A0C`.

## Tipografia

- **Cormorant Garamond 700** para títulos, números e datas grandes. **Source Serif 4** (400 a 700) para texto corrido.
- Título de capa e manchete: 92 a 104 px. Título de miolo: 84 px. Texto de apoio: 30 a 36 px. Mínimo na cartela: 20 px (rótulos em caixa-alta).
- Kicker: caixa-alta, 23 px, espaçamento largo, dourado-texto.
- Títulos com `text-wrap:balance`: nada de palavra sozinha na última linha.
- Uma palavra (ou expressão curta) em vinho por título. Nunca duas cores de destaque.

## Componentes

Cartões com raio de 20 a 22 px e sombra suave; chips em pílula; resultado em cartão azul-marinho com data grande em Cormorant; seta dourada entre "antes" e "depois"; passos numerados em círculos azul-marinho (o destaque em vinho). Lista completa e variantes em `.agents/skills/carrossel-despert/SKILL.md`. Precisa de algo novo: acrescente a `carrosseis/_base/estilo.css` seguindo estes mesmos tokens.

## Fundo e ilustração

Fundo liso, papel. A ilustração do escritório (`_brand/ilustracoes/`) só na capa, em faixa com máscara de degradê no topo. Nada de fotos de banco de imagem, gradientes chamativos, emojis, ícones genéricos de IA ou stickers.

## Formatos

4:5 (1080x1350) é o padrão. 1:1 (`f-1x1`) e 9:16 (`f-9x16`) usam os mesmos componentes; no story o CSS já reserva a zona segura do topo e do rodapé. A capa de um carrossel 4:5 precisa funcionar também cortada em 3:4 no grid do perfil (`out/cover-grid.png`).

## Densidade

Uma ideia por cartela. Título até 8 palavras, corpo até 25 a 30. O conteúdo ocupa a cartela com folga: nem colado no rodapé, nem com vazio grande sobrando. Verifique sempre o JPG em tamanho real.

## Voz

pt-BR, direto, sóbrio, de colega de profissão. Sem emojis nas imagens. Sem promessa de resultado. Exemplos com data ou número levam o rótulo "exemplo ilustrativo" ou "dados de exemplo" dentro da cartela.

## O que nunca fazer

- Trocar cores, fontes, selo ou rodapé.
- Usar o renderizador Pillow da skill global de carrossel ou qualquer gerador de imagem que não parta do `estilo.css`.
- Inventar depoimento, cliente, métrica, preço, @ ou link.
- Redesenhar a logo ou gerar a ilustração do escritório de novo.
