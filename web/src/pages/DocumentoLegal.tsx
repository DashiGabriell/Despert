import { Link, Navigate, useLocation } from 'react-router-dom'
import EscolhaCookies from '../components/EscolhaCookies'
import LinksLegais from '../components/LinksLegais'
import { documentoLegal, formatarDataDocumento } from '../domain/legal'
import { useConsentimento } from '../lib/consentimento'

const SITUACAO = { aceito: 'aceitos', recusado: 'recusados', nenhuma: 'sem escolha, desativados' }

export default function DocumentoLegal() {
  const caminho = useLocation().pathname.replace(/^\//, '')
  const doc = documentoLegal(caminho)
  const consentimento = useConsentimento()
  if (!doc) return <Navigate to="/" replace />

  return (
    <div className="min-h-dvh bg-secondary/40">
      <header className="border-b border-line bg-surface pt-[var(--safe-top)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Despert, início">
            <img src="/logo-despert-256.png" alt="" className="size-9 object-contain" />
            <span className="font-display text-xl font-bold text-navy">Despert</span>
          </Link>
          <nav aria-label="Documentos legais" className="ml-auto text-sm">
            <LinksLegais />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <h1 className="font-display text-4xl font-bold text-navy sm:text-5xl">{doc.titulo}</h1>
        <p className="mt-2 text-sm text-muted">Atualizado em {formatarDataDocumento(doc.atualizadoEm)}.</p>

        <div className="mt-10 space-y-8">
          {doc.secoes.map((secao) => (
            <section key={secao.titulo} aria-labelledby={secao.titulo}>
              <h2 id={secao.titulo} className="text-xl font-bold text-navy">
                {secao.titulo}
              </h2>
              {secao.paragrafos.map((p) => (
                <p key={p.slice(0, 48)} className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-ink/90">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {doc.id === 'privacidade' && (
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <p className="text-sm text-ink">
              Cookies de anúncios neste navegador: <strong>{SITUACAO[consentimento ?? 'nenhuma']}</strong>.
            </p>
            <EscolhaCookies />
          </div>
        )}

        <p className="mt-12 text-sm text-muted">
          <Link to="/" className="font-semibold text-primary hover:underline">
            Voltar ao início
          </Link>
        </p>
      </main>
    </div>
  )
}
