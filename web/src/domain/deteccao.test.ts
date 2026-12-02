import { describe, expect, it } from 'vitest'
import { detectarPrazo, ORIGEM_IDENTIFICADA } from './deteccao'

const conferir = (origem: string) => /CONFERIR|Padrão/.test(origem)

describe('detectarPrazo (ADR-0011)', () => {
  it.each([
    ['Fica a parte intimada para, no prazo de 15 dias, apresentar contestação.', 15],
    ['Intime-se a parte autora para se manifestar em 5 (cinco) dias.', 5],
    ['Intime-se para, no prazo de quinze (15) dias, juntar documentos.', 15],
    ['Dentro de 5 dias, comprove o recolhimento das custas.', 5],
    ['Fica intimado para contestar no prazo legal de 15 dias, sob pena de revelia. Prazo de 15 dias.', 15],
    ['Manifeste-se a parte ré em dez dias.', 10],
  ])('ordem clara de intimação vira prazo identificado: %s', (texto, dias) => {
    expect(detectarPrazo(texto, 15)).toEqual({ dias, origem: ORIGEM_IDENTIFICADA })
  })

  it.each([
    ['Suspendo o processo pelo prazo de 90 dias.', 90],
    ['A audiência será realizada em 30 dias.', 30],
    ['Decorrido o prazo de 15 dias, arquivem-se.', 15],
    ['Defiro a dilação do prazo em 10 dias.', 10],
    ['Também em 5 dias úteis, sem nada.', 5],
    ['Aguarde-se em cartório pelo prazo de 30 dias.', 30],
  ])('número fora de uma ordem clara de intimação fica para conferir: %s', (texto, dias) => {
    const prazo = detectarPrazo(texto, 15)
    expect(prazo.dias).toBe(dias)
    expect(conferir(prazo.origem)).toBe(true)
  })

  it('mais de um prazo usa o menor e manda conferir', () => {
    expect(detectarPrazo('Prazo comum de 10 dias para alegações. Após o prazo de 5 dias, conclusos.', 15)).toEqual({
      dias: 5,
      origem: 'Mais de um prazo no texto (5, 10 dias) - usado o menor, CONFERIR',
    })
  })

  it('prazo em horas vira dias e manda conferir', () => {
    expect(detectarPrazo('Intime-se a executada para pagar em 48 horas.', 15)).toEqual({
      dias: 2,
      origem: 'Prazo em horas (48h) - CONFERIR',
    })
  })

  it('sem prazo no texto usa o padrão da organização', () => {
    const prazo = detectarPrazo('Vistos. Cite-se.', 20)
    expect(prazo).toEqual({ dias: 20, origem: 'Padrão (20 dias) - não identificado no texto' })
    expect(conferir(prazo.origem)).toBe(true)
  })
})
