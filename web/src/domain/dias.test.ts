import { describe, expect, it } from 'vitest'
import { calcularVencimento, feriadosDoTribunal, feriadosPorData, opcoesDoPrazo } from './dias'

describe('calcularVencimento', () => {
  it('conta o dia de início como dia 1 e segue em dias úteis', () => {
    // segunda 05/10/2026, 3 dias úteis → quarta 07/10/2026
    expect(calcularVencimento('2026-10-05', 3)).toBe('2026-10-07')
  })

  it('pula feriado nacional', () => {
    // 21/04/2026 (Tiradentes) é terça-feira feriada
    expect(calcularVencimento('2026-04-20', 2)).toBe('2026-04-22')
  })

  it('pula a Sexta-feira Santa, obtida da Páscoa do ano', () => {
    // Páscoa 2026 = 05/04 (domingo) → sexta-feira santa = 03/04/2026
    expect(calcularVencimento('2026-04-02', 3)).toBe('2026-04-07')
  })

  it('pula feriado local cadastrado pelo advogado', () => {
    // 06/10/2026 (terça) cadastrado como feriado local
    expect(calcularVencimento('2026-10-05', 2, { feriadosLocais: ['2026-10-06'] })).toBe(
      '2026-10-07',
    )
  })

  it('suspende a contagem durante o recesso forense (20/12 a 20/01)', () => {
    // início sexta 18/12/2026, 5 dias úteis → recesso empurra para 26/01/2027
    expect(calcularVencimento('2026-12-18', 5, { considerarRecesso: true })).toBe('2027-01-26')
  })

  it('conta normalmente quando o recesso está desativado', () => {
    expect(calcularVencimento('2026-12-18', 5, { considerarRecesso: false })).toBe('2026-12-24')
  })

  it('quando o início não é dia útil, começa no próximo dia útil', () => {
    // sábado 03/10/2026 → segunda 05/10 vale como dia 1, terça 06/10 é o vencimento
    expect(calcularVencimento('2026-10-03', 2)).toBe('2026-10-06')
  })

  it('atravessa a virada do ano pulando o feriado de 01/01', () => {
    // quarta 30/12/2026, recesso desativado → sexta 01/01 é feriada, segunda 04/01 é dia 3
    expect(calcularVencimento('2026-12-30', 5, { considerarRecesso: false })).toBe('2027-01-06')
  })

  it('com o recesso ativo, prazo iniciado em dezembro só vence em janeiro', () => {
    // 30/12/2026 está no recesso → dia 1 vira 21/01/2027 e o vencimento cai em 27/01/2027
    expect(calcularVencimento('2026-12-30', 5)).toBe('2027-01-27')
  })
})

describe('dias corridos (ADR-0011)', () => {
  const corridos = { contagem: 'corridos' } as const

  it('conta todos os dias a partir do início, que vale como dia 1', () => {
    // 05/10/2026 (segunda) + 4 dias = 09/10 (sexta)
    expect(calcularVencimento('2026-10-05', 5, corridos)).toBe('2026-10-09')
  })

  it('vencimento em fim de semana ou feriado passa para o próximo dia útil', () => {
    // 6º dia = sábado 10/10; domingo 11; 12/10 feriado → terça 13/10
    expect(calcularVencimento('2026-10-05', 6, corridos)).toBe('2026-10-13')
    expect(calcularVencimento('2026-10-05', 6, { ...corridos, feriadosLocais: ['2026-10-13'] })).toBe('2026-10-14')
  })

  it('não suspende no recesso, mesmo com o recesso ligado', () => {
    expect(calcularVencimento('2026-12-14', 10, { ...corridos, considerarRecesso: true })).toBe('2026-12-23')
    expect(calcularVencimento('2026-12-14', 10, { considerarRecesso: true })).toBe('2027-01-27')
  })

  it('início em dia não útil começa no próximo dia útil', () => {
    // sábado 03/10 → segunda 05/10 é o dia 1
    expect(calcularVencimento('2026-10-03', 5, corridos)).toBe('2026-10-09')
  })

  it('fica sempre no mesmo dia ou antes do cálculo em dias úteis', () => {
    for (const inicio of ['2026-01-05', '2026-04-01', '2026-11-30', '2026-12-17']) {
      for (const dias of [1, 5, 10, 15, 30]) {
        expect(calcularVencimento(inicio, dias, corridos) <= calcularVencimento(inicio, dias)).toBe(true)
      }
    }
  })
})

describe('feriados por tribunal (ADR-0011)', () => {
  const feriados = [
    { data: '2026-02-16', tribunal: '' },
    { data: '2026-01-25', tribunal: 'TJSP' },
    { data: '2026-07-09', tribunal: 'trt-2' },
  ]

  it('aplica os do tribunal do prazo e os de todos, comparando a sigla sem hífen nem caixa', () => {
    expect(feriadosDoTribunal(feriados, 'TJSP')).toEqual(['2026-02-16', '2026-01-25'])
    expect(feriadosDoTribunal(feriados, 'TRT2')).toEqual(['2026-02-16', '2026-07-09'])
    expect(feriadosDoTribunal(feriados, 'TRF3')).toEqual(['2026-02-16'])
  })

  it('prazo sem tribunal só recebe os feriados de todos', () => {
    expect(feriadosDoTribunal(feriados, '')).toEqual(['2026-02-16'])
    expect(feriadosDoTribunal(feriados, null)).toEqual(['2026-02-16'])
  })

  it('feriado de outro tribunal não adia o prazo', () => {
    const regras = { feriados: [{ data: '2026-10-06', tribunal: 'TJSP' }], considerarRecesso: true }
    expect(calcularVencimento('2026-10-05', 2, opcoesDoPrazo(regras, { tribunal: 'TJSP' }))).toBe('2026-10-07')
    expect(calcularVencimento('2026-10-05', 2, opcoesDoPrazo(regras, { tribunal: 'TRT2' }))).toBe('2026-10-06')
  })

  it('opções do prazo levam a forma de contar', () => {
    const regras = { feriados: [], considerarRecesso: false }
    expect(opcoesDoPrazo(regras, { tribunal: 'TJSP', contagem: 'corridos' })).toEqual({
      feriadosLocais: [],
      considerarRecesso: false,
      contagem: 'corridos',
    })
    expect(opcoesDoPrazo(regras, {}).contagem).toBe('uteis')
  })

  it('agenda mostra um rótulo por data, com o tribunal', () => {
    expect(
      feriadosPorData([
        { data: '2026-01-25', tribunal: 'TJSP', descricao: 'Aniversário de SP' },
        { data: '2026-01-25', tribunal: 'TRT2', descricao: 'Aniversário de SP' },
        { data: '2026-02-16', tribunal: '', descricao: 'Carnaval' },
      ]),
    ).toEqual([
      { data: '2026-01-25', descricao: 'Aniversário de SP (TJSP) · Aniversário de SP (TRT2)' },
      { data: '2026-02-16', descricao: 'Carnaval' },
    ])
  })
})
