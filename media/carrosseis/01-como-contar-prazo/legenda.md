# Carrossel 01: Como contar prazo em dias úteis sem errar

## Legenda (copiar e colar)

Como contar prazo em dias úteis sem errar.

O prazo começa no primeiro dia útil depois da publicação, e só dias úteis entram na conta. Fins de semana, feriados nacionais, feriados locais cadastrados e recesso forense ficam de fora.

Salve este passo a passo para o próximo prazo.

#prazoprocessual #diasuteis #advogadosbrasil #direitoprocessual #advocacia

## Alt text (colar no app: "..." > Editar > Editar texto alternativo)

1. Capa com o título "Como contar prazo em dias úteis sem errar", selo do Despert no topo e ilustração de um escritório de advocacia em vinho, azul e dourado.
2. "Publicação não é o início do prazo": o dia da publicação não conta, e o início é o primeiro dia útil depois dela, valendo como dia 1.
3. Passo 1, ache o início: publicado numa sexta, sábado e domingo não são dias úteis, e o prazo começa na segunda, dia 1.
4. Passo 2, conte só dias úteis: sábado, domingo, feriados e recesso forense não contam; segunda a sexta contam e o dia de início vale como dia 1.
5. Exemplo ilustrativo de prazo de 5 dias úteis em dezembro: publicação na sexta 4, dias 1 a 5 de segunda 7 a sexta 11, com vencimento no dia 11.
6. Passo 3, confira o vencimento: 11/12, sexta-feira, último dia útil da contagem; o vencimento nunca cai em sábado, domingo, feriado ou recesso forense.
7. "Texto sem data clara?": o selo Para conferir aparece quando o texto não tem prazo, tem mais de um prazo ou traz prazo em horas; o usuário confere antes de confiar na data.
8. Chamada final em fundo azul-marinho com o selo do Despert: "Salve para o próximo prazo".

## Observações de revisão

- Regra de início (primeiro dia útil após a publicação) confirmada na revisão jurídica, alinhada ao DJEN e ao app.
- Exemplo dos slides 5 e 6 é ilustrativo (datas de dezembro de 2026, sem feriados no período) e está rotulado como tal.
- O selo "Para conferir" do slide 7 é reproduzido graficamente, no mesmo estilo das postagens existentes. Não é print do app.
- Não há preços, depoimentos nem números de uso.

## Como gerar de novo

Edite `carrossel.html` (texto e layout) e rode, a partir da raiz do projeto:

```
python carrosseis/render_html.py carrosseis/01-como-contar-prazo
```

Saída em `out/`: slide-01.jpg a slide-08.jpg (1080x1350), `contact-sheet.png` e `cover-grid.png`. Abra `carrossel.html` no navegador para ver todos os slides lado a lado.

## Publicação

Formato 4:5, 8 slides. Poste os JPGs de `out/` na ordem dos números.
