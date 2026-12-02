# "Busca agora" chama o n8n direto do navegador

O botão Busca agora faz um GET na Production URL do webhook do n8n, direto do navegador, com o token da organização no cabeçalho `X-Despert-Token`. O n8n precisa responder ao preflight de CORS (o nó **Disparo pelo Site** tem `Allowed Origins = *`). O resultado da execução é observado pela tabela de execuções, que a app já assina em tempo real.

## Considered Options

- **GET direto com o token em cabeçalho** (escolhido): zero peças novas, o disparo é um evento raro e o retorno já chega por outro canal (execuções no banco). O token fica fora da URL, então não aparece em logs de acesso do n8n ou do proxy nem no histórico do navegador.
- **GET direto com o token na query string e fallback `no-cors`** (versão anterior): funcionava sem preflight, mas o token ficava registrado nas URLs. Um cabeçalho personalizado não pode ser enviado em `no-cors`, então o fallback saiu.
- **Proxy via Edge Function do Supabase**: resposta legível sempre e sem depender do CORS do n8n, mas é mais um serviço para manter, com segredo e URL próprios.

## Consequences

- Se o n8n (ou o proxy na frente dele) não responder ao preflight, o navegador recusa a chamada: o site desfaz o registro do disparo e avisa o usuário. Não há retorno silencioso com o token na URL.
- O token é por organização e revogável (gerar novo), não é credencial de infraestrutura. O n8n valida o token contra o banco antes de qualquer coisa, e o robô só age se houver um registro recente de Buscar agora.
- O fluxo do n8n ainda lê `?token=` como compatibilidade durante a atualização; a leitura deve ser removida do nó **Configurar** depois que o site novo estiver no ar.
