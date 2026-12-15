import { diaDaSemana, FUSO, hojeISO, somarDias } from './datas'
import type { DataISO } from './dias'

/**
 * O agendamento do n8n roda às 07:00 de segunda a sexta (cron `0 7 * * 1-5`, fuso de Brasília),
 * sem pular feriado nem recesso. Damos meia hora de folga para a rodada terminar e ser gravada.
 */
const MINUTO_DA_RODADA = 7 * 60 + 30

function ehDiaDeRodada(iso: DataISO): boolean {
  const dia = diaDaSemana(iso)
  return dia >= 1 && dia <= 5
}

function minutosEmBrasilia(agora: Date): number {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: FUSO,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(agora)
  const valor = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value ?? 0)
  return valor('hour') * 60 + valor('minute')
}

/** Dia da última rodada agendada que já devia ter terminado em `agora`. */
export function ultimaRodadaEsperada(agora: Date): DataISO {
  let dia = hojeISO(agora)
  if (!ehDiaDeRodada(dia) || minutosEmBrasilia(agora) < MINUTO_DA_RODADA) dia = somarDias(dia, -1)
  while (!ehDiaDeRodada(dia)) dia = somarDias(dia, -1)
  return dia
}

export type SaudeRobo =
  | { tipo: 'em_dia' }
  /** Ninguém tem monitoramento ativo: o robô não tem o que buscar, então não há o que cobrar. */
  | { tipo: 'sem_monitoramento' }
  | { tipo: 'nunca_rodou' }
  /** `rodadasPerdidas` conta as manhãs de segunda a sexta sem nenhuma execução gravada. */
  | { tipo: 'parado'; desde: DataISO; rodadasPerdidas: number }

/**
 * Diz se o robô perdeu rodadas agendadas. Pega o caso em que ele dispara mas falha antes de
 * gravar a execução (chave do Supabase inválida, por exemplo), que não aparece como falha.
 */
export function saudeDoRobo(
  ultimaExecucao: string | null | undefined,
  monitoramentosAtivos: number,
  agora: Date,
): SaudeRobo {
  if (monitoramentosAtivos <= 0) return { tipo: 'sem_monitoramento' }
  if (!ultimaExecucao) return { tipo: 'nunca_rodou' }
  const desde = hojeISO(new Date(ultimaExecucao))
  const esperada = ultimaRodadaEsperada(agora)
  let rodadasPerdidas = 0
  for (let dia = somarDias(desde, 1); dia <= esperada; dia = somarDias(dia, 1)) {
    if (ehDiaDeRodada(dia)) rodadasPerdidas++
  }
  return rodadasPerdidas > 0 ? { tipo: 'parado', desde, rodadasPerdidas } : { tipo: 'em_dia' }
}
