export type StatusAlerta =
  | 'ABERTO'
  | 'EM_ANALISE'
  | 'RESOLVIDO'
  | 'IGNORADO'

export type SeveridadeAlerta = 'BAIXA' | 'MEDIA' | 'ALTA'

export const STATUS_ALERTA_LABEL: Record<StatusAlerta, string> = {
  ABERTO: 'Aberto',
  EM_ANALISE: 'Em análise',
  RESOLVIDO: 'Resolvido',
  IGNORADO: 'Ignorado',
}

export const STATUS_ALERTA_CLASSE: Record<StatusAlerta, string> = {
  ABERTO: 'bg-red-100 text-red-800',
  EM_ANALISE: 'bg-blue-100 text-blue-800',
  RESOLVIDO: 'bg-green-100 text-green-800',
  IGNORADO: 'bg-slate-200 text-slate-700',
}

export const STATUS_ALERTA_ATIVOS: StatusAlerta[] = ['ABERTO', 'EM_ANALISE']

export const SEVERIDADE_ALERTA_LABEL: Record<SeveridadeAlerta, string> = {
  BAIXA: 'Baixa',
  MEDIA: 'Média',
  ALTA: 'Alta',
}

export const SEVERIDADE_ALERTA_CLASSE: Record<SeveridadeAlerta, string> = {
  BAIXA: 'text-slate-600',
  MEDIA: 'text-amber-600',
  ALTA: 'text-red-600',
}

const TIPO_ALERTA_LABEL: Record<string, string> = {
  QUEDA_PESO: 'Queda de peso',
  PESAGEM_ATRASADA: 'Pesagem atrasada',
  DESEMPENHO_FORA_META: 'Desempenho fora da meta',
  VACINA_PROX_VENC: 'Vacina perto de vencer',
  VACINA_VENC: 'Vacina vencida',
  PERIODO_CARENCIA: 'Período de carência',
  CUSTO_ACIMA: 'Custo acima do limite',
  EXIGENCIA_TRANSITO_PENDENTE: 'Exigência para trânsito pendente',
}

export function descricaoTipoAlerta(codigo: string): string {
  if (TIPO_ALERTA_LABEL[codigo]) {
    return TIPO_ALERTA_LABEL[codigo]
  }

  const texto = codigo.replaceAll('_', ' ').toLowerCase()
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function alertaAtivo(alerta: { status: StatusAlerta }): boolean {
  return STATUS_ALERTA_ATIVOS.includes(alerta.status)
}

export interface Alerta {
  id: number
  tipo: string
  severidade: SeveridadeAlerta
  mensagem: string
  status: StatusAlerta
  dataCriacao: string
  dataResolucao: string | null
  resolvidoAutomaticamente: boolean
  animal: {
    id: number
    brinco: number
  }
}

export interface FiltroAlertas {
  animalId?: number
  status?: StatusAlerta
}

export interface TipoAlerta {
  codigo: string
  severidade: SeveridadeAlerta
  financeiro: boolean
  configuravel: boolean
  regraParametro: string | null
  parametroPadrao: number | null
}

export interface RegraAlerta {
  id: number
  tipo: string
  parametro: number
  ativa: boolean
  propriedadeId: number
}

export interface RegraAlertaPayload {
  propriedadeId: number
  tipo: string
  parametro: number
}

export interface RegraAlertaUpdatePayload {
  parametro: number
  ativa: boolean
}
