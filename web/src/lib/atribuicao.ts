import { atribuicaoDaUrl } from '../domain/rastreamento'

const CHAVE = 'despert_attribution'

/** Vale o primeiro acesso: uma visita posterior não troca a campanha de origem. */
export function guardarAtribuicao(): void {
  try {
    if (localStorage.getItem(CHAVE)) return
    const origem = atribuicaoDaUrl(window.location.href, new Date())
    if (origem) localStorage.setItem(CHAVE, JSON.stringify(origem))
  } catch {
    // armazenamento bloqueado: o cadastro segue sem a origem
  }
}

export function lerAtribuicao(): Record<string, string> | null {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Record<string, string> | null
  } catch {
    return null
  }
}
