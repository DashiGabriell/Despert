import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Vitrine: renderiza as telas reais do app com dados de exemplo, sem Supabase.
 * Uso: `npm run vitrine` (servidor) ou `npm run vitrine:build` (estático em dist-vitrine/).
 * As capturas ficam em media/_capturas-app/telas/ (ver media/_capturas-app/README.md).
 */
const falso = fileURLToPath(new URL('./vitrine/supabase-falso.ts', import.meta.url))

function trocarSupabase(): Plugin {
  return {
    name: 'vitrine-supabase-falso',
    enforce: 'pre',
    async resolveId(fonte, importador, opcoes) {
      if (!importador || !/[\\/]src[\\/]/.test(importador)) return null
      if (!/(^|\/)lib\/supabase(\.ts)?$/.test(fonte)) return null
      const real = await this.resolve(fonte, importador, { ...opcoes, skipSelf: true })
      return real && /[\\/]src[\\/]lib[\\/]supabase\.ts$/.test(real.id) ? falso : null
    },
  }
}

export default defineConfig({
  root: fileURLToPath(new URL('./vitrine', import.meta.url)),
  publicDir: fileURLToPath(new URL('./public', import.meta.url)),
  plugins: [trocarSupabase(), react(), tailwindcss()],
  build: { outDir: fileURLToPath(new URL('./dist-vitrine', import.meta.url)), emptyOutDir: true },
  server: { port: 5199 },
  preview: { port: 5199 },
})
