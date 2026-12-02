/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { classificarPublicacao, type DadosClassificacao } from './classificacao'
import { detectarPrazo } from './deteccao'
import { calcularVencimento, ehDiaUtil, feriadosDoTribunal, proximoDiaUtil, type DataISO, type FeriadoLocal } from './dias'

// O Vitest roda a partir de web/.
const fluxo = (arquivo: string) => readFileSync(join(process.cwd(), '..', 'n8n', arquivo), 'utf8')
const roboJson = fluxo('monitor-prazos-djen-supabase.n8n.json')
const convitesJson = fluxo('convites-despert.n8n.json')

interface No {
  name: string
  type: string
  parameters: { jsCode?: string }
}

interface Regra {
  ehDiaUtil(iso: DataISO): boolean
  proximoDiaUtil(iso: DataISO): DataISO
  calcularVencimento(inicio: DataISO, dias: number): DataISO
  calcularVencimentoCorrido(inicio: DataISO, dias: number): DataISO
}

interface Robo {
  criarRegra: (feriados: string[], recesso: boolean) => Regra
  feriadosDoTribunal: (feriados: readonly (FeriadoLocal | string)[], tribunal: string | null) => string[]
}

const nos = (texto: string): No[] => (JSON.parse(texto) as { nodes: No[] }).nodes

const codigoProcessar = nos(roboJson).find((n) => n.name === 'Processar Publicações')?.parameters.jsCode ?? ''

/** Executa o trecho do robô entre `// <marca>` e `// </marca>` e devolve o que `retorno` nomear. */
function trechoDoRobo<T>(marca: string, retorno: string): T {
  const inicio = codigoProcessar.indexOf(`// <${marca}>`)
  const fim = codigoProcessar.indexOf(`// </${marca}>`)
  if (inicio < 0 || fim < inicio) throw new Error(`Trecho <${marca}> não encontrado no n8n`)
  return new Function(`${codigoProcessar.slice(inicio, fim)}\nreturn ${retorno};`)() as T
}

function regraDoRobo(): Robo {
  return trechoDoRobo<Robo>('regra-vencimento', '{ criarRegra, feriadosDoTribunal }')
}

function datas(de: DataISO, quantidade: number): DataISO[] {
  const lista: DataISO[] = []
  const atual = new Date(`${de}T00:00:00Z`)
  for (let i = 0; i < quantidade; i++) {
    lista.push(atual.toISOString().slice(0, 10))
    atual.setUTCDate(atual.getUTCDate() + 1)
  }
  return lista
}

describe('paridade da regra de vencimento com o robô (ADR-0002)', () => {
  const { criarRegra } = regraDoRobo()
  const cenarios = [
    { nome: 'com recesso, sem feriados locais', feriados: [], recesso: true },
    { nome: 'sem recesso', feriados: [], recesso: false },
    { nome: 'com feriados locais', feriados: ['2026-01-25', '2026-07-09', '2027-11-30', '2028-02-29'], recesso: true },
  ]

  it.each(cenarios)('dia útil e próximo dia útil iguais ($nome)', ({ feriados, recesso }) => {
    const robo = criarRegra(feriados, recesso)
    const opcoes = { feriadosLocais: feriados, considerarRecesso: recesso }
    for (const dia of datas('2025-11-01', 1300)) {
      expect([dia, robo.ehDiaUtil(dia)]).toEqual([dia, ehDiaUtil(dia, opcoes)])
      expect([dia, robo.proximoDiaUtil(dia)]).toEqual([dia, proximoDiaUtil(dia, opcoes)])
    }
  })

  it.each(cenarios)('vencimento igual para prazos de 1 a 60 dias ($nome)', ({ feriados, recesso }) => {
    const robo = criarRegra(feriados, recesso)
    const opcoes = { feriadosLocais: feriados, considerarRecesso: recesso }
    for (const inicio of datas('2025-12-01', 500).filter((_, i) => i % 3 === 0)) {
      for (const dias of [1, 2, 5, 10, 15, 30, 60]) {
        expect([inicio, dias, robo.calcularVencimento(inicio, dias)]).toEqual([
          inicio,
          dias,
          calcularVencimento(inicio, dias, opcoes),
        ])
      }
    }
  })
})

