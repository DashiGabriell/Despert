// @vitest-environment node
// Ambiente `node` de propósito: sem `window` nem `document`, como na pré-renderização do build.
import { describe, expect, it } from 'vitest'
import indexHtml from '../index.html?raw'
import { formatarPreco, PRECO_MENSAL } from './domain/precos'
import { gerarArquivosDeSeo, renderizarLanding } from './prerender'

describe('pré-renderização da landing', () => {
  it('renderiza sem navegador e com o conteúdo que o buscador precisa ler', () => {
    expect(typeof window).toBe('undefined')
    const corpo = renderizarLanding()
    expect(corpo).toContain('class="lp')
    expect(corpo).toContain('<h1')
    expect(corpo).toContain('DJEN')
    expect(corpo).toContain(formatarPreco(PRECO_MENSAL.solo))
    expect(corpo).toContain('href="/login')
  })

  it('gera index.html com landing, canonical e JSON-LD, robots e sitemap quando o site é conhecido', () => {
    const arquivos = gerarArquivosDeSeo(indexHtml, { VITE_SITE_URL: 'https://despert.com.br' })
    expect(Object.keys(arquivos).sort()).toEqual(['index.html', 'robots.txt', 'sitemap.xml'])
    expect(arquivos['index.html']).toContain('<h1')
    expect(arquivos['index.html']).toContain('<link rel="canonical" href="https://despert.com.br/" />')
    expect(arquivos['index.html']).toContain('application/ld+json')
    expect(arquivos['index.html']).toContain('src="/src/main.tsx"')
    expect(arquivos['robots.txt']).toContain('Sitemap: https://despert.com.br/sitemap.xml')
    expect(arquivos['sitemap.xml']).toContain('<loc>https://despert.com.br/</loc>')
  })

  it('sem site conhecido não inventa endereço: sem canonical nem sitemap', () => {
    const arquivos = gerarArquivosDeSeo(indexHtml, {})
    expect(Object.keys(arquivos).sort()).toEqual(['index.html', 'robots.txt'])
    expect(arquivos['index.html']).toContain('<h1')
    expect(arquivos['index.html']).not.toContain('canonical')
    expect(arquivos['robots.txt']).not.toContain('Sitemap')
  })
})
