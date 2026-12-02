import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import {
  DESCRICAO_DO_SITE,
  IMAGEM_SOCIAL,
  TITULO_DO_SITE,
  injetarNaPagina,
  jsonLdDaLanding,
  montarRobots,
  montarSitemap,
  tagsComEnderecoDoSite,
  urlDoSite,
} from './seo'

describe('urlDoSite', () => {
  it('é nulo quando nada foi configurado', () => {
    expect(urlDoSite({})).toBeNull()
    expect(urlDoSite({ VITE_SITE_URL: '  ', VERCEL_PROJECT_PRODUCTION_URL: '' })).toBeNull()
  })

  it('usa VITE_SITE_URL antes da variável da Vercel', () => {
    expect(
      urlDoSite({ VITE_SITE_URL: 'https://despert.com.br', VERCEL_PROJECT_PRODUCTION_URL: 'despert.vercel.app' }),
    ).toBe('https://despert.com.br')
  })

  it('completa o protocolo da variável da Vercel, que vem sem ele', () => {
    expect(urlDoSite({ VERCEL_PROJECT_PRODUCTION_URL: 'despert.vercel.app' })).toBe('https://despert.vercel.app')
  })

  it('devolve só a origem, sem barra final nem caminho', () => {
    expect(urlDoSite({ VITE_SITE_URL: 'https://despert.com.br/' })).toBe('https://despert.com.br')
    expect(urlDoSite({ VITE_SITE_URL: 'https://despert.com.br/app?x=1' })).toBe('https://despert.com.br')
  })

  it('mantém http e porta (ambiente local)', () => {
    expect(urlDoSite({ VITE_SITE_URL: 'http://localhost:4173' })).toBe('http://localhost:4173')
  })

  it('recusa valor preenchido porém inválido, para derrubar o build', () => {
    expect(() => urlDoSite({ VITE_SITE_URL: 'https://' })).toThrow(/inválido/)
    expect(() => urlDoSite({ VITE_SITE_URL: 'https://exemplo com espaço' })).toThrow(/inválido/)
  })
})

describe('sitemap e robots', () => {
  it('lista só a página inicial, com endereço absoluto', () => {
    const xml = montarSitemap('https://despert.com.br')
    expect(xml).toContain('<loc>https://despert.com.br/</loc>')
    expect(xml.match(/<loc>/g)).toHaveLength(1)
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')
  })

  it('robots libera tudo (o noindex do app vai por cabeçalho) e aponta o sitemap', () => {
    const robots = montarRobots('https://despert.com.br')
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /')
    expect(robots).not.toContain('Disallow')
    expect(robots).toContain('Sitemap: https://despert.com.br/sitemap.xml')
  })

  it('robots sem site conhecido não cita sitemap', () => {
    expect(montarRobots(null)).not.toContain('Sitemap')
  })
})

describe('dados estruturados', () => {
  const grafo = (jsonLdDaLanding('https://despert.com.br') as { '@graph': Record<string, unknown>[] })['@graph']

  it('descreve a organização, o site e o aplicativo', () => {
    expect(grafo.map((n) => n['@type'])).toEqual(['Organization', 'WebSite', 'SoftwareApplication'])
  })

  it('ofertas espelham os preços mensais do produto', () => {
    const app = grafo.find((n) => n['@type'] === 'SoftwareApplication') as { offers: Record<string, string>[] }
    expect(app.offers.map((o) => [o.name, o.price, o.priceCurrency])).toEqual([
      ['Plano Solo', '79.90', 'BRL'],
      ['Plano Escritório', '397.90', 'BRL'],
      ['Plano Corporativo', '849.90', 'BRL'],
    ])
  })

  it('não inventa avaliações nem notas', () => {
    expect(JSON.stringify(grafo)).not.toMatch(/aggregateRating|review/i)
  })
})

