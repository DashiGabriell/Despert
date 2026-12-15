/**
 * Dados de exemplo da vitrine. Pessoas, empresas e processos são fictícios.
 * As datas são calculadas com as regras do próprio app (`src/domain/dias.ts`) a partir de
 * "hoje" = 16/11/2026, para que publicação, início e vencimento sejam coerentes entre si.
 */
import { calcularVencimento, ehDiaUtil, proximoDiaUtil, type DataISO, type OpcoesDias } from '../src/domain/dias'
import { formatarCNJ } from '../src/domain/cnj'
import { somarDias } from '../src/domain/datas'

export const HOJE: DataISO = '2026-11-16'
export const ORG = 'org-exemplo'
export const EU = 'u-helena'
export const EMAIL = 'helena.prado@exemplo.adv.br'

const REGRAS: OpcoesDias = { considerarRecesso: true }
const instante = (iso: DataISO, hora = '07:02') => `${iso}T${hora}:00-03:00`

/** Número CNJ fictício com dígito verificador válido (módulo 97). */
function cnj(sequencial: number, ano: number, j: number, tr: number, origem: number): string {
  const n = String(sequencial).padStart(7, '0')
  const base = `${n}${ano}${j}${String(tr).padStart(2, '0')}${String(origem).padStart(4, '0')}`
  const dv = 98 - Number(BigInt(`${base}00`) % 97n)
  return formatarCNJ(`${n}${String(dv).padStart(2, '0')}${base.slice(7)}`)
}

/**
 * Acha disponibilização, publicação e início que fazem `dias` vencerem em `vencimento`, na ordem
 * do robô: a disponibilização é um dia útil, a publicação é o dia útil seguinte.
 */
function datasPara(vencimento: DataISO, dias: number, opcoes: OpcoesDias = REGRAS) {
  for (let recuo = 1; recuo < 120; recuo++) {
    const disponibilizacao = somarDias(vencimento, -recuo)
    if (!ehDiaUtil(disponibilizacao, REGRAS)) continue
    const publicacao = proximoDiaUtil(disponibilizacao, REGRAS)
    const inicio =
      opcoes.contagem === 'corridos' ? somarDias(publicacao, 1) : proximoDiaUtil(publicacao, REGRAS)
    if (calcularVencimento(inicio, dias, opcoes) === vencimento) {
      return { disponibilizacao, publicacao, inicio }
    }
  }
  throw new Error(`Sem publicação para ${vencimento}`)
}

interface Modelo {
  id: string
  vence: DataISO
  dias: number
  processo: string
  tribunal: string
  orgao: string
  tipo: string
  classe: string
  partes: string
  teor: string
  status?: 'pendente' | 'conferir' | 'cumprido'
  origem?: string
  corridos?: boolean
}

