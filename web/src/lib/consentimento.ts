import { useSyncExternalStore } from 'react'

/** Escolha do visitante sobre os cookies de anúncios. `null` enquanto ele não escolhe. */
export type Consentimento = 'aceito' | 'recusado' | null

const CHAVE = 'despert:cookies'
const ouvintes = new Set<() => void>()
/** Vale quando o armazenamento está bloqueado: a escolha dura até a página fechar. */
let memoria: Consentimento = null

export function lerConsentimento(): Consentimento {
  try {
    const salvo = localStorage.getItem(CHAVE)
    return salvo === 'aceito' || salvo === 'recusado' ? salvo : null
  } catch {
    return memoria
  }
}

export function definirConsentimento(escolha: 'aceito' | 'recusado'): void {
  memoria = escolha
  try {
    localStorage.setItem(CHAVE, escolha)
  } catch {
    // armazenamento bloqueado: fica só em memória
  }
  ouvintes.forEach((avisar) => avisar())
}

function assinar(avisar: () => void): () => void {
  ouvintes.add(avisar)
  return () => ouvintes.delete(avisar)
}

export function useConsentimento(): Consentimento {
  return useSyncExternalStore(assinar, lerConsentimento, () => null)
}
