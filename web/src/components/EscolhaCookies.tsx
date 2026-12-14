import { definirConsentimento } from '../lib/consentimento'
import { botaoPequeno } from './ui'

/** Aceitar e recusar com o mesmo destaque. */
export default function EscolhaCookies() {
  return (
    <div className="flex gap-2">
      <button type="button" className={botaoPequeno} onClick={() => definirConsentimento('recusado')}>
        Recusar
      </button>
      <button type="button" className={botaoPequeno} onClick={() => definirConsentimento('aceito')}>
        Aceitar
      </button>
    </div>
  )
}
