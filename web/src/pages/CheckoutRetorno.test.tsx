import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CheckoutRetorno from './CheckoutRetorno'

const mocks = vi.hoisted(() => ({ registrarPagamentoEnviado: vi.fn() }))
vi.mock('../lib/metaPixel', () => ({ registrarPagamentoEnviado: mocks.registrarPagamentoEnviado }))

function renderizar(entrada: string) {
  return render(
    <MemoryRouter initialEntries={[entrada]}>
      <CheckoutRetorno />
    </MemoryRouter>,
  )
}

describe('retorno do checkout', () => {
  beforeEach(() => mocks.registrarPagamentoEnviado.mockReset())

  it('avisa o pixel uma vez quando o pagamento foi enviado', () => {
    const { rerender } = renderizar('/checkout/retorno?resultado=pago')
    rerender(
      <MemoryRouter initialEntries={['/checkout/retorno?resultado=pago']}>
        <CheckoutRetorno />
      </MemoryRouter>,
    )
    expect(mocks.registrarPagamentoEnviado).toHaveBeenCalledTimes(1)
  })

  it('não avisa o pixel em cancelamento, link expirado ou retorno estranho', () => {
    for (const resultado of ['cancelado', 'expirado', 'confirmado']) {
      renderizar('/checkout/retorno?resultado=' + resultado).unmount()
    }
    expect(mocks.registrarPagamentoEnviado).not.toHaveBeenCalled()
  })

  it('não trata o redirecionamento como pagamento confirmado', () => {
    renderizar('/checkout/retorno?resultado=pago')
    expect(screen.getByRole('heading', { name: 'Pagamento enviado' })).toBeInTheDocument()
    expect(screen.getByText(/quando o Asaas confirmar/)).toBeInTheDocument()
  })

  it('explica cancelamento e link expirado', () => {
    const { unmount } = renderizar('/checkout/retorno?resultado=cancelado')
    expect(screen.getByRole('heading', { name: 'Pagamento cancelado' })).toBeInTheDocument()
    unmount()
    renderizar('/checkout/retorno?resultado=expirado')
    expect(screen.getByRole('heading', { name: 'Link expirado' })).toBeInTheDocument()
  })

  it('ignora um resultado fora dos três', () => {
    renderizar('/checkout/retorno?resultado=confirmado')
    expect(screen.getByRole('heading', { name: 'Retorno não reconhecido' })).toBeInTheDocument()
  })
})
