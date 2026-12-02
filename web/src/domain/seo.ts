import { PLANOS, ROTULO_PLANO } from './planos'
import { PRECO_MENSAL } from './precos'

export const NOME_DO_SITE = 'Despert'
export const TITULO_DO_SITE = 'Despert — Controle de prazos processuais pelo DJEN'
export const DESCRICAO_DO_SITE =
  'Todo dia útil o Despert lê o DJEN, encontra as intimações da sua OAB e calcula o vencimento em dias úteis, com feriados e recesso. Teste grátis por 7 dias.'

export const IMAGEM_SOCIAL = {
  caminho: '/og-despert.png',
  largura: 1200,
  altura: 630,
  descricao: 'Selo do Despert: O Diário publica. O Despert conta o prazo.',
} as const

/** Rotas que entram no sitemap. As demais são do app (ver `noindex` em vercel.json) ou jurídicas. */
export const ROTAS_NO_SITEMAP: readonly string[] = ['/']

export interface AmbienteSeo {
  VITE_SITE_URL?: string
  VERCEL_PROJECT_PRODUCTION_URL?: string
}

/**
 * Endereço público do site (origem, sem barra final) ou `null` quando não há como saber.
 * `VITE_SITE_URL` vale para domínio próprio; a variável da Vercel cobre o domínio de produção padrão.
 * Valor preenchido porém inválido derruba o build: melhor que publicar canonical errado.
 */
export function urlDoSite(env: AmbienteSeo): string | null {
  const bruto = env.VITE_SITE_URL?.trim() || env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (!bruto) return null
  const completo = /^https?:\/\//i.test(bruto) ? bruto : `https://${bruto}`
  let url: URL
  try {
    url = new URL(completo)
  } catch {
    throw new Error(`Endereço do site inválido: "${bruto}". Use algo como https://despert.com.br`)
  }
  if (!url.hostname) throw new Error(`Endereço do site inválido: "${bruto}".`)
  return url.origin
}

function escaparXml(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function montarSitemap(site: string): string {
  const urls = ROTAS_NO_SITEMAP.map((rota) => `  <url><loc>${escaparXml(site + rota)}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/**
 * Não há `Disallow` de propósito: as rotas do app respondem `X-Robots-Tag: noindex`, e o robô só vê
 * esse aviso se puder abrir a página. Bloquear no robots.txt deixaria a URL indexável sem conteúdo.
 */
export function montarRobots(site: string | null): string {
  const linhas = ['User-agent: *', 'Allow: /']
  if (site) linhas.push('', `Sitemap: ${site}/sitemap.xml`)
  return linhas.join('\n') + '\n'
}

export function jsonLdDaLanding(site: string): object {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${site}/#organizacao`,
        name: NOME_DO_SITE,
        url: `${site}/`,
        logo: `${site}/icons/icon-512.png`,
      },
      {
        '@type': 'WebSite',
        '@id': `${site}/#site`,
        url: `${site}/`,
        name: NOME_DO_SITE,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${site}/#organizacao` },
      },
      {
        '@type': 'SoftwareApplication',
        name: NOME_DO_SITE,
        url: `${site}/`,
        description: DESCRICAO_DO_SITE,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        inLanguage: 'pt-BR',
        publisher: { '@id': `${site}/#organizacao` },
        offers: PLANOS.map((plano) => ({
          '@type': 'Offer',
          name: `Plano ${ROTULO_PLANO[plano]}`,
          description: 'Mensalidade',
          price: PRECO_MENSAL[plano].toFixed(2),
          priceCurrency: 'BRL',
        })),
      },
    ],
  }
}

function escaparAtributo(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

/** Tags que dependem do endereço absoluto do site. As estáticas ficam em `index.html`. */
export function tagsComEnderecoDoSite(site: string): string {
  const imagem = escaparAtributo(site + IMAGEM_SOCIAL.caminho)
  const pagina = escaparAtributo(`${site}/`)
  // `<` escapado para que nenhum texto vindo de dados feche o <script> por acidente.
  const jsonLd = JSON.stringify(jsonLdDaLanding(site)).replace(/</g, '\\u003c')
  return [
    `<link rel="canonical" href="${pagina}" />`,
    `<meta property="og:url" content="${pagina}" />`,
    `<meta property="og:image" content="${imagem}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="${IMAGEM_SOCIAL.largura}" />`,
    `<meta property="og:image:height" content="${IMAGEM_SOCIAL.altura}" />`,
    `<meta property="og:image:alt" content="${escaparAtributo(IMAGEM_SOCIAL.descricao)}" />`,
    `<meta name="twitter:image" content="${imagem}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ')
}

const RAIZ_VAZIA = '<div id="root"></div>'
const FIM_DO_CABECALHO = '</head>'

/** Coloca o HTML da landing dentro do `index.html` gerado pelo Vite e, se houver site, as tags absolutas. */
export function injetarNaPagina(html: string, { corpo, site }: { corpo: string; site: string | null }): string {
  if (!html.includes(RAIZ_VAZIA)) throw new Error(`index.html sem ${RAIZ_VAZIA}: a pré-renderização não sabe onde inserir.`)
  if (!html.includes(FIM_DO_CABECALHO)) throw new Error(`index.html sem ${FIM_DO_CABECALHO}.`)
  // Funções no replace: o HTML contém "$" (preços em R$) que o replace interpretaria.
  const comTags = site ? html.replace(FIM_DO_CABECALHO, () => `    ${tagsComEnderecoDoSite(site)}\n  ${FIM_DO_CABECALHO}`) : html
  return comTags.replace(RAIZ_VAZIA, () => `<div id="root">${corpo}</div>`)
}
