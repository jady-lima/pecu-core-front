export interface Vacina {
  id: number
  nome: string
  fabricante: string
  carenciaDias: number
  intervaloDoseDias: number | null
  /** Exigida em dia para o trânsito e a venda (ex.: exame de AIE), nas aplicações que fazem essa exigência. */
  exigidaParaTransito: boolean
}

export interface VacinaPayload {
  nome: string
  fabricante: string
  carenciaDias: number
  intervaloDoseDias: number | null
  exigidaParaTransito: boolean
}