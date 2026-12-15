import { useState } from 'react'
import { alertaErro, campo, cartao, rotulo, tabela, vazioTabela } from '../../components/ui'
import { useContasAdmin, useExecucoesGlobais, useOrganizacoesAdmin } from '../../data/admin'
import { execucaoCombina, filtroDaOrganizacao, FILTRO_GERAL, quemDaExecucao } from '../../domain/acesso'
import { formatarDataHora } from '../../domain/datas'
import { mensagemDeErro } from '../../lib/toast-context'

export default function ExecucoesGlobais() {
  const execucoes = useExecucoesGlobais()
  const contas = useContasAdmin()
  const organizacoes = useOrganizacoesAdmin()
  const [status, setStatus] = useState<'todas' | 'ok' | 'falha'>('todas')
  const [conta, setConta] = useState('')

  const emailPorId = new Map((contas.data ?? []).map((c) => [c.id, c.email]))
  const nomePorOrganizacao = new Map((organizacoes.data ?? []).map((o) => [o.id, o.nome || '(sem nome)']))
  const lista = (execucoes.data ?? []).filter((x) => execucaoCombina(x, status, conta))

  return (
    <section className={cartao}>
      <div className="flex flex-wrap items-end gap-3 border-b border-line px-4 py-3">
        <div>
          <label className={rotulo} htmlFor="e-status">
            Status
          </label>
          <select
            id="e-status"
            className={campo}
            value={status}
            onChange={(e) => setStatus(e.target.value === 'ok' || e.target.value === 'falha' ? e.target.value : 'todas')}
          >
            <option value="todas">Todas</option>
            <option value="ok">OK</option>
            <option value="falha">Falhas</option>
          </select>
        </div>
        <div className="min-w-60">
          <label className={rotulo} htmlFor="e-conta">
            Conta ou organização
          </label>
          <select id="e-conta" className={campo} value={conta} onChange={(e) => setConta(e.target.value)}>
            <option value="">Todas</option>
            <option value={FILTRO_GERAL}>Geral (falhas sem organização)</option>
            <optgroup label="Organizações">
              {(organizacoes.data ?? []).map((o) => (
                <option key={o.id} value={filtroDaOrganizacao(o.id)}>
                  {o.nome || '(sem nome)'}
                </option>
              ))}
            </optgroup>
            <optgroup label="Contas">
              {(contas.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.email}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
        <p className="ml-auto text-sm text-muted">
          {lista.length} de {execucoes.data?.length ?? 0} (últimas 300, atualiza a cada 30 s)
        </p>
      </div>
      {execucoes.isError && (
        <div className={`${alertaErro} m-3.5`}>Não foi possível carregar: {mensagemDeErro(execucoes.error)}</div>
      )}
      <div className="overflow-x-auto">
        <table className={tabela}>
          <thead>
            <tr>
              <th>Data / hora</th>
              <th>Conta</th>
              <th>Origem</th>
              <th>Encontradas</th>
              <th>Novas</th>
              <th>Status</th>
              <th>Detalhe</th>
            </tr>
          </thead>
          <tbody>
            {execucoes.isPending && (
              <tr>
                <td colSpan={7} className="space-y-2.5 py-5">
                  <span className="sr-only">Carregando…</span>
                  <div className="ds-skeleton h-4 w-3/4" />
                  <div className="ds-skeleton h-4 w-1/2" />
                </td>
              </tr>
            )}
            {execucoes.isSuccess && lista.length === 0 && (
              <tr>
                <td colSpan={7} className={vazioTabela}>
                  Nenhuma execução com esses filtros.
                </td>
              </tr>
            )}
            {lista.map((x) => (
              <tr key={x.id}>
                <td className="whitespace-nowrap">{formatarDataHora(x.executado_em)}</td>
                <td data-label="Conta" className="break-all">
                  {quemDaExecucao(x, emailPorId, nomePorOrganizacao)}
                  {x.user_id && x.organizacao_id && (
                    <div className="text-xs text-muted">{nomePorOrganizacao.get(x.organizacao_id)}</div>
                  )}
                </td>
                <td data-label="Origem">{x.origem ?? '—'}</td>
                <td data-label="Encontradas">{x.encontradas}</td>
                <td data-label="Novas">{x.novas}</td>
                <td data-label="Status">
                  {x.status === 'ok' ? (
                    <span className="ds-badge ds-badge-success">OK</span>
                  ) : (
                    <span className="ds-badge ds-badge-destructive">Falha</span>
                  )}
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
  )
}
