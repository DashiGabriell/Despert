import type { Etapa } from '../../domain/planos'

/** Texto e cor do selo de cada etapa da organização no painel dev. */
export const ROTULO_ETAPA: Record<Etapa, [string, string]> = {
  teste: ['Em teste', 'ds-badge-coin'],
  ativa: ['Ativa', 'ds-badge-success'],
  aviso: ['Carência: aviso', 'ds-badge-warning'],
  leitura: ['Carência: somente leitura', 'ds-badge-destructive'],
  suspensa: ['Suspensa', 'ds-badge-secondary'],
}
