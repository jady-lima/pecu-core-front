export interface Propriedade {
  id: number
  nome: string
  localizacao: string
  frequenciaPesagemDias: number | null
  usuarioId: number | null
}

export interface NovaPropriedadePayload {
  nome: string
  localizacao: string
  frequenciaPesagemDias: number | null
  usuarioId?: number
}

export interface AtualizarPropriedadePayload {
  nome: string
  localizacao: string
  frequenciaPesagemDias: number | null
}

export interface LoteDestino {
  loteId: number
  numero: number
  vagas: number
}

export interface SugestaoReagrupamento {
  animalId: number
  brinco: number
  idadeMeses: number | null
  loteAtualId: number
  numeroLoteAtual: number
  faseAtual: string
  faseSugerida: string
  lotesDestino: LoteDestino[]
}
