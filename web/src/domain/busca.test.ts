import { describe, expect, it } from 'vitest'
import {
  COOLDOWN_MS,
  estadoDaBusca,
  execucaoDoDisparo,
  formatarRestante,
  pendenciaBusca,
  cabecalhosDisparo,
  CABECALHO_TOKEN,
  restanteCooldown,
  urlDisparo,
} from './busca'

describe('pendenciaBusca', () => {
  it('exige webhook antes de monitoramento ativo', () => {
    expect(pendenciaBusca('', [{ ativo: true }])).toBe('webhook')
    expect(pendenciaBusca('   ', [{ ativo: true }])).toBe('webhook')
    expect(pendenciaBusca(null, [])).toBe('webhook')
    expect(pendenciaBusca('https://n8n/x', [{ ativo: false }])).toBe('monitoramento')
    expect(pendenciaBusca('https://n8n/x', [{ ativo: true }])).toBeNull()
  })
})

describe('disparo do webhook', () => {
  it('mantém o token fora da URL', () => {
    expect(urlDisparo(' https://n8n.vps/webhook/monitor-prazos ')).toBe('https://n8n.vps/webhook/monitor-prazos')
    expect(urlDisparo('https://n8n.vps/webhook/x?a=1')).toBe('https://n8n.vps/webhook/x?a=1')
  })

  it('manda o token num cabeçalho, só com letras e números', () => {
    expect(cabecalhosDisparo('abc123')).toEqual({ [CABECALHO_TOKEN]: 'abc123' })
    expect(cabecalhosDisparo('a b-c\n9')).toEqual({ [CABECALHO_TOKEN]: 'abc9' })
  })
})

describe('cooldown de 10 minutos', () => {
  const disparo = '2026-10-06T10:00:00.000Z'
  const base = Date.parse(disparo)

  it('bloqueia por 10 minutos depois do último disparo', () => {
    expect(restanteCooldown(disparo, base)).toBe(COOLDOWN_MS)
    expect(restanteCooldown(disparo, base + 9 * 60_000)).toBe(60_000)
    expect(restanteCooldown(disparo, base + 10 * 60_000)).toBe(0)
    expect(restanteCooldown(null, base)).toBe(0)
  })

  it('formata a contagem regressiva em m:ss', () => {
    expect(formatarRestante(COOLDOWN_MS)).toBe('10:00')
    expect(formatarRestante(61_000)).toBe('1:01')
    expect(formatarRestante(500)).toBe('0:01')
  })
})

describe('execucaoDoDisparo', () => {
  it('só reconhece execuções registradas depois do disparo', () => {
    const disparo = Date.parse('2026-10-06T10:00:00Z')
    const antiga = { executado_em: '2026-10-06T07:00:00Z' }
    const nova = { executado_em: '2026-10-06T10:00:40Z' }
    expect(execucaoDoDisparo([antiga], disparo)).toBeNull()
    expect(execucaoDoDisparo([nova, antiga], disparo)).toBe(nova)
  })
})

describe('estadoDaBusca', () => {
  const agora = Date.parse('2026-10-06T10:01:00Z')

  it('fica "buscando" até o robô responder ou estourar o tempo de espera', () => {
    const disparadoEm = agora - 60_000
    expect(estadoDaBusca({ disparadoEm, respondida: false, restanteMs: 1, agora })).toBe('buscando')
    expect(estadoDaBusca({ disparadoEm, respondida: true, restanteMs: 1, agora })).toBe('bloqueado')
    expect(
      estadoDaBusca({ disparadoEm: agora - 4 * 60_000, respondida: false, restanteMs: 1, agora }),
    ).toBe('bloqueado')
  })

  it('volta a "ocioso" quando o cooldown acaba', () => {
    expect(estadoDaBusca({ disparadoEm: null, respondida: false, restanteMs: 0, agora })).toBe(
      'ocioso',
    )
  })

  it('cota do dia esgotada e somente leitura travam o botão, mesmo sem cooldown', () => {
    const base = { disparadoEm: null, respondida: false, restanteMs: 0, agora }
    expect(estadoDaBusca({ ...base, esgotado: true })).toBe('esgotado')
    expect(estadoDaBusca({ ...base, esgotado: true, indisponivel: true })).toBe('indisponivel')
    expect(estadoDaBusca({ ...base, restanteMs: 5000, esgotado: true })).toBe('esgotado')
  })

  it('uma busca em andamento continua aparecendo como "buscando"', () => {
    expect(
      estadoDaBusca({ disparadoEm: agora - 1000, respondida: false, restanteMs: 1, agora, esgotado: true }),
    ).toBe('buscando')
  })
})

describe('intervalo mínimo do plano', () => {
  it('usa o intervalo informado (30 min no Solo)', () => {
    const disparo = '2026-10-06T10:00:00.000Z'
    const base = Date.parse(disparo)
    const trinta = 30 * 60_000
    expect(restanteCooldown(disparo, base + 10 * 60_000, trinta)).toBe(20 * 60_000)
    expect(restanteCooldown(disparo, base + 30 * 60_000, trinta)).toBe(0)
  })
})
