# Carrossel 03: Como o recesso entra na conta do prazo

Publicar antes de 20/12 (o CTA diz "Salve antes de 20/12").

## Legenda (copiar e colar)

Como o recesso entra na conta do prazo.

De 20/12 a 20/01, os prazos processuais ficam suspensos (CPC, art. 220). Suspender não é zerar: os dias já contados ficam guardados e a contagem segue no primeiro dia útil depois de 20/01.

Se a publicação sair dentro do recesso, o prazo só começa a contar depois de 20/01.

Salve antes de 20/12 para consultar quando o recesso chegar.

#recessoforense #prazoprocessual #diasuteis #advogados #cpc

## Alt text (colar no app: "..." > Editar > Editar texto alternativo)

1. Capa com o título "Como o recesso entra na conta do prazo", selo do Despert no topo e ilustração de um escritório de advocacia em vinho, azul e dourado.
2. "De 20/12 a 20/01, o prazo não corre": cartão com o período de 20/12 a 20/01 e as indicações "CPC, art. 220" e "suspende, não zera".
3. "Suspender não é zerar": três etapas, antes de 20/12 o prazo corre, de 20/12 a 20/01 fica em pausa e depois de 20/01 segue de onde parou.
4. "Expediente volta, prazo ainda não": o expediente forense pode voltar em 7/01 e varia conforme o tribunal; os prazos seguem suspensos até 20/01. Em 2027, o primeiro dia útil depois de 20/01 é quinta-feira, 21/01.
5. Exemplo ilustrativo de prazo de 5 dias úteis: publicação na terça 15/12, dias 1 a 3 de 16 a 18/12, suspensão de 20/12 a 20/01 e dias 4 e 5 em 21 e 22/01, com vencimento em 22/01. Sem o recesso, venceria em 22/12.
6. "Publicado dentro do recesso": publicação em 22/12 (exemplo); o prazo começa em 21/01, quinta-feira, primeiro dia útil depois de 20/01, e vale como dia 1.
7. "A regra muda conforme o rito": CPC, art. 220; CLT, art. 775-A; CPP, art. 798-A, com exceções. No processo penal, a suspensão não vale para réus presos, casos da Lei Maria da Penha e medidas urgentes.
8. "O recesso já vem considerado": o Despert pula de 20/12 a 20/01 enquanto a opção "Considerar recesso forense" estiver ativa. A opção vale para toda a organização e só o Administrador altera.
9. Chamada final em fundo azul-marinho com o selo do Despert: "Salve antes de 20/12. Para consultar quando o recesso chegar."

## Observações de revisão

Conferido contra a lei e contra o código do app.

- CPC, art. 220: prazos suspensos de 20/12 a 20/01, inclusive. Juízes e servidores seguem exercendo suas atribuições, sem audiências nem sessões de julgamento (§§ 1º e 2º).
- CPC, art. 219: contagem em dias úteis. Art. 224, §§ 2º e 3º: início no primeiro dia útil depois da publicação.
- CLT, art. 775-A: suspensão de 20/12 a 20/01 na Justiça do Trabalho.
- CPP, art. 798-A: suspensão no processo penal, com exceções (réus presos, Lei Maria da Penha, medidas urgentes). Por isso o slide 7 traz o aviso.
- Resolução CNJ 244/2016: o recesso é de expediente; os prazos são suspensos pelo CPC. Base do slide 4.
- Jurisprudência do STJ: intimação publicada no recesso tem início de prazo no primeiro dia útil depois de 20/01. Base do slide 6.
- App: opção `considerar_recesso` (padrão ligada, vale para a organização, só o Administrador edita). O texto do slide 8 reproduz o texto da caixa de seleção.
- Contas: 15/12/2026 é terça e 21/01/2027 é quinta. Sem recesso, os 5 dias úteis iriam de 16 a 22/12, o que bate com a nota do slide 5.
- Juizados Especiais ficaram de fora de propósito: as fontes divergem e o carrossel não deve afirmar o que não está assentado.
- Exemplos dos slides 5 e 6 são ilustrativos e estão rotulados.
- O slide 8 reproduz a opção do app graficamente. Não é print.
- Não há preços, depoimentos nem números de uso.
- Pendência: uma última leitura de um advogado antes de publicar, principalmente slides 4, 6 e 7.
- `GLOSSARY.md` usa "recesso forense" como sinônimo de suspensão de prazos. O carrossel distingue expediente de prazo. Vale ajustar o glossário depois.

## Como gerar de novo

Edite `carrossel.html` e rode, a partir da raiz do projeto:

```
python carrosseis/render_html.py carrosseis/03-recesso-forense
```

Saída em `out/`: slide-01.jpg a slide-09.jpg (1080x1350), `contact-sheet.png` e `cover-grid.png`.

## Publicação

Formato 4:5, 9 slides. Poste os JPGs de `out/` na ordem dos números.
