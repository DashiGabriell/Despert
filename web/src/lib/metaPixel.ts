import { ambienteRastreado } from '../domain/rastreamento'
import { lerConsentimento } from './consentimento'

/** Pixel "Gabriell Santos — Pixel". O ID é público: vai no HTML de qualquer visitante. */
const PIXEL_ID = '555649176652808'

type Fbq = {
  (...argumentos: unknown[]): void
  callMethod?: (...argumentos: unknown[]) => void
  queue: unknown[][]
  push: Fbq
  loaded: boolean
  version: string
  disablePushState: boolean
}

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

/** Só com consentimento. Carrega o script no primeiro uso; os eventos esperam na fila até ele chegar. */
function pixel(): Fbq | null {
  if (!ambienteRastreado(import.meta.env.PROD, window.location.hostname)) return null
  if (lerConsentimento() !== 'aceito') {
    // Quem voltou atrás com o script já carregado.
    window.fbq?.('consent', 'revoke')
    return null
  }
  if (window.fbq) {
    window.fbq('consent', 'grant')
    return window.fbq
  }

  const fbq = function (...argumentos: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...argumentos)
    else fbq.queue.push(argumentos)
  } as Fbq
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  // Sem isto o pixel registraria sozinho cada troca de rota, inclusive dentro do app logado.
  fbq.disablePushState = true
  window.fbq = fbq
  window._fbq ??= fbq

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)

  // Desliga a coleta automática de cliques em botões e de metadados da página.
  fbq('set', 'autoConfig', false, PIXEL_ID)
  fbq('init', PIXEL_ID)
  return fbq
}

export function registrarVisita(): void {
  pixel()?.('track', 'PageView')
}

/** Só depois de a conta ser criada. Nenhum dado pessoal vai nos parâmetros. */
export function registrarCadastro(): void {
  const eventID = typeof window.crypto?.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  pixel()?.('track', 'CompleteRegistration', { content_name: 'Despert - teste gratis' }, { eventID })
}

/**
 * Volta do Asaas com o pagamento enviado. Não é compra confirmada (a URL pode ser aberta à mão e o
 * Asaas ainda confirma depois), por isso vai como AddPaymentInfo, e não Purchase. Sem dados pessoais.
 */
export function registrarPagamentoEnviado(): void {
  pixel()?.('track', 'AddPaymentInfo', { content_name: 'Despert - assinatura' })
}
