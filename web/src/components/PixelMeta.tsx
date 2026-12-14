import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { rotaRastreada } from '../domain/rastreamento'
import { useAuth } from '../lib/auth-context'
import { useConsentimento } from '../lib/consentimento'
import { registrarVisita } from '../lib/metaPixel'
import EscolhaCookies from './EscolhaCookies'

/**
 * Para o visitante sem sessão nas páginas públicas: pede o consentimento de cookies e,
 * depois do aceite, registra o PageView a cada troca de rota.
 */
export default function PixelMeta() {
  const { sessao } = useAuth()
  const { pathname } = useLocation()
  const consentimento = useConsentimento()
  const ultima = useRef<string | null>(null)
  const visitante = sessao === null && rotaRastreada(pathname)

  useEffect(() => {
    if (sessao === undefined) return
    if (!visitante || consentimento !== 'aceito') {
      ultima.current = null
      return
    }
    if (ultima.current === pathname) return
    ultima.current = pathname
    registrarVisita()
  }, [sessao, visitante, consentimento, pathname])

  if (!visitante || consentimento !== null) return null

  // `sticky` ocupa espaço no fim da página: rolando até o fim, nada fica escondido atrás.
  return (
    <section
      aria-label="Aviso de cookies"
      className="sticky bottom-0 z-40 border-t border-line bg-surface px-5 pt-3 pb-[calc(0.75rem+var(--safe-bottom))] shadow-2xl"
    >
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-72 text-sm text-ink">
          Usamos cookies da Meta para medir nossos anúncios. Eles só são ativados se você aceitar.{' '}
          <Link to="/privacidade" className="font-semibold text-primary underline underline-offset-2">
            Política de privacidade
          </Link>
        </p>
        <EscolhaCookies />
      </div>
    </section>
  )
}
