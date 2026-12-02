import { describe, expect, it } from 'vitest'
import vercel from '../vercel.json'
import app from './App.tsx?raw'

/** Rotas que podem aparecer no Google: a landing e os documentos jurídicos. */
const INDEXAVEIS = ['/', '/termos', '/privacidade']

const rotasDoApp = [...app.matchAll(/path="(\/[^"]*)"/g)].map((m) => m[1])
const comNoindex = new Set(
  vercel.headers
    .filter((h) => h.headers.some((x) => x.key === 'X-Robots-Tag' && x.value.includes('noindex')))
    .map((h) => h.source),
)

describe('noindex nas rotas do app', () => {
  it('encontrou as rotas do App', () => {
    expect(rotasDoApp.length).toBeGreaterThan(10)
  })

  it('toda rota que não é pública responde X-Robots-Tag: noindex', () => {
    const faltando = rotasDoApp.filter((r) => !INDEXAVEIS.includes(r) && !comNoindex.has(r))
    expect(faltando).toEqual([])
  })

  it('as sub-rotas da área dev também', () => {
    expect(comNoindex.has('/dashitecnology/:path*')).toBe(true)
  })

  it('as páginas públicas não são bloqueadas', () => {
    for (const rota of INDEXAVEIS) expect(comNoindex.has(rota)).toBe(false)
  })
})
