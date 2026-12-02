// Detecção do número de dias do prazo no texto da publicação (ADR-0011).
// O robô tem uma cópia deste trecho no nó "Processar Publicações" do n8n, entre
// `// <deteccao-prazo>` e `// </deteccao-prazo>`; o teste de paridade compara os dois.
// Sem imports: a cópia do robô é este mesmo código sem os tipos.
//
// Só vira prazo "Identificado no texto" (status pendente) o que aparece numa ordem clara de
// intimação ("no prazo de 15 dias", "intime-se para contestar em 15 dias"). Número solto,
// perto de suspensão, audiência, arquivamento ou prorrogação, ou mais de um número, vai
// para "Para conferir": o advogado confirma em vez de o robô chutar.

export interface PrazoDetectado {
  dias: number
  /** Texto para a origem do prazo; contém "CONFERIR" (ou "Padrão") quando precisa conferir. */
  origem: string
}

export const ORIGEM_IDENTIFICADA = 'Identificado no texto'

const POR_EXTENSO: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8,
  nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, sessenta: 60,
  noventa: 90,
}

const NUMERO = '(\\d{1,3}|um|uma|dois|duas|três|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|quarenta|sessenta|noventa)'
// âncora (prazo | dentro de | em), até duas palavras ("legal", "comum", "até"…), "de", o número,
// um eventual "(quinze)" ou "(15)" e "dia(s)".
const CANDIDATO = new RegExp(
  '(prazo|dentro de|(?<![a-zà-ú])em)\\s+((?:\\S+\\s+){0,2}?)(?:de\\s+)?' + NUMERO + '\\s*(?:\\([^)]{0,40}\\))?\\s*dias?(?![a-zà-ú])',
  'g',
)
// "em N dias" só é ordem de prazo quando a frase manda alguém fazer algo.
const ACAO =
  /(intim|manifest|apresent|junt|comprov|recolh|regulariz|emend|contest|recorr|cumpr|pag[auoe]|deposit|especifi|indiqu|indica|respond|impugn|contrarraz|esclare|providenci|requer|dig[ao]m?\b|fal[ae]m?\b|devolv|restitu|complement|promov|efetu|inform|tra[gz]|oferec|replic|retific|sanar|sane)/
// Contexto em que o número não é o prazo do advogado, ou é ambíguo.
const CONTEXTO_DUVIDOSO =
  /(suspen|sobrest|audi[eê]ncia|sess[aã]o|pauta|arquiv|prorroga|dilaç|dilac|redesign|adiad|adiament|aguard)/
// Logo antes da âncora: "após o prazo de", "decorrido o prazo de"… (prazo de outra pessoa ou já passado).
const PRAZO_PASSADO =
  /(ap[oó]s|decorrid[oa]s?|transcorrid[oa]s?|esgotad[oa]s?|decurso|ultrapassad[oa]s?|findo|escoad[oa])\s+(?:\S+\s+){0,2}$/

function numeroDe(token: string): number {
  return /^\d+$/.test(token) ? Number(token) : POR_EXTENSO[token] || 0
}

/** Trecho da frase antes da posição: do último ponto final seguido de espaço até ela. */
function fraseAntes(texto: string, posicao: number): string {
  const inicio = Math.max(0, posicao - 240)
  const trecho = texto.slice(inicio, posicao)
  const fim = Math.max(trecho.lastIndexOf('. '), trecho.lastIndexOf('; '), trecho.lastIndexOf('! '), trecho.lastIndexOf('? '))
  return fim >= 0 ? trecho.slice(fim + 2) : trecho
}

function listar(valores: readonly number[]): number[] {
  return [...new Set(valores)].sort((a, b) => a - b)
}

/** Dias do prazo citados no texto e se o robô pode confiar neles. */
export function detectarPrazo(texto: string, prazoPadrao: number): PrazoDetectado {
  const t = String(texto || '').toLowerCase()
  const claros: number[] = []
  const duvidosos: number[] = []

  for (const m of t.matchAll(CANDIDATO)) {
    const dias = numeroDe(m[3])
    if (dias < 1 || dias > 365) continue
    const posicao = m.index ?? 0
    const frase = fraseAntes(t, posicao) + m[1] + ' ' + m[2]
    const anteriores = t.slice(Math.max(0, posicao - 60), posicao)
    let claro = m[1] !== 'em' || ACAO.test(frase)
    if (CONTEXTO_DUVIDOSO.test(frase) || PRAZO_PASSADO.test(anteriores)) claro = false
    ;(claro ? claros : duvidosos).push(dias)
  }

  const distintosClaros = listar(claros)
  const todos = listar([...claros, ...duvidosos])
  if (distintosClaros.length === 1 && todos.length === 1) {
    return { dias: distintosClaros[0], origem: ORIGEM_IDENTIFICADA }
  }
  if (todos.length > 1) {
    return {
      dias: todos[0],
      origem: 'Mais de um prazo no texto (' + todos.join(', ') + ' dias) - usado o menor, CONFERIR',
    }
  }
  if (todos.length === 1) {
    return {
      dias: todos[0],
      origem: 'Prazo de ' + todos[0] + ' dias citado fora de uma ordem clara de intimação - CONFERIR',
    }
  }
  const horas = t.match(/(\d{1,3})\s*(?:\([^)]{0,40}\))?\s*horas/)
  if (horas) {
    return { dias: Math.max(1, Math.ceil(Number(horas[1]) / 24)), origem: 'Prazo em horas (' + horas[1] + 'h) - CONFERIR' }
  }
  return { dias: prazoPadrao, origem: 'Padrão (' + prazoPadrao + ' dias) - não identificado no texto' }
}
