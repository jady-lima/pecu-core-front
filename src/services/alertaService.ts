import { http } from '@/services/http'
import type {
  Alerta,
  FiltroAlertas,
  RegraAlerta,
  RegraAlertaPayload,
  RegraAlertaUpdatePayload,
  StatusAlerta,
  TipoAlerta,
} from '@/types/alerta'

function montarQuery(filtros: FiltroAlertas): string {
  const parametros = new URLSearchParams()

  if (filtros.animalId !== undefined) {
    parametros.set('animalId', String(filtros.animalId))
  }

  if (filtros.status !== undefined) {
    parametros.set('status', filtros.status)
  }

  const query = parametros.toString()
  return query ? `?${query}` : ''
}

export const alertaService = {
  listarAlertas(filtros: FiltroAlertas = {}) {
    return http.get<Alerta[]>(`/alertas${montarQuery(filtros)}`)
  },

  listarTipos() {
    return http.get<TipoAlerta[]>('/alertas/tipos')
  },

  atualizarStatusAlerta(id: number, status: StatusAlerta) {
    return http.put<Alerta>(`/alertas/${id}/status`, { status })
  },

  listarRegras(propriedadeId: number | string) {
    return http.get<RegraAlerta[]>(`/regras-alerta?propriedadeId=${propriedadeId}`)
  },

  criarRegra(payload: RegraAlertaPayload) {
    return http.post<RegraAlerta>('/regras-alerta', payload)
  },

  atualizarRegra(id: number, payload: RegraAlertaUpdatePayload) {
    return http.put<RegraAlerta>(`/regras-alerta/${id}`, payload)
  },
}
