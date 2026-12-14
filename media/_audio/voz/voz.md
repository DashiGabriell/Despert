# Locução com Fish Audio — passo a passo

Para os reels e anúncios do Despert. Você faz os passos 1 a 4 uma vez; depois, cada locução é um comando.
Fonte: documentação oficial (docs.fish.audio), consultada em dezembro de 2026. Preços e modelos mudam; confira antes de pagar.

## 1. Criar a conta

1. Acesse **fish.audio/auth/signup**, crie a conta e confirme o e-mail.
2. No site você já pode testar vozes digitando texto (sem código).

## 2. Escolher o modelo

| Modelo | Uso | Preço (por milhão de bytes de texto) |
|---|---|---|
| `s3-pro` | **Padrão do script.** Português é idioma nativo (nível 1), entrega estável, bom com números e nomes | US$ 15 |
| `s3-pro-free` | Testes (limites de uso justo) | grátis |
| `drama-3` | Interpretação mais teatral; dirigido em linguagem natural | US$ 50 |

Ordem de grandeza: um roteiro de reel tem uns 600 caracteres, ou seja, cerca de **US$ 0,01 por geração**.
A API é pré-paga ("Pay as you go", sem mensalidade): coloque um crédito pequeno (ex.: US$ 5) na área de cobrança da API (Billing) da sua conta. Erro `402` = sem crédito.

## 3. Criar a chave da API

1. Entre em **fish.audio/app/api-keys** → **Create New Key**. Nome: `despert-local`. Se quiser, defina validade.
2. Copie a chave **uma vez** e guarde no gerenciador de senhas.
3. Deixe a chave só na variável de ambiente `FISH_API_KEY` do seu Windows (nunca em arquivo do repositório):

```powershell
setx FISH_API_KEY "cole-a-chave-aqui"
```

Feche e reabra o terminal depois do `setx`. Se a chave vazar, apague-a no mesmo painel e crie outra.

## 4. Escolher a voz (Model Id)

Você tem dois caminhos:

**A) Voz da biblioteca (mais rápido).** Em **fish.audio/app/discovery**, filtre por português e ouça. Para a marca, busque voz
adulta, calma, sem sotaque carregado, que soe como colega de escritório e não como locutor de rádio. Escolhida a voz, abra-a e use
**⋯ → Copy Model Id** (o mesmo id aparece na URL). Antes de usar em anúncio pago, confira nos termos da voz/plataforma se o uso
comercial é permitido.

**B) Clonar uma voz própria (identidade exclusiva).** Só com voz sua ou de quem autorizou **por escrito** (a própria Fish Audio exige
isso; voz de terceiros ou de figura pública, nunca). Como gravar a amostra:
- 2 ou 3 trechos de 15 a 20 s (total de 30 a 60 s), formando um parágrafo completo;
- cômodo silencioso com tecidos (sofá, cortina), sem eco, TV, ar-condicionado ou trânsito;
- microfone de celular ou headset a um palmo da boca, volume e tom constantes, meio segundo de pausa entre frases;
- leia no tom que a marca usa: calmo, claro, sem pressa. Texto sugerido para gravar está no fim deste arquivo.

No site, na área de clonagem de voz (Voice Cloning), envie os arquivos → dê o nome `Despert - locução`. Copie o Model Id.

Guarde o id também como variável (não é segredo, mas evita repetir):

```powershell
setx FISH_VOICE_ID "id-da-voz"
```

## 5. Gerar a locução

Escreva o roteiro num `.txt` (UTF-8) ao lado do projeto do reel e rode, da raiz do repositório:

```powershell
python media/_audio/voz/gerar_voz.py reels/03-prazo-em-horas/voz.txt
```

Sai `voz.wav` (44,1 kHz) e `voz.json` com todos os parâmetros (para refazer igual). Opções úteis:

| Opção | Efeito |
|---|---|
| `--velocidade 0.95` | um pouco mais lento (0,5 a 2,0) |
| `--temperatura 0.5` | entonação mais estável; `0.8` = mais variada |
| `--modelo s3-pro-free` | testar sem gastar crédito |
| `--saida caminho.mp3` | MP3 192 kbps em vez de WAV |

Os áudios gerados ficam fora do Git (`*.wav`/`*.mp3` estão no `.gitignore`); o `.txt` e o `.json` entram, então qualquer locução
pode ser refeita.

## 6. Escrever para a voz soar humana

- Frases curtas, uma ideia por frase. Ponto final dá pausa; vírgula dá respiro.
- Escreva números como se fala quando importar a leitura: "quinze dias úteis", "art. duzentos e dezenove do CPC".
- Siglas: teste a leitura de "CPC", "OAB" e "DJEN" na primeira geração; se alguma sair errada, escreva por extenso ("Diário de Justiça Eletrônico Nacional").
- Direção de interpretação no `s3-pro`: colchetes com descrição livre antes do trecho, por exemplo
  `[calmo, como quem explica a um colega] O prazo começa no dia seguinte à publicação.`
  e marcações pontuais: `<emphasis>dias úteis</emphasis>`, `<slow>vinte de novembro</slow>`, `<soft>...</soft>`.
- Não aceite a primeira geração: gere 2 ou 3 e escolha. Se um trecho sair estranho, regenere só aquele trecho.
- Depois, na edição: corte respirações longas, aplique um de-esser leve e deixe a trilha 18 a 20 dB abaixo da voz.

## Texto para gravar a amostra de clonagem

> Todo dia, antes das sete, o Diário de Justiça publica centenas de intimações. Algumas são suas. O Despert lê cada uma,
> identifica o prazo, conta os dias úteis com os feriados do seu tribunal e avisa você por e-mail. Quando o texto não deixa
> o prazo claro, ele não chuta: marca para você conferir. O cumprimento continua sendo seu. A tranquilidade também.
