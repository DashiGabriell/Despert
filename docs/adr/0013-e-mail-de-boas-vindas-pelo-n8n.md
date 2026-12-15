# E-mail de boas-vindas pelo n8n, com fila no banco

Quem abre a própria organização no cadastro (o advogado solo, ou o Administrador que começa o teste) recebe um e-mail curto com os três passos que fazem o Despert funcionar: cadastrar a OAB, conferir o e-mail do resumo e conectar o Telegram. Enquanto a organização está em teste, o e-mail diz até quando o teste vai. O objetivo é levar a pessoa ao primeiro prazo capturado, não dar as boas-vindas por formalidade.

A confirmação do endereço de e-mail não é este e-mail. Ela continua com o Supabase Auth, que gera o link com o token e preenche `email_confirmed_at`. As boas-vindas só saem depois disso.

## Considered Options

- **Fila no banco lida pelo n8n a cada 5 minutos** (escolhido): o mesmo desenho dos convites. Falha do Gmail tenta de novo na próxima rodada; o que foi marcado nunca sai duplicado.
- **Disparo no cadastro (webhook do banco ou do Auth chamando o n8n)**: chega segundos antes, mas uma falha no envio perde o e-mail sem nova tentativa, e o disparo acontece antes da confirmação do endereço.
- **Confirmação de cadastro também pelo n8n**: reimplementaria o token e a verificação que o Supabase Auth já faz com segurança.

## Como funciona

- `boas_vindas` guarda uma linha por organização que já recebeu o e-mail. Ninguém logado lê; só a `service_role`.
- `robo_boas_vindas_pendentes()` devolve as organizações criadas no cadastro (`teste_iniciado_em` preenchido) há no máximo 7 dias, sem linha em `boas_vindas`, cujo primeiro Administrador tem e-mail confirmado e não é dev. Quem não confirma em 7 dias não recebe mais.
- `robo_marcar_boas_vindas(org, email)` registra o envio, só para o que o Gmail aceitou.
- Na criação da tabela, todas as organizações que já existiam entram como já recebidas: ninguém ganha boas-vindas atrasadas. Rodar a migração de novo não repete essa carga.

## Consequences

- Convidado não recebe: ele já ganhou o e-mail do convite e não abre organização (`ao_criar_conta` não cria organização para quem tem convite pendente). Organização criada pelo dev também não.
- O e-mail não tem promoção. É mensagem ligada ao serviço contratado, que não depende de consentimento de marketing (LGPD). Oferta, novidade ou newsletter, se vierem, são outro envio, com consentimento e descadastro.
- O texto fica no nó **Montar E-mails** do fluxo `n8n/boas-vindas-despert.n8n.json`; quem recebe é decidido no banco, com o teste `supabase/tests/boas_vindas.sql`.
- Os e-mails saem pelo mesmo Gmail do resumo e dos convites. Quando o volume crescer, um serviço de e-mail transacional com domínio próprio deve substituir o Gmail nos três fluxos de uma vez.
- Com a confirmação de e-mail desligada no Supabase Auth (como está no lançamento), toda conta nasce confirmada e o e-mail sai na rodada seguinte ao cadastro. Ligar a confirmação não exige mudar nada aqui.
