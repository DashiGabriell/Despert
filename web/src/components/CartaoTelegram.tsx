import { alertaErro, botaoPequeno, botaoPerigoPequeno, botaoPrimario, cartao, dica } from './ui'
import { useDesconectarTelegram, useGerarCodigoTelegram, useVinculoTelegram } from '../data/queries'
import { formatarData } from '../domain/datas'
import { linkDeVinculo, nomeDoBot, situacaoTelegram } from '../domain/telegram'
import { useAuth } from '../lib/auth-context'
import { mensagemDeErro, useToast } from '../lib/toast-context'

/** Nome do bot do Despert no Telegram; sem ele (ou inválido), o cartão não aparece. */
const BOT_TELEGRAM = nomeDoBot(import.meta.env.VITE_TELEGRAM_BOT as string | undefined)

/**
 * Alerta de vencimento pelo Telegram (ADR-0012). O vínculo é sempre da sessão real: o dev,
 * ao entrar como advogado, vê o aviso, mas não liga nem desliga o Telegram de ninguém.
 */
export function CartaoTelegram({ bot = BOT_TELEGRAM }: { bot?: string | null }) {
  const { sessao, atuacao } = useAuth()
  if (!bot || !sessao) return null
  return (
    <section className={`${cartao} p-5`} aria-labelledby="titulo-telegram">
      <h2 id="titulo-telegram" className="mb-2 text-2xl font-bold text-navy">
        Alerta no Telegram
      </h2>
      <p className="mb-4 text-sm">
        Toda manhã de dia útil, uma mensagem curta com os prazos vencidos, os que vencem hoje, os urgentes (até 3
        dias) e os que estão para conferir. Nos dias sem nada disso, o bot fica em silêncio. Os prazos são os mesmos
        do resumo por e-mail.
      </p>
      {atuacao ? (
        <p className={dica}>O Telegram só pode ser ligado pela própria pessoa, na conta dela.</p>
      ) : (
        <Vinculo userId={sessao.user.id} bot={bot} />
      )}
    </section>
  )
}

function Vinculo({ userId, bot }: { userId: string; bot: string }) {
  const avisar = useToast()
  const vinculo = useVinculoTelegram(userId)
  const gerar = useGerarCodigoTelegram(userId)
  const desconectar = useDesconectarTelegram(userId)

  if (vinculo.isPending) return <div className="ds-skeleton h-10" aria-label="Carregando…" />
  if (vinculo.isError) {
    return <div className={alertaErro}>Não foi possível carregar: {mensagemDeErro(vinculo.error)}</div>
  }

  const situacao = situacaoTelegram(vinculo.data, new Date())
  const erro = gerar.error ?? desconectar.error

  function desligar() {
    desconectar.mutate(undefined, { onSuccess: () => avisar('Telegram desconectado.', 'ok') })
  }

  return (
    <div className="space-y-3">
      {situacao === 'ligado' && (
        <>
          <p className="text-sm">
            <span className="ds-badge ds-badge-success mr-2">Ligado</span>
            desde {formatarData(vinculo.data?.vinculado_em)}. Para parar, desconecte aqui ou mande /parar ao bot.
          </p>
          <button type="button" className={botaoPerigoPequeno} onClick={desligar} disabled={desconectar.isPending}>
            Desconectar Telegram
          </button>
        </>
      )}

      {situacao === 'aguardando' && vinculo.data?.codigo && (
        <>
          <a
            href={linkDeVinculo(bot, vinculo.data.codigo)}
            target="_blank"
            rel="noopener noreferrer"
            className={botaoPrimario}
          >
            Abrir o @{bot}
          </a>
          <p className={dica}>
            No Telegram, toque em <strong>Iniciar</strong>. Esta tela atualiza sozinha quando o bot confirmar. O link
            vale por 30 minutos.
          </p>
          <button type="button" className={botaoPequeno} onClick={desligar} disabled={desconectar.isPending}>
            Cancelar
          </button>
        </>
      )}

      {situacao === 'desligado' && (
        <>
          <button type="button" className={botaoPrimario} onClick={() => gerar.mutate()} disabled={gerar.isPending}>
            Conectar Telegram
          </button>
          <p className={dica}>Precisa ter o Telegram instalado no celular ou no computador.</p>
        </>
      )}

      {erro && <div className={alertaErro}>Não foi possível concluir: {mensagemDeErro(erro)}</div>}
    </div>
  )
}
