import { http } from '@/services/http'
import type { ComparacaoDesempenho } from '@/types/desempenho'

export const desempenhoService = {
  comparar(brinco: number) {
    return http.get<ComparacaoDesempenho>(`/desempenho/animal/${brinco}/comparacao`)
  },
}
