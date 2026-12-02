// Fonte única dos preços mensais (ADR-0009). Sem imports: é lida pela Edge Function
// asaas-checkout (Deno) e pelo site (web/src/domain/precos.ts). Mudou o preço, mude só aqui
// — e o teste de precos.test.ts confere se docs/produto.md e o ADR-0009 acompanham.

export const PLANOS_COBRADOS = ['solo', 'escritorio', 'corporativo'] as const

export type PlanoCobrado = (typeof PLANOS_COBRADOS)[number]

/** Preço mensal de lançamento em reais. Não há plano anual. */
export const PRECO_MENSAL: Record<PlanoCobrado, number> = {
  solo: 79.9,
  escritorio: 397.9,
  corporativo: 849.9,
}

/** Nome do plano como aparece no item do checkout. */
export const ROTULO_PLANO: Record<PlanoCobrado, string> = {
  solo: 'Solo',
  escritorio: 'Escritório',
  corporativo: 'Corporativo',
}
