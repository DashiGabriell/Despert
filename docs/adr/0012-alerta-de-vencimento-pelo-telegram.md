# Alerta de vencimento pelo Telegram, antes do WhatsApp

O resumo diário por e-mail tem um ponto fraco: e-mail de sistema cai em Promoções ou fica sem ler, e o prazo se perde mesmo calculado certo. O Despert passa a mandar também uma mensagem curta no Telegram, uma vez por manhã de dia útil, para quem tiver prazo vencido (até 30 dias), vencendo hoje, urgente (1 a 3 dias) ou para conferir. Quem não tem nada nessas quatro listas não recebe mensagem. O canal é opcional e pessoal: cada membro liga o próprio Telegram em Configurações. Vale para todos os planos, inclusive o período de teste.

## Considered Options

- **Telegram primeiro** (escolhido): API de bots gratuita, sem custo por mensagem e sem modelo de mensagem aprovado; o n8n já tem o nó. Serve para medir quantos membros ligam um canal fora do e-mail antes de pagar pelo WhatsApp.
- **WhatsApp pela API oficial (Meta ou parceiro)**: alcance muito maior entre advogados, mas custo por conversa, modelos aprovados e mais burocracia. Fica para depois, se a adesão ao Telegram mostrar que vale.
- **WhatsApp por biblioteca não oficial**: barato, mas o número é banido sem aviso. Alerta de prazo não pode depender disso.

## Como funciona

- O vínculo fica em `telegram_vinculos`, uma linha por pessoa. A pessoa lê a própria linha e não a escreve: o site chama `telegram_gerar_codigo()`, que devolve um código de uso único válido por 30 minutos, e abre `t.me/<bot>?start=<código>`. O n8n recebe o `/start`, chama `robo_telegram_vincular(código, chat)` (só `service_role`) e grava o chat. Assim ninguém aponta os próprios prazos para o chat de outra pessoa.
- Um chat atende uma conta só: ligar o mesmo chat a outra conta desliga a anterior.
- `/parar` no bot, "Desconectar" no site ou o Telegram recusar a mensagem (bot bloqueado) apagam o vínculo.
- O que entra no alerta é decidido no banco, em `robo_alertas_telegram()`, com o mesmo escopo do resumo por e-mail ("meus" ou "todos", com o mesmo padrão por papel). O n8n só formata o texto e envia.
- Organização suspensa não recebe alerta, como não recebe busca.

## Consequences

- O texto da mensagem é montado no nó do n8n, como o HTML do resumo e o dos convites. Mudar o que entra no alerta é mudar a função do banco (com o teste `supabase/tests/alerta_telegram.sql`); mudar a redação é mudar o nó.
- "Urgente" aqui é de 1 a 3 dias, a mesma faixa de `web/src/domain/urgencia.ts`. Se a faixa mudar lá, mude na função.
- O token do bot é segredo da instalação do n8n (credencial Telegram API). O site só precisa do nome do bot, em `VITE_TELEGRAM_BOT`. Sem ele, o cartão do Telegram não aparece em Configurações.
- O dev, ao "Entrar como advogado", não liga nem desliga o Telegram do advogado: o vínculo é sempre da sessão real.
- A troca para WhatsApp, se vier, reaproveita `robo_alertas_telegram` (que pode virar um nome neutro) e muda só o vínculo e o envio.
