import { domingoDePascoa } from './pascoa'

/** Data no formato ISO `YYYY-MM-DD`, sem fuso — o prazo é calendário, não instante. */
export type DataISO = string

/**
 * `uteis`: regra geral do CPC (art. 219). `corridos`: processo penal (CPP, art. 798) e
 * infância e juventude (ECA, art. 152, § 2º) — ver ADR-0011.
 */
export type Contagem = 'uteis' | 'corridos'

export interface OpcoesDias {
  /** Feriados estaduais/municipais e suspensões de expediente que valem para este prazo. */
  feriadosLocais?: readonly DataISO[]
  /** Considera o recesso forense de 20/12 a 20/01 (CPC art. 220). Ignorado em dias corridos. */
  considerarRecesso?: boolean
  /** Padrão: dias úteis. */
  contagem?: Contagem
}

/** Feriado local cadastrado pela organização; tribunal vazio vale para todos (ADR-0011). */
export interface FeriadoLocal {
  data: DataISO
  tribunal?: string | null
}

/** Sigla comparável à do DJEN: maiúsculas, só letras e números (`trt-2` → `TRT2`). */
export function normalizarTribunal(tribunal: string | null | undefined): string {
  return (tribunal ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
}

/**
 * Datas dos feriados locais que valem para um prazo do tribunal: os cadastrados para ele e os
 * sem tribunal (todos). Prazo sem tribunal só recebe os de todos — na dúvida, menos feriados,
 * vencimento mais cedo.
 */
export function feriadosDoTribunal(
  feriados: readonly FeriadoLocal[],
  tribunal: string | null | undefined,
): DataISO[] {
  const alvo = normalizarTribunal(tribunal)
  return feriados
    .filter((f) => {
      const deles = normalizarTribunal(f.tribunal)
      return deles === '' || (alvo !== '' && deles === alvo)
    })
    .map((f) => f.data)
}

/**
 * Um rótulo por data para a agenda: a descrição com o tribunal ("Aniversário de SP (TJSP)");
 * duas linhas na mesma data viram um rótulo só.
 */
export function feriadosPorData(
  feriados: readonly (FeriadoLocal & { descricao: string })[],
): { data: DataISO; descricao: string }[] {
  const porData = new Map<DataISO, string[]>()
  for (const f of feriados) {
    const tribunal = normalizarTribunal(f.tribunal)
    const rotulo = tribunal ? `${f.descricao} (${tribunal})` : f.descricao
    porData.set(f.data, [...(porData.get(f.data) ?? []), rotulo])
  }
  return [...porData].map(([data, rotulos]) => ({ data, descricao: rotulos.join(' · ') }))
}

/** O que a organização configura e vale para o cálculo de qualquer prazo dela. */
export interface RegrasDaOrganizacao {
  feriados: readonly FeriadoLocal[]
  considerarRecesso: boolean
}

/** Opções de contagem de um prazo: feriados do tribunal dele e a forma de contar. */
export function opcoesDoPrazo(
  regras: RegrasDaOrganizacao,
  prazo: { tribunal?: string | null; contagem?: Contagem | null },
): OpcoesDias {
  return {
    feriadosLocais: feriadosDoTribunal(regras.feriados, prazo.tribunal),
    considerarRecesso: regras.considerarRecesso,
    contagem: prazo.contagem === 'corridos' ? 'corridos' : 'uteis',
  }
}

function paraData(iso: DataISO): Date {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return new Date(Date.UTC(ano, mes - 1, dia))
}

function paraISO(data: Date): DataISO {
  return data.toISOString().slice(0, 10)
}

function somaDias(data: Date, quantidade: number): Date {
  const copia = new Date(data)
  copia.setUTCDate(copia.getUTCDate() + quantidade)
  return copia
}

const NOMES_FERIADOS_FIXOS: Record<string, string> = {
  '01-01': 'Confraternização Universal',
  '04-21': 'Tiradentes',
  '05-01': 'Dia do Trabalho',
  '09-07': 'Independência',
  '10-12': 'Nossa Senhora Aparecida',
  '11-02': 'Finados',
  '11-15': 'Proclamação da República',
  '11-20': 'Consciência Negra',
  '12-25': 'Natal',
}

const FERIADOS_NACIONAIS_FIXOS = Object.keys(NOMES_FERIADOS_FIXOS)

const sextaFeiraSanta = new Map<number, DataISO>()

function ehSextaFeiraSanta(iso: DataISO): boolean {
  const ano = Number(iso.slice(0, 4))
  let santa = sextaFeiraSanta.get(ano)
  if (!santa) {
    santa = paraISO(somaDias(paraData(domingoDePascoa(ano)), -2))
    sextaFeiraSanta.set(ano, santa)
  }
  return iso === santa
}

/** Recesso forense de 20/12 a 20/01 (CPC art. 220), ativo por padrão. */
function emRecesso(iso: DataISO): boolean {
  const mesDia = iso.slice(5)
  return mesDia >= '12-20' || mesDia <= '01-20'
}

/** Nome do feriado nacional na data (inclui a Sexta-feira Santa), ou `null`. */
export function nomeFeriadoNacional(iso: DataISO): string | null {
  if (ehSextaFeiraSanta(iso)) return 'Sexta-feira Santa'
  return NOMES_FERIADOS_FIXOS[iso.slice(5)] ?? null
}

export function ehDiaUtil(iso: DataISO, opcoes: OpcoesDias = {}): boolean {
  const data = paraData(iso)
  const diaSemana = data.getUTCDay()
  if (diaSemana === 0 || diaSemana === 6) return false
  if (ehSextaFeiraSanta(iso)) return false
  if (opcoes.feriadosLocais?.includes(iso)) return false
  if (opcoes.considerarRecesso !== false && emRecesso(iso)) return false
  return !FERIADOS_NACIONAIS_FIXOS.includes(iso.slice(5))
}

export function proximoDiaUtil(iso: DataISO, opcoes: OpcoesDias = {}): DataISO {
  let atual = somaDias(paraData(iso), 1)
  while (!ehDiaUtil(paraISO(atual), opcoes)) atual = somaDias(atual, 1)
  return paraISO(atual)
}

/**
 * Calcula o vencimento a partir do início, que vale como dia 1 (mesma regra do robô — ver
 * ADR-0002). Em dias úteis, pula fins de semana, feriados e recesso. Em dias corridos (ADR-0011),
 * conta todos os dias, sem recesso, e o vencimento que cair em fim de semana ou feriado passa
 * para o próximo dia útil.
 */
export function calcularVencimento(
  inicio: DataISO,
  dias: number,
  opcoes: OpcoesDias = {},
): DataISO {
  if (opcoes.contagem === 'corridos') {
    const semRecesso: OpcoesDias = { ...opcoes, considerarRecesso: false }
    const primeiro = ehDiaUtil(inicio, semRecesso) ? inicio : proximoDiaUtil(inicio, semRecesso)
    const fim = paraISO(somaDias(paraData(primeiro), dias - 1))
    return ehDiaUtil(fim, semRecesso) ? fim : proximoDiaUtil(fim, semRecesso)
  }
  let atual = ehDiaUtil(inicio, opcoes) ? inicio : proximoDiaUtil(inicio, opcoes)
  for (let decorridos = 1; decorridos < dias; decorridos++) {
    atual = proximoDiaUtil(atual, opcoes)
  }
  return atual
}
