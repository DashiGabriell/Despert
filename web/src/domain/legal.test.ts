import { describe, expect, it } from 'vitest'
import {
  AVISO_RESPONSABILIDADE,
  DOCUMENTOS,
  documentoLegal,
  formatarDataDocumento,
} from './legal'

describe('textos legais', () => {
  it('o aviso deixa claro que a conferência é do advogado', () => {
    expect(AVISO_RESPONSABILIDADE).toMatch(/conferência/i)
    expect(AVISO_RESPONSABILIDADE).toMatch(/advogado/i)
  })

  it('termos e privacidade existem com seções mínimas', () => {
    for (const id of ['termos', 'privacidade'] as const) {
      const doc = DOCUMENTOS[id]
      expect(doc.titulo.length).toBeGreaterThan(0)
      expect(doc.secoes.length).toBeGreaterThanOrEqual(5)
      expect(doc.secoes.every((s) => s.paragrafos.length > 0)).toBe(true)
    }
    expect(DOCUMENTOS.termos.secoes.some((s) => /responsabilidade/i.test(s.titulo))).toBe(true)
    expect(DOCUMENTOS.privacidade.secoes.some((s) => /LGPD/i.test(s.titulo))).toBe(true)
  })

  it('documentoLegal só aceita ids conhecidos', () => {
    expect(documentoLegal('termos')?.id).toBe('termos')
    expect(documentoLegal('privacidade')?.id).toBe('privacidade')
    expect(documentoLegal('outro')).toBeNull()
  })

  it('formata a data do documento em pt-BR', () => {
    expect(formatarDataDocumento('2026-11-16')).toBe('16 de novembro de 2026')
  })
})
