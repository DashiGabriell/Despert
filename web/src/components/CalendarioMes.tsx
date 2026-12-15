import { useState } from 'react'
import {
  diaDaSemana,
  formatarData,
  gradeDoMes,
  mesDe,
  nomeDoMes,
  somarMeses,
  type MesISO,
} from '../domain/datas'
import { nomeFeriadoNacional, type DataISO } from '../domain/dias'
import { classificarUrgencia } from '../domain/urgencia'
import type { Feriado, Prazo } from '../lib/database.types'
import { useEhCelular } from '../lib/viewport'
import SeloPrazo from './SeloPrazo'
import { botaoPequeno, CORES_URGENCIA, PONTOS_URGENCIA } from './ui'

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

interface Props {
  mes: MesISO
  hoje: DataISO
  prazos: readonly Prazo[]
  feriados: readonly Pick<Feriado, 'data' | 'descricao'>[]
  onMudarMes: (mes: MesISO) => void
  onAbrirPrazo: (prazo: Prazo) => void
  onCriarNoDia: (data: DataISO) => void
  /** Sem permissão (ou somente leitura), o celular não oferece "Novo prazo neste dia". */
  podeCriar?: boolean
}

export default function CalendarioMes({
  mes,
  hoje,
  prazos,
  feriados,
  onMudarMes,
  onAbrirPrazo,
  onCriarNoDia,
  podeCriar = true,
}: Props) {
  const porDia = new Map<string, Prazo[]>()
  for (const prazo of prazos) {
    if (!prazo.vencimento || prazo.status === 'arquivado') continue
    const dia = prazo.vencimento.slice(0, 10)
    porDia.set(dia, [...(porDia.get(dia) ?? []), prazo])
  }
  const locais = new Map(feriados.map((f) => [f.data, f.descricao]))
  const celular = useEhCelular()
  const [escolhido, setEscolhido] = useState<DataISO | null>(null)
  // No celular há sempre um dia aberto: o escolhido, senão hoje (se for deste mês), senão o dia 1.
  const diaAberto =
    escolhido && mesDe(escolhido) === mes ? escolhido : mesDe(hoje) === mes ? hoje : `${mes}-01`

  return (
    <section className="ds-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line p-3.5">
        <button
          type="button"
          className={botaoPequeno}
          aria-label="Mês anterior"
          onClick={() => onMudarMes(somarMeses(mes, -1))}
        >
          ‹
        </button>
        <button
          type="button"
          className={botaoPequeno}
          aria-label="Próximo mês"
          onClick={() => onMudarMes(somarMeses(mes, 1))}
        >
          ›
        </button>
        <h2 className="mr-auto ml-1.5 text-2xl font-bold text-navy max-md:order-first max-md:ml-0 max-md:w-full">
          {nomeDoMes(mes)}
        </h2>
        <button
          type="button"
          className={botaoPequeno}
          onClick={() => {
            onMudarMes(mesDe(hoje))
            setEscolhido(hoje)
          }}
        >
          Hoje
        </button>
      </div>

      {celular ? (
        <AgendaCelular
          mes={mes}
          hoje={hoje}
          diaAberto={diaAberto}
          porDia={porDia}
          locais={locais}
          onEscolher={setEscolhido}
          onAbrirPrazo={onAbrirPrazo}
          onCriarNoDia={podeCriar ? onCriarNoDia : undefined}
        />
      ) : (
        <div className="grid grid-cols-7">
          {DIAS_SEMANA.map((d) => (
            <div
              key={d}
              className="border-b border-line bg-secondary/70 p-2 text-center text-[11px] font-semibold tracking-wider text-muted uppercase"
            >
              {d}
            </div>
          ))}
          {gradeDoMes(mes).map((dia, indice) => {
            const doMes = mesDe(dia) === mes
            const fimDeSemana = [0, 6].includes(diaDaSemana(dia))
            const feriado = locais.get(dia) ?? nomeFeriadoNacional(dia)
            const itens = porDia.get(dia) ?? []
            const ehHoje = dia === hoje
            const classes = [
              'min-h-[70px] border-b border-line p-1.5 text-left md:min-h-[108px]',
              indice % 7 === 6 ? '' : 'border-r',
              feriado
                ? 'bg-gold/10'
                : !doMes
                  ? 'bg-secondary/60'
                  : fimDeSemana
                    ? 'bg-secondary/30'
                    : '',
            ].join(' ')
            const cabecalho = (
              <div className="flex items-start gap-1">
                <span
                  className={`inline-grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${ehHoje ? 'ds-marca size-6 rounded-full text-xs' : doMes ? '' : 'text-muted/50'}`}
                >
                  {Number(dia.slice(8))}
                </span>
                {feriado && (
                  <span
                    className="truncate pt-1 text-[10px] font-semibold text-alert"
                    title={feriado}
                  >
                    {feriado}
                  </span>
                )}
              </div>
            )

            if (itens.length === 0) {
              return (
                <button
                  key={dia}
                  type="button"
                  data-dia={dia}
                  aria-label={`Criar prazo em ${formatarData(dia)}`}
                  className={`${classes} cursor-pointer transition-colors hover:bg-primary/5`}
                  onClick={() => onCriarNoDia(dia)}
                >
                  {cabecalho}
                </button>
              )
            }
            return (
              <div key={dia} data-dia={dia} className={classes}>
                {cabecalho}
                {itens.map((prazo) => {
                  const urgencia = classificarUrgencia(prazo, hoje)
                  return (
                    <button
                      key={prazo.id}
                      type="button"
                      data-urgencia={urgencia}
                      title={`${prazo.processo ?? ''} — ${prazo.tipo ?? ''}`}
                      onClick={() => onAbrirPrazo(prazo)}
                      className={`mt-1 block w-full cursor-pointer truncate rounded-lg px-1.5 py-0.5 text-left text-[10px] font-semibold transition-transform hover:-translate-y-px md:text-[11px] ${CORES_URGENCIA[urgencia]} ${urgencia === 'fechado' ? 'line-through' : ''}`}
                    >
                      {prazo.processo || prazo.tipo || 'Prazo'}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

const DIAS_POR_EXTENSO = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
]
const MAX_PONTOS = 3

/**
 * Agenda no celular: a grade só marca, com pontos por urgência, os dias que têm prazo;
 * tocar no dia abre abaixo a lista dele em cartões legíveis. Num quadrado de ~49px
 * o número do processo não cabe, e um chip de 16px de altura não é alvo para o dedo.
 */
function AgendaCelular({
  mes,
  hoje,
  diaAberto,
  porDia,
  locais,
  onEscolher,
  onAbrirPrazo,
  onCriarNoDia,
}: {
  mes: MesISO
  hoje: DataISO
  diaAberto: DataISO
  porDia: ReadonlyMap<string, Prazo[]>
  locais: ReadonlyMap<string, string>
  onEscolher: (dia: DataISO) => void
  onAbrirPrazo: (prazo: Prazo) => void
  onCriarNoDia?: (data: DataISO) => void
}) {
  const doDia = porDia.get(diaAberto) ?? []
  const feriadoDoDia = locais.get(diaAberto) ?? nomeFeriadoNacional(diaAberto)
  return (
    <>
      <div className="grid grid-cols-7">
        {DIAS_SEMANA.map((d) => (
          <div
            key={d}
            className="border-b border-line bg-secondary/70 py-2 text-center text-[11px] font-semibold tracking-wider text-muted uppercase"
          >
            {d.slice(0, 1)}
          </div>
        ))}
        {gradeDoMes(mes).map((dia) => {
          const doMes = mesDe(dia) === mes
          const itens = porDia.get(dia) ?? []
          const feriado = locais.get(dia) ?? nomeFeriadoNacional(dia)
          const fimDeSemana = [0, 6].includes(diaDaSemana(dia))
          const aberto = dia === diaAberto
          const quantos =
            itens.length === 0
              ? 'sem prazos'
              : itens.length === 1
                ? '1 prazo'
                : `${itens.length} prazos`
          return (
            <button
              key={dia}
              type="button"
              data-dia={dia}
              aria-pressed={aberto}
              aria-label={`${formatarData(dia)}, ${quantos}${feriado ? `, ${feriado}` : ''}`}
              onClick={() => onEscolher(dia)}
              className={`flex min-h-[52px] flex-col items-center gap-1 border-b border-line pt-1.5 ${
                feriado
                  ? 'bg-gold/10'
                  : !doMes
                    ? 'bg-secondary/60'
                    : fimDeSemana
                      ? 'bg-secondary/30'
                      : ''
              }`}
            >
              <span
                className={`inline-grid size-7 place-items-center rounded-full text-sm font-semibold ${
                  dia === hoje
                    ? 'ds-marca'
                    : aberto
                      ? 'bg-navy text-white'
                      : doMes
                        ? 'text-ink'
                        : 'text-muted/50'
                } ${aberto && dia === hoje ? 'ring-2 ring-navy ring-offset-1' : ''}`}
              >
                {Number(dia.slice(8))}
              </span>
              <span className="flex h-1.5 items-center gap-0.5" aria-hidden>
                {itens.slice(0, MAX_PONTOS).map((prazo) => (
                  <span
                    key={prazo.id}
                    className={`size-1.5 rounded-full ${PONTOS_URGENCIA[classificarUrgencia(prazo, hoje)]}`}
                  />
                ))}
                {itens.length > MAX_PONTOS && (
                  <span className="text-[9px] leading-none font-bold text-muted">+</span>
                )}
              </span>
            </button>
          )
        })}
      </div>

      <div className="border-t border-line p-4" aria-live="polite">
        <h3 className="text-lg font-bold text-navy">
          {formatarData(diaAberto).slice(0, 5)}, {DIAS_POR_EXTENSO[diaDaSemana(diaAberto)]}
        </h3>
        {feriadoDoDia && <p className="text-sm font-semibold text-alert">{feriadoDoDia}</p>}
        {doDia.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nenhum prazo vence neste dia.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {doDia.map((prazo) => (
              <li key={prazo.id}>
                <button
                  type="button"
                  onClick={() => onAbrirPrazo(prazo)}
                  className={`flex w-full flex-col items-start gap-1 rounded-xl border border-line bg-white/60 p-3 text-left active:scale-[0.99] ${
                    prazo.status === 'cumprido' ? 'text-muted line-through' : ''
                  }`}
                >
                  <SeloPrazo prazo={prazo} hoje={hoje} />
                  <span className="font-mono text-[13px]">{prazo.processo || '—'}</span>
                  <span className="text-sm font-semibold">{prazo.tipo || 'Prazo'}</span>
                  {prazo.tribunal && (
                    <span className="text-[13px] text-muted">
                      {prazo.tribunal}
                      {prazo.orgao ? ` · ${prazo.orgao}` : ''}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
        {onCriarNoDia && (
          <button
            type="button"
            className={`${botaoPequeno} mt-3 w-full`}
            onClick={() => onCriarNoDia(diaAberto)}
          >
            Novo prazo neste dia
          </button>
        )}
      </div>
    </>
  )
}
