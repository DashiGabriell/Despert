import type { Session } from '@supabase/supabase-js'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { MemoryRouter, useNavigate, type NavigateFunction } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type EstadoAuth } from '../lib/auth-context'
import PixelMeta from './PixelMeta'

// jsdom roda em localhost, que o pixel ignora de propósito.
vi.mock('../domain/rastreamento', async (original) => ({
  ...(await original<typeof import('../domain/rastreamento')>()),
  ambienteRastreado: () => true,
}))

let navegar: NavigateFunction

function Navegador() {
  const irPara = useNavigate()
  useEffect(() => {
    navegar = irPara
  }, [irPara])
  return null
}

function montar(rota: string, sessao: Session | null) {
  const estado: EstadoAuth = {
    sessao,
    sair: async () => {},
    papel: 'advogado',
    atuacao: null,
    iniciarAtuacao: () => {},
    encerrarAtuacao: () => {},
  }
  render(
    <AuthContext.Provider value={estado}>
      <MemoryRouter initialEntries={[rota]}>
        <Navegador />
        <PixelMeta />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

const visitas = () => (window.fbq?.queue ?? []).filter((c) => c[1] === 'PageView')

describe('PageView do pixel', () => {
  beforeEach(() => {
    delete window.fbq
    delete window._fbq
    localStorage.clear()
    localStorage.setItem('despert:cookies', 'aceito')
  })

  it('dispara em cada rota pública e não dentro do app', () => {
    montar('/', null)
    expect(visitas()).toHaveLength(1)
    act(() => void navegar('/login'))
    expect(visitas()).toHaveLength(2)
    act(() => void navegar('/prazos'))
    expect(visitas()).toHaveLength(2)
    expect(window.fbq?.disablePushState).toBe(true)
    expect(window.fbq?.queue[0]).toEqual(['set', 'autoConfig', false, '555649176652808'])
  })

  it('não carrega o pixel no convite nem para quem já tem sessão', () => {
    montar('/convite/segredo', null)
    montar('/', {} as Session)
    expect(window.fbq).toBeUndefined()
  })

  it('sem escolha, mostra o aviso e não carrega nada; aceitar registra a visita', async () => {
    localStorage.clear()
    montar('/', null)
    expect(window.fbq).toBeUndefined()
    await userEvent.click(screen.getByRole('button', { name: 'Aceitar' }))
    expect(visitas()).toHaveLength(1)
    expect(screen.queryByRole('region', { name: 'Aviso de cookies' })).not.toBeInTheDocument()
  })

  it('recusar some com o aviso e não carrega o pixel', async () => {
    localStorage.clear()
    montar('/', null)
    await userEvent.click(screen.getByRole('button', { name: 'Recusar' }))
    act(() => void navegar('/login'))
    expect(window.fbq).toBeUndefined()
    expect(screen.queryByRole('region', { name: 'Aviso de cookies' })).not.toBeInTheDocument()
  })
})
