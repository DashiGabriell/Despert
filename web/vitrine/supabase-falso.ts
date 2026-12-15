/**
 * Substitui `src/lib/supabase.ts` na vitrine: responde às consultas do app com os dados de
 * exemplo de `dados.ts`. Nada sai do navegador; gravações são aceitas e ignoradas.
 */
import { RPC, TABELAS } from './dados'

type Linha = Record<string, unknown>
type Resposta = { data: unknown; error: null; count?: number }

class Consulta implements PromiseLike<Resposta> {
  private linhas: Linha[]
  private modo: 'lista' | 'uma' | 'talvez' = 'lista'
  private escrita = false

  constructor(tabela: string) {
    this.linhas = [...((TABELAS[tabela] as Linha[] | undefined) ?? [])]
  }
  select() {
    return this
  }
  insert(dados: Linha | Linha[]) {
    this.escrita = true
    this.linhas = Array.isArray(dados) ? dados : [dados]
    return this
  }
  update() {
    this.escrita = true
    return this
  }
  upsert() {
    this.escrita = true
    return this
  }
  delete() {
    this.escrita = true
    return this
  }
  eq(coluna: string, valor: unknown) {
    if (!this.escrita) this.linhas = this.linhas.filter((l) => l[coluna] === valor)
    return this
  }
  neq(coluna: string, valor: unknown) {
    this.linhas = this.linhas.filter((l) => l[coluna] !== valor)
    return this
  }
  in(coluna: string, valores: unknown[]) {
    this.linhas = this.linhas.filter((l) => valores.includes(l[coluna]))
    return this
  }
  is(coluna: string, valor: unknown) {
    this.linhas = this.linhas.filter((l) => (l[coluna] ?? null) === valor)
    return this
  }
  gte(coluna: string, valor: string) {
    this.linhas = this.linhas.filter((l) => String(l[coluna] ?? '') >= valor)
    return this
  }
  lt(coluna: string, valor: string) {
    this.linhas = this.linhas.filter((l) => String(l[coluna] ?? '') < valor)
    return this
  }
  order() {
    return this
  }
  limit(n: number) {
    this.linhas = this.linhas.slice(0, n)
    return this
  }
  single() {
    this.modo = 'uma'
    return this
  }
  maybeSingle() {
    this.modo = 'talvez'
    return this
  }
  then<A = Resposta, B = never>(
    ok?: ((valor: Resposta) => A | PromiseLike<A>) | null,
    falha?: ((motivo: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    const data = this.modo === 'lista' ? this.linhas : (this.linhas[0] ?? null)
    return Promise.resolve({ data, error: null, count: this.linhas.length }).then(ok, falha)
  }
}

const canal = {
  on() {
    return canal
  },
  subscribe() {
    return canal
  },
}

export const supabase = {
  from: (tabela: string) => new Consulta(tabela),
  rpc: (nome: string) => Promise.resolve({ data: RPC[nome] ?? null, error: null }),
  channel: () => canal,
  removeChannel: () => Promise.resolve('ok'),
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signOut: () => Promise.resolve({ error: null }),
  },
  functions: { invoke: () => Promise.resolve({ data: null, error: null }) },
}

export const supabaseConfigurado = true
export const ausenciaConfiguracao: string | null = null
