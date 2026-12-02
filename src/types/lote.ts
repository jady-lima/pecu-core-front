/** Código da fase do lote. As fases válidas vêm do back (GET /lotes/fases) e mudam conforme a aplicação. */
export type FinalidadeLote = string

export interface FaseLote {
  codigo: FinalidadeLote
  descricao: string
  /** Meta padrão da aplicação para a fase (ex.: NRC 2007 nos equinos); nulos quando não há. */
  metaPadraoMinima: number | null
  metaPadraoMaxima: number | null
}

export interface Lote {
  id: number
  numero: number
  finalidade: FinalidadeLote
  capacidade: number
  dataCriacao: string
  propriedadeId: number
  /** Meta própria do lote: mínimo, máximo ou os dois; nulos quando o lote usa a meta da fase. */
  metaDesempenho: number | null
  metaDesempenhoMaxima: number | null
}

export interface LotePayload {
  numero: number
  finalidade: FinalidadeLote
  capacidade: number
  dataCriacao: string
  propriedadeId: number
}

export interface LoteMetaDesempenhoPayload {
  metaDesempenho: number | null
  metaDesempenhoMaxima: number | null
}