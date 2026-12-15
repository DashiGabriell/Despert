/**
 * Congela o relógio da vitrine para as capturas saírem sempre iguais.
 * Hoje = segunda-feira, 16/11/2026, 10:24 em Brasília (a semana tem o feriado de 20/11).
 */
export const AGORA_FIXO = Date.parse('2026-11-16T10:24:00-03:00')

const DataReal = Date
class DataFixa extends DataReal {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(AGORA_FIXO)
    else super(...(args as [string]))
  }
  static now(): number {
    return AGORA_FIXO
  }
}
globalThis.Date = DataFixa as DateConstructor
