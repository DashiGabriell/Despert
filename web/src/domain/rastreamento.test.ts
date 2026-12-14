import { describe, expect, it } from 'vitest'
import { ambienteRastreado, atribuicaoDaUrl, contaNova, rotaRastreada } from './rastreamento'

describe('rastreamento', () => {
  it('rastreia só as páginas públicas, sem o app e sem o convite', () => {
    for (const rota of ['/', '/login', '/termos', '/privacidade', '/login/']) {
      expect(rotaRastreada(rota)).toBe(true)
    }
    for (const rota of ['/prazos', '/checkout', '/convite/abc123', '/dashitecnology']) {
      expect(rotaRastreada(rota)).toBe(false)
    }
  })

  it('não roda em desenvolvimento nem em localhost', () => {
    expect(ambienteRastreado(true, 'despert.example')).toBe(true)
    expect(ambienteRastreado(false, 'despert.example')).toBe(false)
    expect(ambienteRastreado(true, 'localhost')).toBe(false)
  })

  it('cadastro repetido não conta como conta nova', () => {
    expect(contaNova({ identities: [{}] })).toBe(true)
    expect(contaNova({ identities: [] })).toBe(false)
    expect(contaNova(null)).toBe(false)
  })

  it('guarda as UTMs e o fbclid da URL', () => {
    const url = 'https://despert.example/?utm_source=meta&utm_content=criativo1_dor&fbclid=xyz&outro=1'
    expect(atribuicaoDaUrl(url, new Date('2026-12-14T12:00:00Z'))).toEqual({
      utm_source: 'meta',
      utm_content: 'criativo1_dor',
      fbclid: 'xyz',
      landing_page: url,
      captured_at: '2026-12-14T12:00:00.000Z',
    })
  })

  it('visita sem parâmetro de campanha não gera atribuição', () => {
    expect(atribuicaoDaUrl('https://despert.example/?criar=1', new Date())).toBeNull()
  })
})
