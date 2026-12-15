import { useState, type ReactNode } from 'react'
import FiltroResponsavel from '../components/FiltroResponsavel'
import GuiaInicio from '../components/GuiaInicio'
import Indicadores, { GRADE_INDICADORES } from '../components/Indicadores'
import TabelaPrazos from '../components/TabelaPrazos'
import { FolhaApp, IconeApp } from '../components/NavegacaoApp'
import { alertaErro, botaoPequeno, botaoPrimario, campo } from '../components/ui'
import { usePlano } from '../data/plano'
import {
  useAtualizarPrazo,
  useConfiguracaoSistema,
  useExportarPrazos,
  useMembros,
  useMonitoramentos,
  usePrazos,
} from '../data/queries'
import { useFiltroResponsavel } from '../data/responsaveis'
import { csvDePrazos, nomeDoArquivo } from '../domain/auditoria'
import {
  contarAjustes,
  filtrarPorResponsavel,
  filtrarPrazos,
  type FiltroRapido,
  type FiltroStatus,
} from '../domain/filtros'
import { contarIndicadores } from '../domain/indicadores'
import {
  filtrarSemPublicacao,
  LIMITES_SEM_PUBLICACAO,
  ordenarPorSemPublicacao,
  EXPLICACAO_SEM_PUBLICACAO,
  ultimasPublicacoes,
  type OrdemPrazos,
} from '../domain/publicacoes'
import { useUserId } from '../lib/auth-context'
import type { Prazo } from '../lib/database.types'
import { baixarArquivo } from '../lib/download'
import { useLayout } from '../lib/layout-context'
import { useOrganizacaoId, usePode } from '../lib/organizacao-context'
import { mensagemDeErro, useToast } from '../lib/toast-context'
import { useEhCelular } from '../lib/viewport'

const ICONE_FILTROS = 'M3 5h18M6 12h12M10 19h4'

const OPCOES_STATUS: { valor: FiltroStatus; rotulo: string }[] = [
  { valor: 'abertos', rotulo: 'Em aberto' },
  { valor: 'pendente', rotulo: 'Pendentes' },
  { valor: 'conferir', rotulo: 'Para conferir' },
  { valor: 'cumprido', rotulo: 'Cumpridos' },
  { valor: 'arquivado', rotulo: 'Arquivados' },
  { valor: 'todos', rotulo: 'Todos' },
]

