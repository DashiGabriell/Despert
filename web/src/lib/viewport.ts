import { useSyncExternalStore } from 'react'

/** Mesmo corte do CSS (`md` do Tailwind e `app-mobile.css`): abaixo de 48rem é celular. */
export const CONSULTA_CELULAR = '(width < 48rem)'

function consulta(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia(CONSULTA_CELULAR)
}

function assinar(avisar: () => void): () => void {
  const mq = consulta()
  mq?.addEventListener?.('change', avisar)
  return () => mq?.removeEventListener?.('change', avisar)
}

/**
 * Tela de celular? Só para quando o comportamento muda (não só o visual), como a agenda
 * que, no celular, seleciona o dia em vez de abrir o prazo. Sem `matchMedia` (testes, SSR) é desktop.
 */
export function useEhCelular(): boolean {
  return useSyncExternalStore(
    assinar,
    () => consulta()?.matches === true,
    () => false,
  )
}
