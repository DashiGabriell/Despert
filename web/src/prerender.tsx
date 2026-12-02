import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { injetarNaPagina, montarRobots, montarSitemap, urlDoSite, type AmbienteSeo } from './domain/seo'
import Landing from './pages/Landing'

/**
 * Entrada de build (não vai para o navegador): `scripts/prerender.mjs` a compila em modo SSR e a chama
 * depois do `vite build`. O HTML da landing passa a existir na resposta, sem depender de JavaScript,
 * que é o que buscadores e pré-visualizações de links leem. O app continua montando com `createRoot`
 * e substitui esse HTML, então não há hidratação que possa divergir.
 */
export function renderizarLanding(): string {
  return renderToString(
    <StaticRouter location="/">
      <Landing />
    </StaticRouter>,
  )
}

/** Arquivos que o build grava em `dist/`, por nome. `sitemap.xml` só existe quando o site é conhecido. */
export function gerarArquivosDeSeo(htmlBase: string, env: AmbienteSeo): Record<string, string> {
  const site = urlDoSite(env)
  const arquivos: Record<string, string> = {
    'index.html': injetarNaPagina(htmlBase, { corpo: renderizarLanding(), site }),
    'robots.txt': montarRobots(site),
  }
  if (site) arquivos['sitemap.xml'] = montarSitemap(site)
  return arquivos
}
