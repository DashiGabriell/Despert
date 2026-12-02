import { describe, expect, it } from 'vitest'
import { temSessaoGuardada } from './sessao'

function armazenamento(chaves: string[]) {
  return { length: chaves.length, key: (i: number) => chaves[i] ?? null }
}

describe('temSessaoGuardada', () => {
  it('reconhece a chave de sessão do Supabase', () => {
    expect(temSessaoGuardada(armazenamento(['outra', 'sb-abcdefg-auth-token']))).toBe(true)
  })

  it('ignora a chave do PKCE e chaves alheias', () => {
    expect(temSessaoGuardada(armazenamento(['sb-abcdefg-auth-token-code-verifier', 'tema', 'sb-auth-token-x']))).toBe(
      false,
    )
  })

  it('vazio é visitante', () => {
    expect(temSessaoGuardada(armazenamento([]))).toBe(false)
  })

  it('armazenamento que lança erro é tratado como visitante', () => {
    const bloqueado = {
      get length(): number {
        throw new Error('SecurityError')
      },
      key: () => null,
    }
    expect(temSessaoGuardada(bloqueado)).toBe(false)
  })
})