const MODELOS: Modelo[] = [
  {
    id: 'p1', vence: '2026-11-16', dias: 15, processo: cnj(1048213, 2025, 8, 26, 100),
    tribunal: 'TJSP', orgao: '3ª Vara Cível do Foro Central', tipo: 'Intimação',
    classe: 'Procedimento Comum Cível', partes: 'Ana Lúcia Ferreira x Construtora Horizonte Ltda.',
    teor: 'Fica a parte autora intimada para, no prazo de 15 (quinze) dias, apresentar contrarrazões ao recurso de apelação interposto pela ré.',
  },
  {
    id: 'p2', vence: '2026-11-17', dias: 8, processo: cnj(1002547, 2025, 5, 2, 61),
    tribunal: 'TRT2', orgao: '61ª Vara do Trabalho de São Paulo', tipo: 'Intimação',
    classe: 'Ação Trabalhista - Rito Ordinário', partes: 'Carlos Eduardo Nunes x Logística Rápida Ltda.',
    teor: 'Intimem-se as partes da sentença. Prazo de 8 (oito) dias para eventual recurso ordinário.',
  },
  {
    id: 'p3', vence: '2026-11-19', dias: 5, processo: cnj(5013388, 2024, 8, 13, 24),
    tribunal: 'TJMG', orgao: '2ª Vara Cível de Belo Horizonte', tipo: 'Intimação',
    classe: 'Cumprimento de Sentença', partes: 'Marina Costa Rocha x Banco Exemplo S.A.',
    teor: 'Ciência às partes da decisão. Querendo, oponham embargos de declaração no prazo de 5 (cinco) dias.',
  },
  {
    id: 'p4', vence: '2026-11-23', dias: 15, processo: cnj(1121905, 2025, 8, 26, 100),
    tribunal: 'TJSP', orgao: '12ª Vara Cível do Foro Central', tipo: 'Intimação',
    classe: 'Procedimento Comum Cível', partes: 'Roberto Almeida Siqueira x Seguradora Aurora S.A.',
    teor: 'Manifeste-se a parte autora em réplica, no prazo de 15 (quinze) dias, sobre a contestação e documentos juntados.',
  },
  {
    id: 'p5', vence: '2026-11-25', dias: 15, processo: cnj(5004471, 2025, 4, 3, 6100),
    tribunal: 'TRF3', orgao: '1ª Vara Federal de São Paulo', tipo: 'Intimação',
    classe: 'Procedimento Comum', partes: 'Juliana Martins Teixeira x Instituto Nacional do Seguro Social',
    teor: 'Intimem-se as partes para se manifestarem sobre o laudo pericial no prazo comum de 15 (quinze) dias.',
  },
  {
    id: 'p6', vence: '2026-11-24', dias: 15, processo: cnj(1087766, 2025, 8, 26, 100),
    tribunal: 'TJSP', orgao: '5ª Vara de Família e Sucessões', tipo: 'Intimação',
    classe: 'Inventário', partes: 'Espólio de José Carvalho Lima',
    teor: 'Diga o inventariante sobre as últimas declarações e o recolhimento do imposto devido.',
    status: 'conferir', origem: 'Padrão (15 dias) - não identificado no texto',
  },
  {
    id: 'p7', vence: '2026-12-01', dias: 15, processo: cnj(1015532, 2024, 8, 26, 100),
    tribunal: 'TJSP', orgao: '8ª Vara Cível do Foro Regional de Santana', tipo: 'Intimação',
    classe: 'Cumprimento de Sentença', partes: 'Condomínio Edifício Primavera x Paulo Henrique Duarte',
    teor: 'Fica o executado intimado para, querendo, apresentar impugnação no prazo de 15 (quinze) dias.',
  },
  {
    id: 'p8', vence: '2026-12-09', dias: 15, processo: cnj(28833, 2025, 8, 19, 1),
    tribunal: 'TJRJ', orgao: '4ª Vara Cível da Capital', tipo: 'Intimação',
    classe: 'Procedimento Comum Cível', partes: 'Fernanda Ribeiro Gomes x Viação Litoral Ltda.',
    teor: 'Publicada a sentença, intimem-se. Prazo de 15 (quinze) dias para apelação.',
  },
  {
    id: 'p9', vence: '2026-11-27', dias: 10, corridos: true, processo: cnj(1502214, 2025, 8, 26, 50),
    tribunal: 'TJSP', orgao: '2ª Vara Criminal do Foro Central', tipo: 'Intimação',
    classe: 'Ação Penal - Procedimento Ordinário', partes: 'Justiça Pública x Renato Silva Moura',
    teor: 'Intime-se a defesa para apresentar alegações finais por memoriais no prazo de 10 (dez) dias.',
    status: 'conferir', origem: 'Identificado no texto · Processo penal: dias corridos',
  },
  {
    id: 'p10', vence: '2026-11-12', dias: 15, processo: cnj(1099120, 2025, 8, 26, 100),
    tribunal: 'TJSP', orgao: '21ª Vara Cível do Foro Central', tipo: 'Intimação',
    classe: 'Procedimento Comum Cível', partes: 'Luciana Prates x Telecom Brasil Exemplo S.A.',
    teor: 'Especifiquem as partes as provas que pretendem produzir, no prazo de 15 (quinze) dias.',
    status: 'cumprido',
  },
]