describe('tags com o endereço do site', () => {
  const tags = tagsComEnderecoDoSite('https://despert.com.br')

  it('traz canonical, og:url e a imagem absoluta com dimensões', () => {
    expect(tags).toContain('<link rel="canonical" href="https://despert.com.br/" />')
    expect(tags).toContain('<meta property="og:url" content="https://despert.com.br/" />')
    expect(tags).toContain(`content="https://despert.com.br${IMAGEM_SOCIAL.caminho}"`)
    expect(tags).toContain(`og:image:width" content="${IMAGEM_SOCIAL.largura}"`)
    expect(tags).toContain(`og:image:height" content="${IMAGEM_SOCIAL.altura}"`)
  })

  it('o JSON-LD é válido e não fecha o script por acidente', () => {
    const json = /<script type="application\/ld\+json">(.*)<\/script>/s.exec(tags)?.[1]
    expect(json).toBeDefined()
    expect(() => JSON.parse(json as string)).not.toThrow()
    expect(json).not.toContain('</')
  })
})

describe('injetarNaPagina', () => {
  const base = '<html><head><title>t</title></head><body><div id="root"></div><script></script></body></html>'

  it('põe o corpo na raiz e as tags antes de </head>', () => {
    const html = injetarNaPagina(base, { corpo: '<p>oi</p>', site: 'https://despert.com.br' })
    expect(html).toContain('<div id="root"><p>oi</p></div>')
    expect(html.indexOf('rel="canonical"')).toBeLessThan(html.indexOf('</head>'))
  })

  it('sem site, só preenche o corpo', () => {
    const html = injetarNaPagina(base, { corpo: '<p>oi</p>', site: null })
    expect(html).toContain('<div id="root"><p>oi</p></div>')
    expect(html).not.toContain('canonical')
  })

  it('preserva "$" do corpo (preços em R$) sem interpretá-lo como padrão do replace', () => {
    const html = injetarNaPagina(base, { corpo: 'R$ 79,90 e $& e $1', site: null })
    expect(html).toContain('<div id="root">R$ 79,90 e $& e $1</div>')
  })

  it('falha alto quando o HTML base mudou e as âncoras sumiram', () => {
    expect(() => injetarNaPagina('<html><head></head><body></body></html>', { corpo: 'x', site: null })).toThrow(/root/)
    expect(() => injetarNaPagina('<div id="root"></div>', { corpo: 'x', site: null })).toThrow(/head/)
  })
})

describe('index.html', () => {
  const atributo = (cabecalho: string) => new RegExp(`${cabecalho}[^>]*?content="([^"]*)"`, 's').exec(indexHtml)?.[1]

  it('usa o título e a descrição do site em todas as tags', () => {
    expect(/<title>(.*?)<\/title>/.exec(indexHtml)?.[1]).toBe(TITULO_DO_SITE)
    expect(atributo('name="description"')).toBe(DESCRICAO_DO_SITE)
    expect(atributo('property="og:title"')).toBe(TITULO_DO_SITE)
    expect(atributo('property="og:description"')).toBe(DESCRICAO_DO_SITE)
    expect(atributo('name="twitter:title"')).toBe(TITULO_DO_SITE)
    expect(atributo('name="twitter:description"')).toBe(DESCRICAO_DO_SITE)
  })

  it('mantém título e descrição dentro do que o Google costuma exibir', () => {
    expect(TITULO_DO_SITE.length).toBeLessThanOrEqual(60)
    expect(DESCRICAO_DO_SITE.length).toBeLessThanOrEqual(165)
  })

  it('tem o cartão grande do Twitter/X e a raiz vazia que a pré-renderização preenche', () => {
    expect(indexHtml).toContain('name="twitter:card" content="summary_large_image"')
    expect(indexHtml).toContain('<div id="root"></div>')
  })

  it('o script que esconde a landing de quem tem sessão usa o mesmo padrão de chave do app', async () => {
    const { PADRAO_CHAVE_DE_SESSAO } = await import('./sessao')
    expect(indexHtml).toContain(PADRAO_CHAVE_DE_SESSAO.toString().slice(1, -1))
  })
})
