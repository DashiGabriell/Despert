import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { VinculoTelegramRow } from '../lib/database.types'
import { CartaoTelegram } from './CartaoTelegram'

let atuacao: { userId: string; email: string } | null = null
let vinculo: VinculoTelegramRow | null = null
const gerar = vi.fn()
const desconectar = vi.fn()

vi.mock('../lib/auth-context', () => ({
  useAuth: () => ({ sessao: { user: { id: 'ana-1' } }, atuacao }),
}))
vi.mock('../lib/toast-context', () => ({ useToast: () => vi.fn(), mensagemDeErro: (e: Error) => e.message }))
vi.mock('../data/queries', () => ({
  useVinculoTelegram: () => ({ data: vinculo, isPending: false, isError: false }),
  useGerarCodigoTelegram: () => ({ mutate: gerar, isPending: false, error: null }),
  useDesconectarTelegram: () => ({ mutate: desconectar, isPending: false, error: null }),
}))

const BASE: VinculoTelegramRow = {
  user_id: 'ana-1',
  chat_id: null,
  codigo: null,
  codigo_expira_em: null,
  vinculado_em: null,
  criado_em: '2026-10-01T10:00:00Z',
}

describe('CartaoTelegram', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    atuacao = null
    vinculo = null
  })

  it('sem bot configurado não aparece', () => {
    const { container } = render(<CartaoTelegram bot={null} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('desligado: conectar gera o código', async () => {
    render(<CartaoTelegram bot="DespertAdvBot" />)
    expect(screen.getByRole('region', { name: 'Alerta no Telegram' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Conectar Telegram' }))
    expect(gerar).toHaveBeenCalledOnce()
  })

  it('aguardando: link abre o bot com o código', () => {
    vinculo = { ...BASE, codigo: 'abc123', codigo_expira_em: new Date(Date.now() + 600_000).toISOString() }
    render(<CartaoTelegram bot="DespertAdvBot" />)
    expect(screen.getByRole('link', { name: 'Abrir o @DespertAdvBot' })).toHaveAttribute(
      'href',
      'https://t.me/DespertAdvBot?start=abc123',
    )
  })

  it('ligado: mostra a data e permite desconectar', async () => {
    vinculo = { ...BASE, chat_id: 42, vinculado_em: '2026-10-05T12:00:00Z' }
    render(<CartaoTelegram bot="DespertAdvBot" />)
    expect(screen.getByText(/desde 05\/10\/2026/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Desconectar Telegram' }))
    expect(desconectar).toHaveBeenCalledOnce()
  })

  it('dev entrando como advogado não liga o Telegram de ninguém', () => {
    atuacao = { userId: 'bruno-1', email: 'bruno@exemplo.com' }
    render(<CartaoTelegram bot="DespertAdvBot" />)
    expect(screen.queryByRole('button', { name: 'Conectar Telegram' })).not.toBeInTheDocument()
    expect(screen.getByText(/só pode ser ligado pela própria pessoa/)).toBeInTheDocument()
  })
})
