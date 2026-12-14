# Efeitos sonoros do Despert

Regra da marca: som de **escritório real** (papel, madeira, cera, caneta), discreto, nunca bip, "swoosh" eletrônico ou
"plim" de aplicativo. O som acompanha o movimento; não chama atenção para si.

## 1. Kit próprio, gerado em código: `procedural/`

`gerar_sfx.py` sintetiza cada som a partir de ruído filtrado e ressonâncias físicas, com uma ambiência curta de sala.
Três variações por som (`-01`, `-02`, `-03`), para não repetir o mesmo arquivo em cortes seguidos.
Formato: WAV 48 kHz / 24 bits, estéreo compatível com mono, nível uniforme (~ -18 dB RMS, pico abaixo de -1 dBFS).
Sem licença de terceiros: o som é nosso.

| Som | Duração | Onde usar |
|---|---|---|
| `papel-virar` | 0,6 s | troca de cartela, virar "página" no reel |
| `papel-deslizar` | 0,8 s | card ou tela entrando de lado |
| `whoosh-suave` | 0,75 s | transição de cena (ar de folha passando) |
| `clique-suave` | 0,2 s | toque em botão, item marcado |
| `toque-madeira` | 0,7 s | alerta/aviso (nota de marimba, quente) |
| `caneta-assinatura` | 1,2–1,4 s | "cumprido", conferência, assinatura |
| `carimbo-cera` | 0,8–0,9 s | selo do logo, fechamento da vinheta |
| `pasta-fechar` | 1,1 s | encerramento, "processo arquivado" |

Regerar (precisa de numpy e scipy; ffmpeg opcional para 24 bits):

```bash
python media/_audio/sfx/gerar_sfx.py                 # todos
python media/_audio/sfx/gerar_sfx.py carimbo-cera    # só um
```

A mesma semente gera sempre o mesmo arquivo; para outra "tomada", mude `VARIACOES` ou a semente no script.

## 2. Sons gravados de bancos licenciados: `licenciados/`

Para o que síntese não faz bem (ambiente de escritório, chuva na janela, teclado mecânico, folhear um livro grosso),
use gravações reais. Fontes, da mais segura para a que exige mais cuidado:

| Fonte | Licença | Observação |
|---|---|---|
| **Sonniss — GDC Game Audio Bundle** (sonniss.com/gameaudiogdc) | Royalty-free, uso comercial, sem crédito | Pacotes anuais gratuitos de qualidade profissional (foley, ambientes). Melhor custo-benefício. |
| **Pixabay Sound Effects** (pixabay.com/sound-effects) | Licença Pixabay, uso comercial sem crédito | Qualidade irregular: ouça em fone antes. Não revenda o som isolado. |
| **Freesound** (freesound.org) | Varia **por arquivo**: CC0, CC-BY ou CC-BY-NC | Use só **CC0** ou **CC-BY** (com crédito). **CC-BY-NC não** serve para anúncio nem conteúdo de marca. |

Buscas que funcionam (em inglês): `paper page turn`, `paper slide desk`, `wax seal stamp`, `fountain pen writing`,
`folder close desk`, `office room tone quiet`, `soft wood tap`, `marimba single note`.

Como guardar:
1. Salve em `licenciados/<fonte>/<nome-descritivo>.wav` (prefira WAV 48 kHz; converta MP3 só se não houver WAV).
2. Registre **uma linha** em `licencas.csv` antes de usar em qualquer peça (URL, autor, licença, se exige crédito).
3. Se a licença exigir crédito (CC-BY), o crédito vai na legenda do post/descrição do vídeo.

Os WAVs de `licenciados/` entram no Git (exceção no `.gitignore`), porque não dá para regerar e a licença precisa
acompanhar o arquivo. O `procedural/` fica fora (regera em segundos).

## Mixagem (referência rápida)

- Voz em -16 LUFS (Instagram/Reels); trilha 18–20 dB abaixo da voz; efeitos 6–10 dB abaixo da voz.
- Um efeito por ação. Se dois movimentos acontecem juntos, só o principal ganha som.
- Antecipe 1–2 quadros: o som começa um pouquinho antes do movimento chegar.
