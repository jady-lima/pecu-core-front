import { http } from '@/services/http'
import type { Aplicacao } from '@/types/aplicacao'

export const aplicacaoService = {
  get() {
    return http.get<Aplicacao>('/aplicacao')
  },
}