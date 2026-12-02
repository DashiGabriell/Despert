# Despert — web

Aplicação da interface: Vite + React + TypeScript (strict) + Tailwind CSS + Vitest.

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # typecheck + build + pré-renderização da landing (dist/index.html, robots.txt, sitemap.xml)
npm run test       # testes (uma execução)
npm run lint       # ESLint
npm run typecheck  # tsc -b
```

Copie `.env.example` para `.env` e preencha com a URL e a chave pública do Supabase.

Estrutura:

- `src/domain/` — regras puras de prazo (dias úteis e corridos, feriado por tribunal, leitura do prazo no texto, urgência, filtros, busca, edição, validação), testadas sem DOM
- `src/data/` — consultas e mutações do Supabase (TanStack Query) e assinatura de tempo real
- `src/lib/` — cliente Supabase, tipos do schema e contextos (sessão, avisos, layout)
- `src/pages/` — as telas (login, prazos, agenda, monitoramento, histórico, configurações)
- `src/components/` — peças compartilhadas

SEO: a landing (`/`) é renderizada no build por `scripts/prerender.mjs` (entrada `src/prerender.tsx`) e entra no `dist/index.html`, junto de canonical, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml` (regras em `src/domain/seo.ts`). O app continua montando com `createRoot` e substitui esse HTML. As rotas do app respondem `X-Robots-Tag: noindex` (`vercel.json`); um teste garante que toda rota nova do `App.tsx` ganhe esse cabeçalho. Ao criar página pública nova, inclua-a em `ROTAS_NO_SITEMAP`.

Deploy: Vercel com **Root Directory** `web` e as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (ver README da raiz).
