/** Chave que o supabase-js usa para guardar a sessão: `sb-<projeto>-auth-token` (sem o sufixo do PKCE). */
export const PADRAO_CHAVE_DE_SESSAO = /^sb-.+-auth-token$/

/**
 * Há sessão guardada neste aparelho? Permite mostrar a landing de imediato ao visitante novo,
 * em vez de uma tela em branco enquanto o Supabase confirma que ele não está logado.
 * É só uma dica de interface: quem decide o acesso continua sendo a sessão real.
 */
export function temSessaoGuardada(armazenamento: Pick<Storage, 'length' | 'key'>): boolean {
  try {
    for (let i = 0; i < armazenamento.length; i++) {
      const chave = armazenamento.key(i)
      if (chave && PADRAO_CHAVE_DE_SESSAO.test(chave)) return true
    }
  } catch {
    // Armazenamento bloqueado pelo navegador: tratar como visitante.
  }
  return false
}

/** `temSessaoGuardada` sobre o `localStorage`, que em alguns contextos lança erro só de ser acessado. */
export function sessaoGuardadaNesteAparelho(): boolean {
  try {
    return temSessaoGuardada(localStorage)
  } catch {
    return false
  }
}
