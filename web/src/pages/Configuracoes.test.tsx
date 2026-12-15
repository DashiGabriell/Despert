import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { pode } from '../domain/permissoes'
import { CARENCIA_PADRAO } from '../domain/planos'
import type {
  Configuracao,
  ConfiguracaoOrganizacao,
  MembroDaEquipe,
  Organizacao,
  PapelMembro,
} from '../lib/database.types'
import Configuracoes from './Configuracoes'

let papel: PapelMembro = 'administrador'
let membros: MembroDaEquipe[] = []
const salvarPessoal = vi.fn()
const salvarOrganizacao = vi.fn()

const CONFIG: Configuracao = {
  user_id: 'ana-1',
  email_destino: 'ana@exemplo.com',
  dias_alerta: 5,
  resumo_escopo: null,
  updated_at: '2026-10-01T10:00:00Z',
}
const CONFIG_ORG: ConfiguracaoOrganizacao = {
  organizacao_id: 'org-1',
  dias_retroativos: 7,
  prazo_padrao_dias: 15,
  considerar_recesso: true,
  webhook_token: 'TokenDaOrganizacao123',
  updated_at: '2026-10-01T10:00:00Z',
}

vi.mock('../lib/auth-context', () => ({ useUserId: () => 'ana-1', useEmailEfetivo: () => 'ana@exemplo.com' }))
// O cartão do Telegram tem teste próprio (CartaoTelegram.test.tsx).
vi.mock('../components/CartaoTelegram', () => ({ CartaoTelegram: () => null }))
let organizacao: Partial<Organizacao> = {}
const ORGANIZACAO: Partial<Organizacao> = {
  id: 'org-1',
  plano: 'escritorio',
  situacao: 'ativa',
  teste_iniciado_em: null,
  pago_ate: null,
  criado_em: '2026-01-01T12:00:00Z',
}

vi.mock('../lib/organizacao-context', () => ({
  useOrganizacaoId: () => 'org-1',
  usePertenca: () => ({ organizacao_id: 'org-1', papel, organizacao }),
  usePode: () => (acao: Parameters<typeof pode>[1]) => pode(papel, acao),
}))
vi.mock('../data/plano', () => ({ usePlano: () => ({ escrita: true, carencia: CARENCIA_PADRAO }) }))
vi.mock('../data/relogio', () => ({ useHoje: () => '2026-10-06' }))
vi.mock('../data/queries', () => ({
  useConfiguracao: () => ({ data: CONFIG, isPending: false, isError: false }),
  useConfiguracaoOrganizacao: () => ({ data: CONFIG_ORG, isPending: false, isError: false }),
  useMembros: () => ({ data: membros }),
  useFeriados: () => ({
    data: [
      { organizacao_id: 'org-1', data: '2026-02-16', descricao: 'Carnaval', tribunal: '' },
      { organizacao_id: 'org-1', data: '2026-01-25', descricao: 'Aniversário de São Paulo', tribunal: 'TJSP' },
    ],
    isSuccess: true,
    isError: false,
  }),
  useCriarFeriado: () => ({ mutate: vi.fn(), isPending: false }),
  useRemoverFeriado: () => ({ mutate: vi.fn() }),
  useSalvarConfiguracao: () => ({ mutate: salvarPessoal, isPending: false }),
  useSalvarConfiguracaoOrganizacao: () => ({ mutate: salvarOrganizacao, isPending: false }),
}))

const EQUIPE: MembroDaEquipe[] = [
  { user_id: 'ana-1', email: 'ana@exemplo.com', papel: 'administrador', criado_em: '' },
  { user_id: 'bruno-1', email: 'bruno@exemplo.com', papel: 'advogado', criado_em: '' },
]

function mostrar() {
  return render(
    <MemoryRouter>
      <Configuracoes />
    </MemoryRouter>,
  )
}

