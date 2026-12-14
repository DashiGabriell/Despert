/** Regras de rastreamento de anúncios: onde o pixel roda, o que é cadastro e de onde ele veio. */

/**
 * Páginas em que o pixel registra visita. O app logado fica de fora (mostra dados de processo)
 * e `/convite/:token` também: o token iria junto na URL, e convidado não é teste novo.
 */
const ROTAS_RASTREADAS = ['/', '/login', '/termos', '/privacidade']

export function rotaRastreada(caminho: string): boolean {
  return ROTAS_RASTREADAS.includes(caminho.replace(/(.)\/+$/, '$1'))
}

/** Desenvolvimento e prévia local não contam, para não sujar os dados do pixel. */
export function ambienteRastreado(producao: boolean, host: string): boolean {
  return producao && host !== 'localhost' && host !== '127.0.0.1'
}

/**
 * Para a resposta de um cadastro sem erro. Sessão aberta só acontece em conta recém-criada.
 * Sem sessão (confirmação de e-mail ligada), o Supabase também responde a um e-mail já
 * cadastrado, mas devolve o usuário sem identidades.
 */
export function contaNova(resposta: {
  session?: unknown
  user?: { identities?: unknown[] | null } | null
}): boolean {
  return Boolean(resposta.session) || Boolean(resposta.user?.identities?.length)
}

const CHAVES_ORIGEM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid']

/** Origem do anúncio presente na URL, ou `null` quando a visita não veio de campanha. */
export function atribuicaoDaUrl(url: string, agora: Date): Record<string, string> | null {
  const parametros = new URL(url).searchParams
  const origem: Record<string, string> = {}
  for (const chave of CHAVES_ORIGEM) {
    const valor = parametros.get(chave)
    if (valor) origem[chave] = valor
  }
  if (Object.keys(origem).length === 0) return null
  return { ...origem, landing_page: url, captured_at: agora.toISOString() }
}
