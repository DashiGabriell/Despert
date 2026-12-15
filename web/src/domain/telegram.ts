/**
 * Alerta pelo Telegram (ADR-0012): nome do bot, link de vínculo e situação do vínculo.
 * O que entra no alerta é decidido no banco (`robo_alertas_telegram`); aqui fica só o que o
 * site mostra.
 */

/** Linha de `telegram_vinculos` como o site a lê (a própria pessoa). */
export interface VinculoTelegram {
  chat_id: number | null
  codigo: string | null
  codigo_expira_em: string | null
  vinculado_em: string | null
}

export type SituacaoTelegram = 'desligado' | 'aguardando' | 'ligado'

/**
 * Nome de usuário do bot, sem "@" nem o endereço t.me. O Telegram exige 5 a 32 caracteres
 * (letras, números e _), começando por letra e terminando em "bot". Fora disso, `null`.
 */
export function nomeDoBot(valor: string | undefined | null): string | null {
  const nome = (valor ?? '')
    .trim()
    .replace(/^https?:\/\/(www\.)?(t|telegram)\.me\//i, '')
    .replace(/^@/, '')
    .replace(/\/+$/, '')
  return /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(nome) && /bot$/i.test(nome) ? nome : null
}

/** Link que abre o bot já com o código de vínculo (`/start <código>`). */
export function linkDeVinculo(bot: string, codigo: string): string {
  return `https://t.me/${encodeURIComponent(bot)}?start=${encodeURIComponent(codigo)}`
}

/**
 * Ligado: o robô já gravou o chat. Aguardando: há um código ainda válido e nenhum chat (a
 * pessoa abriu o bot, mas ainda não apertou "Iniciar"). Desligado: o resto.
 */
export function situacaoTelegram(vinculo: VinculoTelegram | null | undefined, agora: Date): SituacaoTelegram {
  if (!vinculo) return 'desligado'
  if (vinculo.chat_id !== null) return 'ligado'
  if (vinculo.codigo && vinculo.codigo_expira_em && Date.parse(vinculo.codigo_expira_em) > agora.getTime()) {
    return 'aguardando'
  }
  return 'desligado'
}
