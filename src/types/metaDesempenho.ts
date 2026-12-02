import type { FinalidadeLote } from '@/types/lote'

/** Meta cadastrada para uma fase (GET /metas-desempenho). O mínimo é obrigatório; o máximo, opcional. */
export interface MetaDesempenho {
  id: number
  fase: FinalidadeLote
  minimo: number
  maximo: number | null
}

export interface MetaDesempenhoPayload {
  fase: FinalidadeLote
  minimo: number
  maximo: number | null
}