import { http } from '@/services/http'
import type { Animal, AnimalPayload, FichaAnimal, StatusAnimal } from '@/types/animal'

export const animalService = {
  listAll() {
    return http.get<Animal[]>('/animais')
  },

  /** Saídas do rebanho aceitas pela aplicação ativa (ex.: equinos não têm abate). */
  listSaidas() {
    return http.get<StatusAnimal[]>('/animais/saidas')
  },


  getFicha(id: number | string) {
    return http.get<FichaAnimal>(`/animais/${id}/ficha`)
  },

  create(payload: AnimalPayload) {
    return http.post<Animal>('/animais', payload)
  },

  update(id: number | string, payload: AnimalPayload) {
    return http.put<Animal>(`/animais/${id}`, payload)
  },

  updateStatus(id: number | string, status: StatusAnimal) {
    return http.put<Animal>(`/animais/${id}/status`, { status })
  },
}
