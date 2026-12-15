import { Link } from 'react-router-dom'
import { alertaAviso, alertaErro, alertaOk, cartao, tabela, vazioTabela } from '../../components/ui'
import { useContasAdmin, useExecucoesGlobais, useMetricasAdmin, useOrganizacoesAdmin } from '../../data/admin'
import { useConfiguracaoSistema } from '../../data/queries'
import { useAgora, useHoje } from '../../data/relogio'
import { quemDaExecucao, rotaDev } from '../../domain/acesso'
import { formatarData, formatarDataHora } from '../../domain/datas'
import { carenciaDe, descreverVencimento, resumoCobranca, type MotivoAtencao } from '../../domain/planos'
import { saudeDoRobo } from '../../domain/robo'
import { mensagemDeErro } from '../../lib/toast-context'
import { ROTULO_ETAPA } from './etapas'

const MOTIVO: Record<MotivoAtencao, string> = {
  carencia: 'Pagamento atrasado',
  teste_acabando: 'Teste acabando',
  pagamento_vencendo: 'Pagamento vencendo',
  suspensa: 'Suspensa',
}

/** Quantas organizações há em cada etapa e quem precisa de contato por cobrança. */
function Cobranca() {
  const organizacoes = useOrganizacoesAdmin()
  const sistema = useConfiguracaoSistema()
  const hoje = useHoje()
  const r = resumoCobranca(organizacoes.data ?? [], hoje, carenciaDe(sistema.data))

  return (
    <section className={cartao}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h2 className="text-xl font-bold text-navy">Cobrança</h2>
        <Link className="text-sm font-semibold text-primary underline underline-offset-2" to={rotaDev('organizacoes')}>
          Ver organizações
        </Link>
      </div>
      {organizacoes.isError && (
        <div className={`${alertaErro} m-3.5`}>
          Não foi possível carregar as organizações: {mensagemDeErro(organizacoes.error)}
        </div>
      )}
      {organizacoes.isPending ? (
        <div className="grid grid-cols-2 gap-3.5 p-4 lg:grid-cols-5" aria-busy="true">
          <span className="sr-only">Carregando cobrança…</span>
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="ds-skeleton h-24" />
          ))}
        </div>
      ) : (
        organizacoes.isSuccess && (
          <>
            <div className="grid grid-cols-2 gap-3.5 p-4 lg:grid-cols-5">
              <Metrica rotulo="Ativas" valor={r.ativas} cor="text-ok" />
              <Metrica
                rotulo="Em teste"
                valor={r.emTeste}
                detalhe={`${r.testesAcabando} acaba(m) em até 3 dias`}
              />
              <Metrica
                rotulo="Pagamentos vencendo"
                valor={r.pagamentosVencendo}
                detalhe="em até 7 dias"
                cor={r.pagamentosVencendo > 0 ? 'text-primary' : 'text-navy'}
              />
              <Metrica
                rotulo="Em carência"
                valor={r.emCarencia}
                detalhe="pagamento atrasado"
                cor={r.emCarencia > 0 ? 'text-danger' : 'text-navy'}
              />
              <Metrica rotulo="Suspensas" valor={r.suspensas} />
            </div>
            <div className="overflow-x-auto border-t border-line">
              <table className={tabela}>
                <caption className="sr-only">Organizações que precisam de contato</caption>
                <thead>
                  <tr>
                    <th>Organização</th>
                    <th>Motivo</th>
                    <th>Situação</th>
                    <th>Acesso até</th>
                  </tr>
                </thead>
                <tbody>
                  {r.atencao.length === 0 && (
                    <tr>
                      <td colSpan={4} className={vazioTabela}>
                        Ninguém precisa de contato por cobrança agora.
                      </td>
                    </tr>
                  )}
                  {r.atencao.map(({ org, etapa, motivo, fim }) => (
                    <tr key={org.id}>
                      <td>
                        <div className="font-semibold">{org.nome || '(sem nome)'}</div>
                        <div className="text-xs break-all text-muted">
                          {org.administrador_email ?? 'sem administrador'}
                        </div>
                      </td>
                      <td data-label="Motivo">{MOTIVO[motivo]}</td>
                      <td data-label="Situação">
                        <span className={`ds-badge ${ROTULO_ETAPA[etapa][1]}`}>{ROTULO_ETAPA[etapa][0]}</span>
                      </td>
                      <td data-label="Acesso até" className="whitespace-nowrap">
                        {formatarData(fim)}
                        <div className="text-xs text-muted">{descreverVencimento(fim, hoje)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      )}
    </section>
  )
}

function Metrica({ rotulo, valor, detalhe, cor = 'text-navy' }: { rotulo: string; valor: number | string; detalhe?: string; cor?: string }) {
  return (
    <div className="ds-metric">
      <span className="ds-metric-label">{rotulo}</span>
      <strong className={`ds-metric-value font-display ${cor}`}>{valor}</strong>
      {detalhe && <span className="text-xs text-muted">{detalhe}</span>}
    </div>
  )
}

export default function VisaoGeral() {
  const metricas = useMetricasAdmin()
  const sistema = useConfiguracaoSistema()
  const execucoes = useExecucoesGlobais()
  const contas = useContasAdmin()

  const emailPorId = new Map((contas.data ?? []).map((c) => [c.id, c.email]))
  const organizacoesLista = useOrganizacoesAdmin()
  const nomePorOrganizacao = new Map((organizacoesLista.data ?? []).map((o) => [o.id, o.nome || '(sem nome)']))
  const falhas = (execucoes.data ?? []).filter((x) => x.status === 'falha').slice(0, 5)
  const m = metricas.data
  const webhook = sistema.data?.n8n_webhook_url.trim()
  const agora = useAgora(60_000)
  const saude = m ? saudeDoRobo(m.ultima_execucao, m.monitoramentos_ativos, new Date(agora)) : null
  const roboParado = saude?.tipo === 'parado' || saude?.tipo === 'nunca_rodou'

  return (
    <div className="space-y-6">
      {metricas.isError && (
        <div className={alertaErro}>
          Não foi possível carregar as métricas: {mensagemDeErro(metricas.error)}. Confira se as migrações mais recentes foram aplicadas e se você saiu e entrou de novo depois de virar dev.
        </div>
      )}

      {saude?.tipo === 'parado' && (
        <div role="alert" className={alertaErro}>
          <strong>O robô não grava nenhuma execução desde {formatarData(saude.desde)}</strong>:{' '}
          {saude.rodadasPerdidas === 1
            ? 'a busca da última manhã útil não aconteceu.'
            : `${saude.rodadasPerdidas} manhãs úteis sem busca.`}{' '}
          Ele pode estar disparando e falhando antes de registrar, por exemplo com a chave do Supabase inválida na
          credencial do n8n. Confira em <strong>Executions</strong> no n8n.{' '}
          <Link className="font-semibold underline" to={rotaDev('n8n')}>
            Abrir integração
          </Link>
        </div>
      )}
      {saude?.tipo === 'nunca_rodou' && (
        <div role="alert" className={alertaAviso}>
          Há monitoramentos ativos, mas o robô nunca gravou uma execução. Confira se o fluxo está ativo no n8n e
          se a credencial do Supabase está certa.
        </div>
      )}

      {sistema.isSuccess &&
        (webhook ? (
          roboParado ? null : (
          <div className={alertaOk}>
            Robô conectado: o botão Buscar agora usa <code className="break-all">{webhook}</code>.
          </div>
          )
        ) : (
          <div className={alertaAviso}>
            O robô não está conectado: nenhum advogado consegue usar o Buscar agora.{' '}
            <Link className="font-semibold underline" to={rotaDev('n8n')}>
              Configurar o n8n
            </Link>
          </div>
        ))}

      {metricas.isPending ? (
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4" aria-busy="true">
          <span className="sr-only">Carregando métricas…</span>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="ds-skeleton h-24" />
          ))}
        </div>
      ) : (
        m && (
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <Metrica rotulo="Contas" valor={m.contas} detalhe={`${m.devs} dev · ${m.contas_bloqueadas} bloqueada(s)`} />
            <Metrica rotulo="Advogados ativos" valor={m.advogados_ativos} detalhe="com monitoramento ativo" cor="text-ok" />
            <Metrica rotulo="Monitoramentos ativos" valor={m.monitoramentos_ativos} />
            <Metrica rotulo="Prazos capturados" valor={m.prazos_total} />
            <Metrica rotulo="Prazos em aberto" valor={m.prazos_abertos} cor="text-primary" />
            <Metrica rotulo="Vencidos sem cumprir" valor={m.prazos_vencidos} cor="text-danger" />
            <Metrica rotulo="Para conferir" valor={m.prazos_conferir} />
            <Metrica
              rotulo="Execuções em 24h"
              valor={m.execucoes_24h}
              detalhe={`${m.falhas_24h} falha(s)`}
              cor={m.falhas_24h > 0 ? 'text-danger' : 'text-ok'}
            />
          </div>
        )
      )}

      {m && (
        <p className="text-sm text-muted">
          Última execução do robô:{' '}
          {m.ultima_execucao ? (
            <>
              {formatarDataHora(m.ultima_execucao)} —{' '}
              {m.ultima_execucao_status === 'falha' ? <strong className="text-danger">falhou</strong> : 'ok'}
            </>
          ) : (
            'nenhuma ainda.'
          )}
        </p>
      )}

      <Cobranca />

      <section className={cartao}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 className="text-xl font-bold text-navy">Últimas falhas</h2>
          <Link className="text-sm font-semibold text-primary underline underline-offset-2" to={rotaDev('execucoes')}>
            Ver todas as execuções
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className={tabela}>
            <thead>
              <tr>
                <th>Quando</th>
                <th>Conta</th>
                <th>Detalhe</th>
              </tr>
            </thead>
            <tbody>
              {execucoes.isSuccess && falhas.length === 0 && (
                <tr>
                  <td colSpan={3} className={vazioTabela}>
                    Nenhuma falha nas últimas execuções.
                  </td>
                </tr>
              )}
              {falhas.map((x) => (
                <tr key={x.id}>
                  <td className="whitespace-nowrap">{formatarDataHora(x.executado_em)}</td>
                  <td data-label="Conta">
                    {quemDaExecucao(x, emailPorId, nomePorOrganizacao)}
                  </td>
                  <td data-label="Detalhe" className="max-w-md text-xs break-words whitespace-pre-wrap text-muted">
                    {x.detalhe ?? ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