describe('tela de Configurações', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    papel = 'administrador'
    membros = EQUIPE
    organizacao = ORGANIZACAO
  })

  it('Administrador acompanha o plano, a situação e o vencimento da mensalidade', () => {
    organizacao = { ...ORGANIZACAO, pago_ate: '2026-11-10' }
    mostrar()
    const plano = screen.getByRole('region', { name: 'Seu plano' })
    expect(plano).toHaveTextContent('Escritório')
    expect(plano).toHaveTextContent('Ativa')
    expect(plano).toHaveTextContent('Vencimento da mensalidade10/11/2026')
    expect(screen.getByRole('link', { name: 'Contratar ou renovar' })).toHaveAttribute('href', '/checkout')
  })

  it('no teste mostra quantos dias faltam; na carência, o prazo da etapa', () => {
    organizacao = { ...ORGANIZACAO, plano: 'solo', situacao: 'teste', teste_iniciado_em: '2026-10-02T12:00:00Z' }
    const { unmount } = mostrar()
    expect(screen.getByRole('region', { name: 'Seu plano' })).toHaveTextContent(
      /Solo.*Período de teste.*Fim do teste08\/10\/2026.*Faltam 3 dias de teste \(até 08\/10\/2026\)\./,
    )
    unmount()
    organizacao = { ...ORGANIZACAO, pago_ate: '2026-09-26' }
    mostrar()
    expect(screen.getByRole('region', { name: 'Seu plano' })).toHaveTextContent(/Somente leitura.*por mais 6 dias/)
  })

  it.each(['advogado', 'assistente', 'leitura'] as const)('%s não vê o plano', (p) => {
    papel = p
    mostrar()
    expect(screen.queryByRole('region', { name: 'Seu plano' })).not.toBeInTheDocument()
  })

  it('Administrador altera o robô da organização e os feriados', async () => {
    mostrar()
    expect(screen.getByLabelText('Dias para trás')).toHaveValue(7)
    expect(screen.getByLabelText('Data')).toBeInTheDocument()
    expect(screen.getByLabelText('Tribunal')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Remover' })[0]).toBeEnabled()

    await userEvent.clear(screen.getByLabelText('Dias para trás'))
    await userEvent.type(screen.getByLabelText('Dias para trás'), '10')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar configurações' }))
    expect(salvarOrganizacao).toHaveBeenCalledWith(
      expect.objectContaining({ dias_retroativos: 10, prazo_padrao_dias: 15, webhook_token: 'TokenDaOrganizacao123' }),
      expect.anything(),
    )
  })

  it('avisa que o feriado sem tribunal vale para todos e mostra o tribunal de cada um', () => {
    mostrar()
    expect(screen.getByRole('note')).toHaveTextContent('1 feriado vale para todos os tribunais')
    const linhas = screen.getAllByRole('row')
    expect(linhas.some((l) => /Carnaval.*Todos/.test(l.textContent ?? ''))).toBe(true)
    expect(linhas.some((l) => /Aniversário de São Paulo.*TJSP/.test(l.textContent ?? ''))).toBe(true)
  })

  it.each(['advogado', 'assistente', 'leitura'] as const)('%s só vê o resumo do robô e dos feriados', (p) => {
    papel = p
    mostrar()
    expect(screen.queryByLabelText('Dias para trás')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Token de segurança')).not.toBeInTheDocument()
    expect(screen.getByText(/Só o Administrador da organização altera essas configurações/)).toBeInTheDocument()
    expect(screen.queryByLabelText('Data')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remover' })).not.toBeInTheDocument()
    expect(screen.getByText('Carnaval')).toBeInTheDocument()
  })

  it.each([
    ['advogado', 'meus'],
    ['administrador', 'todos'],
    ['assistente', 'todos'],
    ['leitura', 'todos'],
  ] as const)('o resumo diário de %s começa em "%s"', (p, escopo) => {
    papel = p
    mostrar()
    expect(screen.getByLabelText('Resumo diário')).toHaveValue(escopo)
  })

  it('cada pessoa salva os próprios alertas, inclusive o escopo do resumo', async () => {
    papel = 'leitura'
    mostrar()
    await userEvent.selectOptions(screen.getByLabelText('Resumo diário'), 'meus')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar alertas' }))
    expect(salvarPessoal).toHaveBeenCalledWith(
      { email_destino: 'ana@exemplo.com', dias_alerta: 5, resumo_escopo: 'meus' },
      expect.anything(),
    )
  })

  it('no Solo não pergunta o escopo do resumo', () => {
    membros = EQUIPE.slice(0, 1)
    mostrar()
    expect(screen.queryByLabelText('Resumo diário')).not.toBeInTheDocument()
  })
})
