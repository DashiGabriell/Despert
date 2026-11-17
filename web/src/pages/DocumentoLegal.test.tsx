import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import DocumentoLegal from './DocumentoLegal'

function renderizar(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <Routes>
        <Route path="/termos" element={<DocumentoLegal />} />
        <Route path="/privacidade" element={<DocumentoLegal />} />
        <Route path="/contrato" element={<DocumentoLegal />} />
        <Route path="/" element={<h1>Início</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('DocumentoLegal', () => {
  it('mostra os Termos de uso', () => {
    renderizar('/termos')
    expect(screen.getByRole('heading', { level: 1, name: 'Termos de uso' })).toBeInTheDocument()
    expect(screen.getByText(/não substitui a análise do advogado/i)).toBeInTheDocument()
    expect(screen.getByText(/Atualizado em 16 de novembro de 2026/)).toBeInTheDocument()
  })

  it('mostra a Política de privacidade', () => {
    renderizar('/privacidade')
    expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidade' })).toBeInTheDocument()
    expect(screen.getByText(/bases legais \(LGPD\)/i)).toBeInTheDocument()
  })

  it('rota desconhecida volta ao início', () => {
    renderizar('/contrato')
    expect(screen.getByRole('heading', { name: 'Início' })).toBeInTheDocument()
  })
})
