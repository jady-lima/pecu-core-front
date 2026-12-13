export type ResultadoMeta = 'ABAIXO' | 'DENTRO' | 'ACIMA'

export const RESULTADO_META_LABEL: Record<ResultadoMeta, string> = {
  ABAIXO: 'Abaixo da meta',
  DENTRO: 'Dentro da meta',
  ACIMA: 'Acima da meta',
}

export const RESULTADO_META_CLASSE: Record<ResultadoMeta, string> = {
  ABAIXO: 'bg-red-100 text-red-800',
  DENTRO: 'bg-green-100 text-green-800',
  ACIMA: 'bg-amber-100 text-amber-800',
}

export interface ComparacaoDesempenho {
  brinco: number
  fase: string
  indicador: string
  unidade: string
  indiceAtual: number
  indiceEsperado: number | null
  indiceEsperadoMaximo: number | null
  diferenca: number | null
  percentualDaMeta: number | null
  percentualAbaixoDaMeta: number | null
  abaixoDaMeta: boolean
  resultadoMeta: ResultadoMeta | null
}