export default function Prazos() {
  const orgId = useOrganizacaoId()
  const eu = useUserId()
  const { hoje, abrirPrazo, novoPrazo } = useLayout()
  const avisar = useToast()
  const prazos = usePrazos(orgId)
  const monitoramentos = useMonitoramentos(orgId)
  const sistema = useConfiguracaoSistema()
  const atualizar = useAtualizarPrazo(orgId)
  const filtroResponsavel = useFiltroResponsavel(orgId, eu)
  const permite = usePode()
  const { escrita, limites } = usePlano()
  const membros = useMembros(orgId)
  const exportar = useExportarPrazos(orgId)
  const podeExportar = permite('exportar_relatorios') && limites.auditoria

  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState<FiltroStatus>('abertos')
  const [rapido, setRapido] = useState<FiltroRapido>(null)
  const [semPublicacao, setSemPublicacao] = useState<number | null>(null)
  const [ordem, setOrdem] = useState<OrdemPrazos>('vencimento')
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)
  const celular = useEhCelular()

  if (prazos.isPending) {
    return (
      <div aria-busy="true">
        <span className="sr-only">Carregando prazos…</span>
        <div className={GRADE_INDICADORES}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="ds-skeleton h-11 w-32 shrink-0 rounded-full md:h-24 md:w-auto md:rounded-[var(--radius)]" />
          ))}
        </div>
        <div className="ds-card space-y-3 p-5">
          <div className="ds-skeleton h-10 w-1/2" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="ds-skeleton h-12" />
          ))}
        </div>
      </div>
    )
  }
  if (prazos.isError) {
    return (
      <div className={alertaErro}>
        Não foi possível carregar os prazos: {mensagemDeErro(prazos.error)}{' '}
        <button type="button" className="ml-2 font-semibold underline" onClick={() => void prazos.refetch()}>
          Tentar de novo
        </button>
      </div>
    )
  }

  const todos = prazos.data
  const doResponsavel = filtrarPorResponsavel(todos, filtroResponsavel.responsavel)
  const filtrando = rapido !== null || busca.trim() !== '' || status !== 'abertos' || semPublicacao !== null
  // Sobre todos os prazos, não só os filtrados: a última publicação é do processo, não da linha.
  const publicacoes = ultimasPublicacoes(todos)

  /** Os filtros e a ordem da tela, os mesmos para a lista e para a exportação. */
  function aplicar(base: Prazo[], ultimas: ReadonlyMap<string, string>): Prazo[] {
    const filtrados = filtrarSemPublicacao(
      filtrarPrazos(filtrarPorResponsavel(base, filtroResponsavel.responsavel), { busca, status, rapido, hoje }),
      ultimas,
      hoje,
      semPublicacao,
    )
    return ordem === 'sem_publicacao' ? ordenarPorSemPublicacao(filtrados, ultimas, hoje) : filtrados
  }
  const lista = aplicar(todos, publicacoes)

  function cumprir(prazo: Prazo) {
    atualizar.mutate(
      { id: prazo.id, dados: { status: 'cumprido', cumprido_em: new Date().toISOString() } },
      {
        onSuccess: () =>
          avisar('Prazo marcado como cumprido.', 'ok', { rotulo: 'Desfazer', onClick: () => desfazerCumprir(prazo) }),
        onError: (erro) => avisar(`Não foi possível atualizar: ${mensagemDeErro(erro)}`, 'erro'),
      },
    )
  }

  /** Volta o prazo ao estado de antes do toque em "Cumprido" (toque acidental ao rolar a lista). */
  function desfazerCumprir(prazo: Prazo) {
    atualizar.mutate(
      { id: prazo.id, dados: { status: prazo.status, cumprido_em: prazo.cumprido_em } },
      {
        onSuccess: () => avisar('Prazo reaberto.', 'info'),
        onError: (erro) => avisar(`Não foi possível desfazer: ${mensagemDeErro(erro)}`, 'erro'),
      },
    )
  }

  function exportarCsv() {
    exportar.mutate(undefined, {
      onSuccess: (dados) => {
        const filtrados = aplicar(dados, ultimasPublicacoes(dados))
        const emails = new Map((membros.data ?? []).map((m) => [m.user_id, m.email]))
        baixarArquivo(nomeDoArquivo('prazos', hoje), csvDePrazos(filtrados, emails))
        avisar(filtrados.length === 1 ? '1 prazo exportado.' : `${filtrados.length} prazos exportados.`, 'ok')
      },
      onError: (erro) => avisar(`Não foi possível exportar: ${mensagemDeErro(erro)}`, 'erro'),
    })
  }

  const ajustes = contarAjustes({
    status,
    semPublicacao,
    ordem,
    ...(filtroResponsavel.equipe ? { responsavel: filtroResponsavel.responsavel, responsavelPadrao: eu } : {}),
  })

  function limparFiltros() {
    setBusca('')
    setStatus('abertos')
    setRapido(null)
    setSemPublicacao(null)
  }

  const campoBusca = (
    <input
      type="search"
      aria-label="Buscar prazos"
      placeholder={celular ? 'Buscar processo, parte…' : 'Buscar processo, tribunal, parte, texto…'}
      className={`${campo} ${celular ? 'min-w-0 flex-1' : 'max-w-xs'}`}
      value={busca}
      onChange={(e) => setBusca(e.target.value)}
    />
  )

  const comRotulo = (rotulo: string, controle: ReactNode) =>
    celular ? (
      <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
        {rotulo}
        {controle}
      </label>
    ) : (
      controle
    )

  /** Status, responsável, tempo sem publicação e ordem: em linha no desktop, na folha "Filtros" no celular. */
  const ajustesDaLista = (
    <>
      {comRotulo(
        'Situação',
        <select
          aria-label="Filtrar por status"
          className={`${campo} max-w-44`}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as FiltroStatus)
            setRapido(null)
          }}
        >
          {OPCOES_STATUS.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>,
      )}
      {filtroResponsavel.equipe &&
        comRotulo('Responsável', <FiltroResponsavel filtro={filtroResponsavel} eu={eu} />)}
      {comRotulo(
        'Tempo sem publicação',
        <select
          aria-label="Filtrar por tempo sem publicação"
          title={EXPLICACAO_SEM_PUBLICACAO}
          className={`${campo} max-w-56`}
          value={semPublicacao === null ? '' : String(semPublicacao)}
          onChange={(e) => setSemPublicacao(e.target.value === '' ? null : Number(e.target.value))}
        >
          <option value="">Qualquer tempo sem publicação</option>
          {LIMITES_SEM_PUBLICACAO.map((dias) => (
            <option key={dias} value={dias}>
              Sem publicação há mais de {dias} dias
            </option>
          ))}
        </select>,
      )}
      {comRotulo(
        'Ordem',
        <select
          aria-label="Ordenar prazos"
          className={`${campo} max-w-56`}
          value={ordem}
          onChange={(e) => setOrdem(e.target.value as OrdemPrazos)}
        >
          <option value="vencimento">Ordem: vencimento</option>
          <option value="sem_publicacao">Ordem: mais tempo sem publicação</option>
        </select>,
      )}
    </>
  )

  const botaoLimpar = filtrando && (
    <button type="button" className={botaoPequeno} onClick={limparFiltros}>
      Limpar filtros
    </button>
  )

  const contador = (
    <span className="ml-auto text-sm text-muted max-md:order-first max-md:ml-0 max-md:mr-auto">
      {lista.length} {lista.length === 1 ? 'prazo' : 'prazos'}
    </span>
  )

  const botaoExportar = podeExportar && (
    <button
      type="button"
      className={botaoPequeno}
      disabled={exportar.isPending || todos.length === 0}
      title="Baixa os prazos com os filtros atuais, para abrir no Excel."
      onClick={exportarCsv}
    >
      {exportar.isPending ? 'Exportando…' : 'Exportar CSV'}
    </button>
  )

  return (
    <>
      <Indicadores
        contagem={contarIndicadores(doResponsavel, hoje)}
        ativo={rapido}
        onSelecionar={(filtro) => {
          setRapido(filtro)
          if (filtro) setStatus('abertos')
        }}
      />

      <section className="ds-card overflow-hidden">
        {celular ? (
          <div className="flex flex-col gap-2 border-b border-line p-3">
            <div className="flex gap-2">
              {campoBusca}
              <button
                type="button"
                className={`${botaoPequeno} shrink-0`}
                aria-haspopup="dialog"
                aria-expanded={filtrosAbertos}
                onClick={() => setFiltrosAbertos(true)}
              >
                <IconeApp d={ICONE_FILTROS} className="size-4 shrink-0" />
                Filtros
                {ajustes > 0 && (
                  <span className="ds-badge ds-badge-solido px-1.5 text-[11px]" aria-label={`${ajustes} ativos`}>
                    {ajustes}
                  </span>
                )}
              </button>
            </div>
            {/* sem filtro, o total já está no chip "Em aberto": a linha só aparece filtrando */}
            {filtrando && (
              <div className="flex min-h-8 items-center gap-2">
                {contador}
                {botaoLimpar}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 border-b border-line p-3.5">
            {campoBusca}
            {ajustesDaLista}
            {botaoLimpar}
            {contador}
            {botaoExportar}
          </div>
        )}

        <TabelaPrazos
          prazos={lista}
          hoje={hoje}
          onAbrir={abrirPrazo}
          onCumprir={cumprir}
          cumprindo={atualizar.isPending ? atualizar.variables?.id : null}
          responsaveis={filtroResponsavel.nomes}
          podeCumprir={escrita && permite('cumprir_prazo')}
          ultimasPublicacoes={publicacoes}
          vazio={
            todos.length === 0 ? (
              <GuiaInicio
                temMonitoramento={(monitoramentos.data ?? []).length > 0}
                temWebhook={Boolean(sistema.data?.n8n_webhook_url.trim())}
                onPrazoManual={() => novoPrazo()}
              />
            ) : doResponsavel.length === 0 && filtroResponsavel.responsavel === eu ? (
              'Nenhum prazo sob sua responsabilidade. Escolha "Todos os responsáveis" para ver os da equipe.'
            ) : (
              'Nenhum prazo com esses filtros.'
            )
          }
        />
      </section>

      {celular && (
        <FolhaApp
          aberta={filtrosAbertos}
          onFechar={() => setFiltrosAbertos(false)}
          titulo="Filtros"
          subtitulo={`${lista.length} ${lista.length === 1 ? 'prazo' : 'prazos'}`}
        >
          <div className="flex flex-col gap-3 [&_.ds-input]:max-w-none">{ajustesDaLista}</div>
          <div className="flex flex-col gap-2">
            <button type="button" className={botaoPrimario} onClick={() => setFiltrosAbertos(false)}>
              Ver {lista.length} {lista.length === 1 ? 'prazo' : 'prazos'}
            </button>
            {botaoLimpar}
            {botaoExportar}
          </div>
        </FolhaApp>
      )}
    </>
  )
}
