// Roda depois do `vite build`: pré-renderiza a landing em dist/index.html e grava robots.txt e sitemap.xml.
// Falha o build em qualquer erro, para nunca publicar uma landing sem conteúdo nem canonical errado.
import { existsSync } from 'node:fs'
import { readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, loadEnv } from 'vite'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(raiz, 'dist')
const temporario = path.join(raiz, 'node_modules', '.cache', 'prerender')

if (!existsSync(path.join(dist, 'index.html'))) {
  throw new Error('dist/index.html não existe: rode `vite build` antes da pré-renderização.')
}

await build({
  root: raiz,
  logLevel: 'warn',
  build: { ssr: 'src/prerender.tsx', outDir: temporario, emptyOutDir: true, copyPublicDir: false },
})

const arquivoGerado = ['prerender.js', 'prerender.mjs'].map((n) => path.join(temporario, n)).find((n) => existsSync(n))
if (!arquivoGerado) throw new Error('A build de SSR não gerou prerender.js.')
const { gerarArquivosDeSeo } = await import(pathToFileURL(arquivoGerado).href)

// Variáveis do próprio build; arquivos .env locais valem só fora da Vercel.
const env = loadEnv('production', raiz, ['VITE_SITE_URL', 'VERCEL_PROJECT_PRODUCTION_URL'])
const htmlBase = await readFile(path.join(dist, 'index.html'), 'utf8')
const arquivos = gerarArquivosDeSeo(htmlBase, env)

if (!arquivos['sitemap.xml']) {
  await rm(path.join(dist, 'sitemap.xml'), { force: true })
  console.warn(
    '[prerender] Endereço do site desconhecido (defina VITE_SITE_URL): sem canonical, og:url, og:image e sitemap.xml.',
  )
}
for (const [nome, conteudo] of Object.entries(arquivos)) {
  await writeFile(path.join(dist, nome), conteudo, 'utf8')
}
await rm(temporario, { recursive: true, force: true })
console.log(`[prerender] ${Object.keys(arquivos).join(', ')} gravados em dist/`)
