import { ehDataISO } from './datas'
import type { DataISO } from './dias'
import { diasAte } from './urgencia'

/** O que o cálculo precisa de um prazo: o processo e quando o DJEN o publicou. */
export interface PrazoPublicado {
  processo: string | null
  djen_id: string
  data_disponibilizacao: string | null
  data_publicacao: string | null
}

/** Prazos cadastrados à mão ganham `djen_id` com este prefixo e não são publicações do DJEN. */
const PREFIXO_MANUAL = 'manual-'

/** Texto de apoio: deixa claro o que a contagem mede (e o que não mede). */
export const EXPLICACAO_SEM_PUBLICACAO =
  'Dias corridos desde a última publicação do DJEN neste processo. Só conta publicações: andamentos que não geram publicação no Diário não aparecem aqui.'

/**
 * Chave para comparar números de processo: só os dígitos, então a máscara do CNJ não importa.
 * Devolve `null` quando não há número.
 */
export function chaveDoProcesso(processo: string | null | undefined): string | null {
  const digitos = String(processo ?? '').replace(/\D/g, '')
  return digitos === '' ? null : digitos
}

/** A data em que o DJEN disponibilizou a publicação; sem ela, a data de publicação. */
function dataDaPublicacao(prazo: PrazoPublicado): DataISO | null {
  const disponibilizacao = prazo.data_disponibilizacao?.slice(0, 10)
  if (ehDataISO(disponibilizacao)) return disponibilizacao
  const publicacao = prazo.data_publicacao?.slice(0, 10)
  return ehDataISO(publicacao) ? publicacao : null
}

/**
 * A data da publicação mais recente de cada processo (chave: `chaveDoProcesso`).
 * Vale qualquer status — um prazo cumprido ou arquivado continua sendo uma publicação que existiu.
 * Prazos manuais e sem número de processo ficam de fora.
 */
export function ultimasPublicacoes(prazos: readonly PrazoPublicado[]): ReadonlyMap<string, DataISO> {
  const ultimas = new Map<string, DataISO>()
  for (const prazo of prazos) {
    if (prazo.djen_id.startsWith(PREFIXO_MANUAL)) continue
    const chave = chaveDoProcesso(prazo.processo)
    const data = dataDaPublicacao(prazo)
    if (!chave || !data) continue
    const atual = ultimas.get(chave)
    if (!atual || data > atual) ultimas.set(chave, data)
  }
  return ultimas
}

/** Data da última publicação do processo, ou `null` quando o DJEN nunca o publicou aqui. */
export function ultimaPublicacaoDoProcesso(
  ultimas: ReadonlyMap<string, DataISO>,
  processo: string | null | undefined,
): DataISO | null {
  const chave = chaveDoProcesso(processo)
  return chave ? (ultimas.get(chave) ?? null) : null
}

/** Dias corridos desde a última publicação; nunca negativo (data futura vale como hoje). */
export function diasSemPublicacao(ultima: DataISO, hoje: DataISO): number {
  return Math.max(0, diasAte(hoje, ultima) ?? 0)
}

/** Dias sem publicação do processo, ou `null` quando o DJEN nunca o publicou aqui. */
export function diasSemPublicacaoDoProcesso(
  ultimas: ReadonlyMap<string, DataISO>,
  processo: string | null | undefined,
  hoje: DataISO,
): number | null {
  const ultima = ultimaPublicacaoDoProcesso(ultimas, processo)
  return ultima ? diasSemPublicacao(ultima, hoje) : null
}

/** Opções do filtro "sem publicação há mais de N dias" (em dias corridos). */
export const LIMITES_SEM_PUBLICACAO = [15, 30, 60, 90] as const

export type OrdemPrazos = 'vencimento' | 'sem_publicacao'

interface PrazoComProcesso {
  processo: string | null
}

/**
 * Só os prazos cujo processo está sem publicação há **mais de** `minimo` dias.
 * Sem `minimo` devolve tudo; prazo sem publicação conhecida (manual, sem número) não casa.
 */
export function filtrarSemPublicacao<T extends PrazoComProcesso>(
  prazos: readonly T[],
  ultimas: ReadonlyMap<string, DataISO>,
  hoje: DataISO,
  minimo: number | null,
): T[] {
  if (minimo === null) return [...prazos]
  return prazos.filter((prazo) => {
    const dias = diasSemPublicacaoDoProcesso(ultimas, prazo.processo, hoje)
    return dias !== null && dias > minimo
  })
}

/**
 * Do processo parado há mais tempo para o mais recente; quem não tem publicação conhecida vai
 * para o fim. Empates mantêm a ordem recebida.
 */
export function ordenarPorSemPublicacao<T extends PrazoComProcesso>(
  prazos: readonly T[],
  ultimas: ReadonlyMap<string, DataISO>,
  hoje: DataISO,
): T[] {
  return prazos
    .map((prazo, posicao) => ({ prazo, posicao, dias: diasSemPublicacaoDoProcesso(ultimas, prazo.processo, hoje) }))
    .sort((a, b) => {
      if (a.dias === b.dias) return a.posicao - b.posicao
      if (a.dias === null) return 1
      if (b.dias === null) return -1
      return b.dias - a.dias
    })
    .map(({ prazo }) => prazo)
}

export function textoSemPublicacao(dias: number): string {
  if (dias <= 0) return 'Publicação hoje'
  return `Sem publicação há ${dias} ${dias === 1 ? 'dia' : 'dias'}`
}
