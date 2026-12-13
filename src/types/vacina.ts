export interface Vacina {
  id: number
  nome: string
  fabricante: string
  carenciaDias: number
  intervaloDoseDias: number | null
  exigidaParaTransito: boolean
}

export interface VacinaPayload {
  nome: string
  fabricante: string
  carenciaDias: number
  intervaloDoseDias: number | null
  exigidaParaTransito: boolean
}