describe('paridade de dias corridos e feriados por tribunal com o robô (ADR-0011)', () => {
  const { criarRegra, feriadosDoTribunal: feriadosDoRobo } = regraDoRobo()

  it.each([
    { nome: 'sem feriados locais', feriados: [] as string[] },
    { nome: 'com feriados locais', feriados: ['2026-01-25', '2026-07-09', '2027-11-30'] },
  ])('vencimento em dias corridos igual ($nome)', ({ feriados }) => {
    // o robô usa a regra sem recesso para dias corridos
    const robo = criarRegra(feriados, false)
    for (const inicio of datas('2025-12-01', 500).filter((_, i) => i % 3 === 0)) {
      for (const dias of [1, 2, 5, 10, 15, 30, 60]) {
        expect([inicio, dias, robo.calcularVencimentoCorrido(inicio, dias)]).toEqual([
          inicio,
          dias,
          calcularVencimento(inicio, dias, { feriadosLocais: feriados, considerarRecesso: true, contagem: 'corridos' }),
        ])
      }
    }
  })

  it('escolhe os mesmos feriados para cada tribunal', () => {
    const feriados: FeriadoLocal[] = [
      { data: '2026-02-16', tribunal: '' },
      { data: '2026-01-25', tribunal: 'TJSP' },
      { data: '2026-07-09', tribunal: 'TRT2' },
      { data: '2026-07-10', tribunal: null },
    ]
    for (const tribunal of ['TJSP', 'tj-sp', 'TRT2', 'TRF3', '', null]) {
      expect([tribunal, feriadosDoRobo(feriados, tribunal)]).toEqual([tribunal, feriadosDoTribunal(feriados, tribunal)])
    }
    // o robô também aceita a lista antiga, só com datas (vale para todos)
    expect(feriadosDoRobo(['2026-02-16'], 'TJSP')).toEqual(['2026-02-16'])
  })
})

describe('paridade da classificação e da detecção do prazo com o robô (ADR-0011)', () => {
  const classificarDoRobo = trechoDoRobo<typeof classificarPublicacao>('classificacao', 'classificarPublicacao')
  const detectarDoRobo = trechoDoRobo<typeof detectarPrazo>('deteccao-prazo', 'detectarPrazo')

  const textos = [
    'Fica a parte intimada para, no prazo de 15 dias, apresentar contestação.',
    'Intime-se a parte autora para se manifestar em 5 (cinco) dias.',
    'Suspendo o processo pelo prazo de 90 dias.',
    'A audiência será realizada em 30 dias.',
    'Decorrido o prazo de 15 dias, arquivem-se.',
    'Prazo comum de 10 dias para alegações. Após o prazo de 5 dias, conclusos.',
    'Intime-se a executada para pagar em 48 horas.',
    'Vistos. Cite-se.',
    'Manifeste-se a parte ré em dez dias. Intime-se.',
    'Intime-se a Fazenda, com prazo em dobro, para contrarrazões no prazo de 15 dias.',
    '',
  ]

  it('detecta o mesmo prazo nos dois lados', () => {
    for (const texto of textos) {
      expect([texto, detectarDoRobo(texto, 15)]).toEqual([texto, detectarPrazo(texto, 15)])
    }
  })

  it('classifica igual nos dois lados', () => {
    const casos: DadosClassificacao[] = [
      { classe: 'AÇÃO PENAL - PROCEDIMENTO ORDINÁRIO', orgao: '1ª Vara' },
      { classe: 'Procedimento Comum', orgao: 'Vara da Infância e da Juventude' },
      { classe: 'Procedimento Comum Cível', orgao: '1ª Vara Cível', destinatarios: ['INSS'] },
      { classe: 'Procedimento Comum Cível', orgao: '1ª Vara Cível', destinatarios: ['JOÃO', 'INSS'] },
      ...textos.map((teor) => ({ teor })),
      {},
    ]
    for (const dados of casos) {
      expect([dados, classificarDoRobo(dados)]).toEqual([dados, classificarPublicacao(dados)])
    }
  })
})

describe('fluxos do n8n', () => {
  it.each([
    ['robô', roboJson],
    ['convites', convitesJson],
  ])('o código de todos os nós do fluxo de %s é JavaScript válido', (_, texto) => {
    const codigos = nos(texto).filter((n) => n.type === 'n8n-nodes-base.code')
    expect(codigos.length).toBeGreaterThan(0)
    for (const n of codigos) {
      expect(() => new Function(n.parameters.jsCode ?? ''), n.name).not.toThrow()
    }
  })
})
