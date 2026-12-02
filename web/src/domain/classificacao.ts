// Classificação da publicação para a contagem do prazo (ADR-0011).
// O robô tem uma cópia deste trecho no nó "Processar Publicações" do n8n, entre
// `// <classificacao>` e `// </classificacao>`; o teste de paridade compara os dois.
// Sem imports: a cópia do robô é este mesmo código sem os tipos.

export interface DadosClassificacao {
  classe?: string | null
  orgao?: string | null
  teor?: string | null
  /** Nomes das partes destinatárias da comunicação. */
  destinatarios?: readonly string[] | null
}

export interface Classificacao {
  contagem: 'uteis' | 'corridos'
  /** Por que o prazo é contado em dias corridos (vai para a origem do prazo). */
  motivoCorridos: string | null
  /** Por que o prazo pode ser em dobro (só sinaliza; o cálculo não dobra). */
  motivoDobro: string | null
}

export const MOTIVO_PENAL = 'Processo penal: contado em dias corridos (CPP, art. 798) - CONFERIR'
export const MOTIVO_INFANCIA = 'Infância e juventude: contado em dias corridos (ECA, art. 152, § 2º) - CONFERIR'
export const MOTIVO_DOBRO_TEXTO = 'O texto fala em prazo em dobro - CONFERIR'
export const MOTIVO_DOBRO_ENTE = 'Intimação a ente público, MP ou Defensoria: prazo pode ser em dobro - CONFERIR'

function normalizarTexto(valor: string | null | undefined): string {
  return String(valor || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim()
}

const CLASSE_PENAL =
  /\b(PENAL|PENAIS|EXECUCAO DA PENA|CRIMINAL|CRIMINAIS|CRIME|CRIMES|HABEAS CORPUS|INQUERITO|PRISAO|FLAGRANTE|TERMO CIRCUNSTANCIADO|QUEIXA|RECURSO EM SENTIDO ESTRITO|CARTA TESTEMUNHAVEL|JURI|MEDIDAS? PROTETIVAS?|LIBERDADE PROVISORIA|NAO PERSECUCAO|TRANSACAO PENAL|LIVRAMENTO CONDICIONAL|INSANIDADE|COISAS APREENDIDAS)\b/
const ORGAO_PENAL = /\b(CRIM\w*|JURI|EXECUCOES? PENA\w*|VIOLENCIA DOMESTICA)\b/
const CLASSE_INFANCIA =
  /\b(ATO INFRACIONAL|INFANCIA|JUVENTUDE|ADOCAO|PODER FAMILIAR|MEDIDA DE PROTECAO A CRIANCA|MEDIDAS DE PROTECAO A CRIANCA)\b/
const ORGAO_INFANCIA = /\b(INFANCIA|JUVENTUDE|INFRACIONA\w*)\b/

const TEXTO_DOBRO = /\b(EM DOBRO|PRAZO DOBRADO|CONTAGEM EM DOBRO)\b/
const ENTE_PUBLICO =
  /^(A |O )?(UNIAO\b|FAZENDA |ESTADO D[EOA] |MUNICIPIO D|DISTRITO FEDERAL|PREFEITURA|INSTITUTO NACIONAL DO SEGURO SOCIAL|INSS\b|MINISTERIO PUBLICO|DEFENSORIA|PROCURADORIA|ADVOCACIA GERAL|AGENCIA NACIONAL|UNIVERSIDADE FEDERAL|INSTITUTO FEDERAL|AUTARQUIA|DEPARTAMENTO NACIONAL|DEPARTAMENTO ESTADUAL|DEPARTAMENTO DE ESTRADAS|DEPARTAMENTO DE TRANSITO|DETRAN|IBAMA|INCRA|CONSELHO REGIONAL|CONSELHO FEDERAL)/

/** Classifica a publicação: contagem (úteis ou corridos) e possível prazo em dobro. */
export function classificarPublicacao(dados: DadosClassificacao): Classificacao {
  const classe = normalizarTexto(dados.classe)
  const orgao = normalizarTexto(dados.orgao)
  const teor = normalizarTexto(dados.teor)
  const destinatarios = (dados.destinatarios || []).map(normalizarTexto).filter(Boolean)

  let motivoCorridos: string | null = null
  if (CLASSE_INFANCIA.test(classe) || ORGAO_INFANCIA.test(orgao)) motivoCorridos = MOTIVO_INFANCIA
  else if (CLASSE_PENAL.test(classe) || ORGAO_PENAL.test(orgao)) motivoCorridos = MOTIVO_PENAL

  let motivoDobro: string | null = null
  if (TEXTO_DOBRO.test(teor)) motivoDobro = MOTIVO_DOBRO_TEXTO
  else if (destinatarios.length > 0 && destinatarios.every((nome) => ENTE_PUBLICO.test(nome))) {
    motivoDobro = MOTIVO_DOBRO_ENTE
  }

  return { contagem: motivoCorridos ? 'corridos' : 'uteis', motivoCorridos, motivoDobro }
}
