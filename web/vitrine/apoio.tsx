import { useEffect, type ReactNode } from 'react'
import { useLayout } from '../src/lib/layout-context'
import type { Prazo } from '../src/lib/database.types'
import { TABELAS } from './dados'

/** Abre o detalhe do prazo pedido na URL, como se a pessoa tivesse clicado na linha. */
export function Tela({ abrir, children }: { abrir: string | null; children: ReactNode }) {
  const { abrirPrazo } = useLayout()
  useEffect(() => {
    if (!abrir) return
    const prazo = (TABELAS.prazos as Prazo[]).find((p) => p.id === abrir)
    if (prazo) abrirPrazo(prazo)
  }, [abrir, abrirPrazo])
  return children
}

export function SeloExemplo({ visivel }: { visivel: boolean }) {
  if (!visivel) return null
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        ...(window.innerWidth < 800
          ? { top: 'calc(6px + env(safe-area-inset-top))', left: '50%', transform: 'translateX(-50%)' }
          : { right: 14, bottom: 14 }), zIndex: 2147483647, pointerEvents: 'none',
        font: '600 11px/1 "Source Serif 4", Georgia, serif', letterSpacing: '.08em', textTransform: 'uppercase',
        color: '#735A0C', background: '#FBF0DC', border: '1px solid #E6DFD3', borderRadius: 999, padding: '6px 10px',
      }}
    >
      Dados de exemplo
    </div>
  )
}
