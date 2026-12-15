import { describe, expect, it } from 'vitest'
import { linkDeVinculo, nomeDoBot, situacaoTelegram, type VinculoTelegram } from './telegram'

describe('nomeDoBot', () => {
  it('aceita o nome com ou sem @ e o endereço t.me', () => {
    expect(nomeDoBot('DespertAdvBot')).toBe('DespertAdvBot')
    expect(nomeDoBot(' @despert_alertas_bot ')).toBe('despert_alertas_bot')
    expect(nomeDoBot('https://t.me/DespertAdvBot')).toBe('DespertAdvBot')
    expect(nomeDoBot('https://telegram.me/DespertAdvBot/')).toBe('DespertAdvBot')
  })

  it('recusa vazio, nome que não termina em bot e tamanho fora de 5 a 32', () => {
    expect(nomeDoBot(undefined)).toBeNull()
    expect(nomeDoBot('')).toBeNull()
    expect(nomeDoBot('Despert')).toBeNull()
    expect(nomeDoBot('abot')).toBeNull()
    expect(nomeDoBot(`D${'a'.repeat(29)}bot`)).toBeNull()
    expect(nomeDoBot('1despertbot')).toBeNull()
    expect(nomeDoBot('despert-bot')).toBeNull()
  })
})

describe('linkDeVinculo', () => {
  it('abre o bot com o código no start', () => {
    expect(linkDeVinculo('DespertAdvBot', 'abc123')).toBe('https://t.me/DespertAdvBot?start=abc123')
  })
})

describe('situacaoTelegram', () => {
  const agora = new Date('2026-10-14T12:00:00Z')
  const base: VinculoTelegram = { chat_id: null, codigo: null, codigo_expira_em: null, vinculado_em: null }

  it('sem linha está desligado', () => {
    expect(situacaoTelegram(null, agora)).toBe('desligado')
    expect(situacaoTelegram(undefined, agora)).toBe('desligado')
  })

  it('com chat está ligado, mesmo com um código novo pendente', () => {
    expect(
      situacaoTelegram(
        { ...base, chat_id: 123, vinculado_em: '2026-10-01T10:00:00Z', codigo: 'x', codigo_expira_em: '2026-10-14T12:10:00Z' },
        agora,
      ),
    ).toBe('ligado')
  })

  it('código válido sem chat está aguardando; vencido volta a desligado', () => {
    expect(situacaoTelegram({ ...base, codigo: 'x', codigo_expira_em: '2026-10-14T12:10:00Z' }, agora)).toBe('aguardando')
    expect(situacaoTelegram({ ...base, codigo: 'x', codigo_expira_em: '2026-10-14T11:59:00Z' }, agora)).toBe('desligado')
  })
})
