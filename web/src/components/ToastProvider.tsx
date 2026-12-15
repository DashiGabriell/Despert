import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type AcaoToast, type TipoToast } from '../lib/toast-context'

interface Toast {
  id: number
  mensagem: string
  tipo: TipoToast
  acao?: AcaoToast
}

const ICONES: Record<TipoToast, { simbolo: string; cor: string }> = {
  info: { simbolo: 'i', cor: 'bg-white/15 text-white' },
  ok: { simbolo: '✓', cor: 'bg-ok text-white' },
  erro: { simbolo: '!', cor: 'bg-danger text-white' },
}

/** Com ação ("Desfazer") o aviso fica mais tempo: dá tempo de perceber o toque acidental. */
function duracao(tipo: TipoToast, acao?: AcaoToast): number {
  if (acao) return 8000
  return tipo === 'erro' ? 7000 : 4500
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const proximoId = useRef(1)

  const remover = useCallback((id: number) => {
    setToasts((atuais) => atuais.filter((t) => t.id !== id))
  }, [])

  const avisar = useCallback(
    (mensagem: string, tipo: TipoToast = 'info', acao?: AcaoToast) => {
      const id = proximoId.current++
      setToasts((atuais) => [...atuais, { id, mensagem, tipo, acao }])
      setTimeout(() => remover(id), duracao(tipo, acao))
    },
    [remover],
  )

  return (
    <ToastContext.Provider value={avisar}>
      {children}
      <div
        className="fixed inset-x-3 top-[calc(var(--safe-top)+0.75rem)] z-[100] flex flex-col gap-2 md:inset-x-auto md:top-auto md:right-5 md:bottom-5 md:max-w-sm"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div key={t.id} className="ds-toast items-center">
            <span
              aria-hidden
              className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${ICONES[t.tipo].cor}`}
            >
              {ICONES[t.tipo].simbolo}
            </span>
            <span className="min-w-0 flex-1">{t.mensagem}</span>
            {t.acao && (
              <button
                type="button"
                className="-my-2 -mr-2 min-h-11 shrink-0 rounded-lg px-3 font-semibold text-gold underline-offset-2 hover:underline"
                onClick={() => {
                  remover(t.id)
                  t.acao?.onClick()
                }}
              >
                {t.acao.rotulo}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