function prazoDe(m: Modelo) {
  const opcoes: OpcoesDias = m.corridos ? { ...REGRAS, contagem: 'corridos' } : REGRAS
  const datas = datasPara(m.vence, m.dias, opcoes)
  return {
    id: m.id,
    organizacao_id: ORG,
    user_id: EU,
    responsavel_id: EU,
    tambem_intimados: [],
    djen_id: `djen-${m.id}`,
    processo: m.processo,
    tribunal: m.tribunal,
    orgao: m.orgao,
    tipo: m.tipo,
    classe: m.classe,
    partes: m.partes,
    prazo_dias: m.dias,
    origem_prazo: m.origem ?? 'Identificado no texto',
    contagem: m.corridos ? 'corridos' : 'uteis',
    data_disponibilizacao: datas.disponibilizacao,
    data_publicacao: datas.publicacao,
    inicio_prazo: datas.inicio,
    vencimento: m.vence,
    status: m.status ?? 'pendente',
    link: 'https://comunica.pje.jus.br/',
    teor: m.teor,
    observacoes: null,
    cumprido_em: m.status === 'cumprido' ? instante('2026-11-11', '16:40') : null,
    created_at: instante(datas.publicacao),
    updated_at: instante(datas.publicacao),
  }
}

const organizacao = {
  id: ORG,
  nome: 'Prado Advocacia',
  rotulo: 'escritorio',
  plano: 'solo',
  situacao: 'ativa',
  teste_iniciado_em: '2026-09-01T09:00:00-03:00',
  pago_ate: '2027-12-31',
  limites: {},
  criado_em: '2026-09-01T09:00:00-03:00',
}

const monitoramento = (id: number, extra: Record<string, unknown>) => ({
  id, organizacao_id: ORG, user_id: EU, oab_numero: null, oab_uf: null, numero_processo: null,
  descricao: null, ativo: true, created_at: '2026-09-01T09:10:00-03:00', ...extra,
})

const execucoes = [16, 13, 12, 11, 10, 9, 6, 5, 4, 3].map((dia, i) => ({
  id: 500 - i,
  organizacao_id: ORG,
  user_id: null,
  executado_em: `2026-11-${String(dia).padStart(2, '0')}T07:0${i % 3}:1${i}-03:00`,
  origem: 'agendado',
  encontradas: [6, 4, 7, 3, 5, 2, 4, 6, 3, 5][i],
  novas: [2, 1, 3, 0, 2, 1, 0, 2, 1, 1][i],
  status: 'ok',
  detalhe: null,
}))

export const TABELAS: Record<string, unknown[]> = {
  membros: [{ organizacao_id: ORG, user_id: EU, papel: 'administrador', criado_em: organizacao.criado_em }],
  organizacoes: [organizacao],
  prazos: MODELOS.map(prazoDe).sort((a, b) => a.vencimento.localeCompare(b.vencimento)),
  monitoramentos: [
    monitoramento(1, { tipo: 'oab', oab_numero: '123456', oab_uf: 'SP', descricao: 'Dra. Helena Prado' }),
    monitoramento(3, { tipo: 'processo', numero_processo: MODELOS[0].processo, descricao: 'Ana Lúcia x Construtora Horizonte' }),
    monitoramento(4, { tipo: 'processo', numero_processo: MODELOS[4].processo, descricao: 'Juliana x INSS' }),
    monitoramento(5, { tipo: 'processo', numero_processo: MODELOS[7].processo, descricao: 'Fernanda x Viação Litoral', ativo: false }),
  ],
  feriados_organizacao: [
    { organizacao_id: ORG, data: '2026-12-08', descricao: 'Feriado municipal (exemplo)', tribunal: 'TJSP' },
  ],
  execucoes,
  configuracao_sistema: [
    { id: 1, n8n_webhook_url: '', dias_teste: 7, carencia_aviso_dias: 7, carencia_total_dias: 30, updated_at: organizacao.criado_em, updated_by: null },
  ],
  configuracoes: [
    { user_id: EU, email_destino: EMAIL, dias_alerta: 7, resumo_escopo: 'meus', updated_at: organizacao.criado_em },
  ],
  configuracoes_organizacao: [
    { organizacao_id: ORG, dias_retroativos: 3, prazo_padrao_dias: 15, considerar_recesso: true, webhook_token: 'exemplo', updated_at: organizacao.criado_em },
  ],
  buscas_agora: [],
  convites: [],
  auditoria: [],
}

export const RPC: Record<string, unknown> = {
  membros_da_organizacao: [{ user_id: EU, email: EMAIL, papel: 'administrador', criado_em: organizacao.criado_em }],
  alteracoes_do_prazo: [],
}

export const SESSAO = {
  access_token: 'vitrine',
  refresh_token: 'vitrine',
  expires_in: 3600,
  token_type: 'bearer',
  user: { id: EU, email: EMAIL, app_metadata: {}, user_metadata: {}, aud: 'authenticated', created_at: organizacao.criado_em },
}
