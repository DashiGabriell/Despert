import { describe, expect, it } from 'vitest'
import {
  chaveDoProcesso,
  diasSemPublicacao,
  filtrarSemPublicacao,
  LIMITES_SEM_PUBLICACAO,
  ordenarPorSemPublicacao,
  textoSemPublicacao,
  ultimaPublicacaoDoProcesso,
  ultimasPublicacoes,
  type PrazoPublicado,
} from './publicacoes'

const MASCARADO = '0801234-56.2026.8.26.0100'
const PURO = '08012345620268260100'

function publicacao(parcial: Partial<PrazoPublicado> = {}): PrazoPublicado {
  return {
    processo: MASCARADO,
    djen_id: 'djen-1',
    data_disponibilizacao: '2026-09-01',
    data_publicacao: '2026-09-02',
    ...parcial,
  }
}

describe('chaveDoProcesso', () => {
  it('ignora a máscara do CNJ', () => {
    expect(chaveDoProcesso(MASCARADO)).toBe(PURO)
    expect(chaveDoProcesso(PURO)).toBe(PURO)
  })

  it('devolve null quando não há número', () => {
    expect(chaveDoProcesso(null)).toBeNull()
    expect(chaveDoProcesso(undefined)).toBeNull()
    expect(chaveDoProcesso('  ')).toBeNull()
    expect(chaveDoProcesso('sem número')).toBeNull()
  })
})

describe('ultimasPublicacoes', () => {
  it('guarda a publicação mais recente de cada processo', () => {
    const ultimas = ultimasPublicacoes([
      publicacao({ djen_id: 'a', data_disponibilizacao: '2026-08-10' }),
      publicacao({ djen_id: 'b', data_disponibilizacao: '2026-09-20' }),
      publicacao({ djen_id: 'c', data_disponibilizacao: '2026-09-05' }),
      publicacao({ djen_id: 'd', processo: '1111111-11.2026.8.26.0001', data_disponibilizacao: '2026-07-01' }),
    ])
    expect(ultimas.get(PURO)).toBe('2026-09-20')
    expect(ultimas.get('11111111120268260001')).toBe('2026-07-01')
    expect(ultimas.size).toBe(2)
  })

  it('junta o mesmo processo com e sem máscara', () => {
    const ultimas = ultimasPublicacoes([
      publicacao({ djen_id: 'a', processo: MASCARADO, data_disponibilizacao: '2026-09-01' }),
      publicacao({ djen_id: 'b', processo: PURO, data_disponibilizacao: '2026-09-15' }),
    ])
    expect(ultimas.size).toBe(1)
    expect(ultimas.get(PURO)).toBe('2026-09-15')
  })

  it('usa a data de publicação quando falta a de disponibilização', () => {
    const ultimas = ultimasPublicacoes([
      publicacao({ data_disponibilizacao: null, data_publicacao: '2026-09-09' }),
    ])
    expect(ultimas.get(PURO)).toBe('2026-09-09')
  })

  it('ignora prazos manuais, sem processo e sem data válida', () => {
    const ultimas = ultimasPublicacoes([
      publicacao({ djen_id: 'manual-123', data_disponibilizacao: '2026-10-05' }),
      publicacao({ djen_id: 'b', processo: null }),
      publicacao({ djen_id: 'c', data_disponibilizacao: null, data_publicacao: null }),
      publicacao({ djen_id: 'd', data_disponibilizacao: '2026-13-45', data_publicacao: 'ontem' }),
    ])
    expect(ultimas.size).toBe(0)
  })

  it('aceita data com horário, pegando só o dia', () => {
    const ultimas = ultimasPublicacoes([publicacao({ data_disponibilizacao: '2026-09-30T00:00:00Z' })])
    expect(ultimas.get(PURO)).toBe('2026-09-30')
  })
})

describe('ultimaPublicacaoDoProcesso', () => {
  const ultimas = ultimasPublicacoes([publicacao({ data_disponibilizacao: '2026-09-20' })])

  it('acha o processo com ou sem máscara', () => {
    expect(ultimaPublicacaoDoProcesso(ultimas, MASCARADO)).toBe('2026-09-20')
    expect(ultimaPublicacaoDoProcesso(ultimas, PURO)).toBe('2026-09-20')
  })

  it('devolve null para processo desconhecido ou vazio', () => {
    expect(ultimaPublicacaoDoProcesso(ultimas, '9999999-99.2026.8.26.0001')).toBeNull()
    expect(ultimaPublicacaoDoProcesso(ultimas, null)).toBeNull()
  })
})

