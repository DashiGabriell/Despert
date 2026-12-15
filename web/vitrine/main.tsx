import './relogio-fixo'
import './vitrine.css'
import type { Session } from '@supabase/supabase-js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Layout from '../src/components/Layout'
import ToastProvider from '../src/components/ToastProvider'
import { AuthContext, type EstadoAuth } from '../src/lib/auth-context'
import Agenda from '../src/pages/Agenda'
import Configuracoes from '../src/pages/Configuracoes'
import Historico from '../src/pages/Historico'
import Monitoramento from '../src/pages/Monitoramento'
import Prazos from '../src/pages/Prazos'
import { SeloExemplo, Tela } from './apoio'
import { SESSAO } from './dados'
import Email from './Email'

/**
 * Parâmetros da URL:
 *   tela=/prazos | /agenda | /monitoramento | /historico | /configuracoes | email
 *   abrir=<id do prazo>   abre o detalhe do prazo (ex.: abrir=p1)
 *   selo=0                esconde a etiqueta "Dados de exemplo"
 */
const parametros = new URLSearchParams(window.location.search)
const tela = parametros.get('tela') ?? '/prazos'
const abrir = parametros.get('abrir')
const comSelo = parametros.get('selo') !== '0'

const auth: EstadoAuth = {
  sessao: SESSAO as unknown as Session,
  sair: async () => {},
  papel: 'advogado',
  atuacao: null,
  iniciarAtuacao: () => {},
  encerrarAtuacao: () => {},
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnWindowFocus: false } },
})

const raiz = createRoot(document.getElementById('root')!)

if (tela === 'email') raiz.render(<StrictMode><Email /></StrictMode>)
else raiz.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthContext.Provider value={auth}>
          <MemoryRouter initialEntries={[tela]}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/prazos" element={<Tela abrir={abrir}><Prazos /></Tela>} />
                <Route path="/agenda" element={<Tela abrir={abrir}><Agenda /></Tela>} />
                <Route path="/monitoramento" element={<Tela abrir={abrir}><Monitoramento /></Tela>} />
                <Route path="/historico" element={<Tela abrir={abrir}><Historico /></Tela>} />
                <Route path="/configuracoes" element={<Tela abrir={abrir}><Configuracoes /></Tela>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </ToastProvider>
    </QueryClientProvider>
    <SeloExemplo visivel={comSelo} />
  </StrictMode>,
)
