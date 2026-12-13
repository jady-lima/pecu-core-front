import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { aplicacaoService } from '@/services/aplicacaoService'
import type { Aplicacao } from '@/types/aplicacao'

/**
 * Aplicação ativa do back (bovinos, equinos...), carregada uma vez de GET /aplicacao.
 * Enquanto não carrega (ou se falhar), as telas usam nomes genéricos.
 * Se o carregamento falhar, a próxima chamada tenta de novo.
 */
export const useAplicacaoStore = defineStore('aplicacao', () => {
  const aplicacao = ref<Aplicacao | null>(null)
  let carregamento: Promise<void> | null = null

  function carregarAplicacao(): Promise<void> {
    if (!carregamento) {
      carregamento = aplicacaoService
        .get()
        .then((dados) => {
          aplicacao.value = dados
          document.title = dados.nomeSistema
        })
        .catch((erro: unknown) => {
          carregamento = null
          throw erro
        })
    }

    return carregamento
  }

  /** Nome do sistema: "PecuCore", "EquiCore". */
  const nomeSistema = computed(() => aplicacao.value?.nomeSistema ?? 'AgroCore')

  /** Identificador do animal em minúsculas, para o meio das frases: "brinco", "microchip". */
  const identificador = computed(() => aplicacao.value?.nomeIdentificador ?? 'identificador')

  /** Identificador com inicial maiúscula, para rótulos e colunas: "Brinco", "Microchip". */
  const identificadorRotulo = computed(() => capitalizar(identificador.value))

  /** Nome do indicador de desempenho: "GMD", "Variação de peso". */
  const indicador = computed(() => aplicacao.value?.indicadorDesempenho ?? 'Desempenho')

  /** Unidade do indicador: "kg/dia". */
  const unidadeIndicador = computed(() => aplicacao.value?.unidadeIndicador ?? 'kg/dia')

  const escalaCondicaoCorporal = computed<EscalaCondicaoCorporal>(() =>
    ESCALAS_CONDICAO_CORPORAL[aplicacao.value?.codigo ?? ''] ?? ESCALA_PADRAO,
  )

  return {
    aplicacao,
    carregarAplicacao,
    nomeSistema,
    identificador,
    identificadorRotulo,
    indicador,
    unidadeIndicador,
    escalaCondicaoCorporal,
  }
})

export interface EscalaCondicaoCorporal {
  minimo: number
  maximo: number
  passo: number
}

const ESCALA_PADRAO: EscalaCondicaoCorporal = { minimo: 1, maximo: 5, passo: 0.5 }

const ESCALAS_CONDICAO_CORPORAL: Record<string, EscalaCondicaoCorporal> = {
  BOVINOS: ESCALA_PADRAO,
  EQUINOS: { minimo: 1, maximo: 9, passo: 0.5 },
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}