describe('diasSemPublicacao', () => {
  it('conta dias corridos, incluindo fins de semana e feriados', () => {
    // 2026-10-02 é sexta; 2026-10-05 é segunda: três dias corridos, um só dia útil.
    expect(diasSemPublicacao('2026-10-02', '2026-10-05')).toBe(3)
  })

  it('é zero no mesmo dia e um no dia seguinte', () => {
    expect(diasSemPublicacao('2026-10-06', '2026-10-06')).toBe(0)
    expect(diasSemPublicacao('2026-10-05', '2026-10-06')).toBe(1)
  })

  it('atravessa meses e anos', () => {
    expect(diasSemPublicacao('2025-12-31', '2026-01-01')).toBe(1)
    expect(diasSemPublicacao('2026-01-01', '2026-10-06')).toBe(278)
  })

  it('nunca fica negativo quando a data é futura', () => {
    expect(diasSemPublicacao('2026-10-10', '2026-10-06')).toBe(0)
  })
})

describe('filtro e ordem por tempo sem publicação', () => {
  const HOJE = '2026-10-06'
  const A = '1111111-11.2026.8.26.0001' // última publicação há 10 dias
  const B = '2222222-22.2026.8.26.0002' // há 30 dias
  const C = '3333333-33.2026.8.26.0003' // há 45 dias
  const ultimas = ultimasPublicacoes([
    publicacao({ djen_id: 'a', processo: A, data_disponibilizacao: '2026-09-26' }),
    publicacao({ djen_id: 'b', processo: B, data_disponibilizacao: '2026-09-06' }),
    publicacao({ djen_id: 'c', processo: C, data_disponibilizacao: '2026-08-22' }),
  ])
  const a = { processo: A }
  const b = { processo: B }
  const c = { processo: C }
  const c2 = { processo: C }
  const manual = { processo: '9999999-99.2026.8.26.0009' }
  const semNumero = { processo: null }

  it('sem limite devolve todos, na ordem recebida', () => {
    expect(filtrarSemPublicacao([a, b, c, manual], ultimas, HOJE, null)).toEqual([a, b, c, manual])
  })

  it('mantém só os processos parados há MAIS de N dias (o limite exato não entra)', () => {
    expect(filtrarSemPublicacao([a, b, c], ultimas, HOJE, 30)).toEqual([c])
    expect(filtrarSemPublicacao([a, b, c], ultimas, HOJE, 29)).toEqual([b, c])
    expect(filtrarSemPublicacao([a, b, c], ultimas, HOJE, 15)).toEqual([b, c])
    expect(filtrarSemPublicacao([a, b, c], ultimas, HOJE, 90)).toEqual([])
  })

  it('prazo sem publicação conhecida não casa com o filtro', () => {
    expect(filtrarSemPublicacao([manual, semNumero, c], ultimas, HOJE, 15)).toEqual([c])
  })

  it('ordena do mais parado para o mais recente, deixando o desconhecido no fim', () => {
    expect(ordenarPorSemPublicacao([manual, a, c, semNumero, b], ultimas, HOJE)).toEqual([c, b, a, manual, semNumero])
  })

  it('empates mantêm a ordem recebida e a entrada não é alterada', () => {
    const entrada = [c2, a, c]
    expect(ordenarPorSemPublicacao(entrada, ultimas, HOJE)).toEqual([c2, c, a])
    expect(ordenarPorSemPublicacao(entrada, ultimas, HOJE)[0]).toBe(c2)
    expect(entrada).toEqual([c2, a, c])
  })

  it('as opções do filtro são dias corridos crescentes', () => {
    expect([...LIMITES_SEM_PUBLICACAO]).toEqual([15, 30, 60, 90])
  })
})

describe('textoSemPublicacao', () => {
  it('escreve hoje, singular e plural', () => {
    expect(textoSemPublicacao(0)).toBe('Publicação hoje')
    expect(textoSemPublicacao(1)).toBe('Sem publicação há 1 dia')
    expect(textoSemPublicacao(45)).toBe('Sem publicação há 45 dias')
  })
})
