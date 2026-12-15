import { describe, expect, it } from 'vitest'
import { saudeDoRobo, ultimaRodadaEsperada } from './robo'

// Horários em UTC; Brasília é UTC−3. 15/12/2026 é uma terça-feira.
describe('última rodada esperada do robô (07:00, seg. a sex.)', () => {
  it('depois das 07:30 de um dia útil, é a de hoje', () => {
    expect(ultimaRodadaEsperada(new Date('2026-12-15T10:30:00Z'))).toBe('2026-12-15')
  })

  it('antes das 07:30, ainda vale a do dia útil anterior', () => {
    expect(ultimaRodadaEsperada(new Date('2026-12-15T10:29:00Z'))).toBe('2026-12-14')
    expect(ultimaRodadaEsperada(new Date('2026-12-14T09:00:00Z'))).toBe('2026-12-11')
  })

  it('no fim de semana, é a de sexta', () => {
    expect(ultimaRodadaEsperada(new Date('2026-12-12T15:00:00Z'))).toBe('2026-12-11')
    expect(ultimaRodadaEsperada(new Date('2026-12-13T23:00:00Z'))).toBe('2026-12-11')
  })

  it('usa o dia de Brasília, não o de UTC', () => {
    // 01:00 UTC de sábado ainda é 22:00 de sexta em Brasília.
    expect(ultimaRodadaEsperada(new Date('2026-12-12T01:00:00Z'))).toBe('2026-12-11')
  })
})

describe('saúde do robô', () => {
  const agora = new Date('2026-12-15T15:00:00Z')

  it('em dia quando rodou na última manhã esperada', () => {
    expect(saudeDoRobo('2026-12-15T10:00:19Z', 2, agora)).toEqual({ tipo: 'em_dia' })
    expect(saudeDoRobo('2026-12-11T10:00:00Z', 2, new Date('2026-12-14T09:00:00Z'))).toEqual({ tipo: 'em_dia' })
  })

  it('conta as manhãs de segunda a sexta perdidas, inclusive no recesso', () => {
    expect(saudeDoRobo('2026-11-30T10:00:19Z', 2, agora)).toEqual({
      tipo: 'parado',
      desde: '2026-11-30',
      rodadasPerdidas: 11,
    })
    expect(saudeDoRobo('2026-12-18T10:00:00Z', 1, new Date('2026-12-22T11:00:00Z'))).toMatchObject({
      rodadasPerdidas: 2,
    })
  })

  it('uma única manhã perdida já conta', () => {
    expect(saudeDoRobo('2026-12-14T10:00:00Z', 2, agora)).toMatchObject({ tipo: 'parado', rodadasPerdidas: 1 })
  })

  it('sem monitoramento ativo não há o que cobrar', () => {
    expect(saudeDoRobo('2026-11-30T10:00:19Z', 0, agora)).toEqual({ tipo: 'sem_monitoramento' })
    expect(saudeDoRobo(null, 0, agora)).toEqual({ tipo: 'sem_monitoramento' })
  })

  it('nunca rodou com monitoramento ativo', () => {
    expect(saudeDoRobo(null, 1, agora)).toEqual({ tipo: 'nunca_rodou' })
  })
})
