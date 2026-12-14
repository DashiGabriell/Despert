import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Login from './Login'

const mocks = vi.hoisted(() => ({ signUp: vi.fn(), registrarCadastro: vi.fn() }))

vi.mock('../lib/supabase', () => ({
  ausenciaConfiguracao: null,
  supabase: { auth: { signUp: mocks.signUp } },
}))
vi.mock('../lib/metaPixel', () => ({ registrarCadastro: mocks.registrarCadastro }))

async function cadastrar() {
  render(
    <MemoryRouter initialEntries={['/login?criar=1']}>
      <Login />
    </MemoryRouter>,
  )
  await userEvent.type(screen.getByLabelText('E-mail'), 'nova@exemplo.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'senhaforte1')
  await userEvent.click(screen.getByRole('checkbox', { name: /Li e aceito/ }))
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
}

describe('cadastro e anúncios', () => {
  beforeEach(() => {
    localStorage.clear()
    mocks.signUp.mockReset()
    mocks.registrarCadastro.mockReset()
  })

  it('conta nova dispara o cadastro uma vez e grava a origem', async () => {
    localStorage.setItem('despert_attribution', JSON.stringify({ utm_content: 'criativo1_dor' }))
    mocks.signUp.mockResolvedValue({ data: { session: null, user: { identities: [{}] } }, error: null })
    await cadastrar()
    await screen.findByText(/Enviamos um link/)
    expect(mocks.registrarCadastro).toHaveBeenCalledTimes(1)
    expect(mocks.signUp.mock.calls[0][0].options.data).toEqual({ atribuicao: { utm_content: 'criativo1_dor' } })
  })

  it('e-mail já cadastrado não dispara', async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null, user: { identities: [] } }, error: null })
    await cadastrar()
    await screen.findByText(/Enviamos um link/)
    expect(mocks.registrarCadastro).not.toHaveBeenCalled()
  })

  it('erro no cadastro não dispara', async () => {
    mocks.signUp.mockResolvedValue({ data: { session: null, user: null }, error: { code: 'weak_password' } })
    await cadastrar()
    await screen.findByRole('alert')
    expect(mocks.registrarCadastro).not.toHaveBeenCalled()
  })
})
