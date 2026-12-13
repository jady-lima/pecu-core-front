<template>
  <PageLayout
    :titulo="propriedade ? `Reagrupamento - ${propriedade.nome}` : 'Reagrupamento'"
    subtitulo="Gestão"
    :voltar-para="{ name: 'propriedades' }"
  >
    <p class="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600">
      Animais ativos cuja fase, pela idade, não combina mais com a fase do lote atual. Mova cada um para um lote da fase sugerida que ainda tenha vaga.
    </p>

    <p v-if="erro" class="text-sm text-red-600">
      {{ erro }}
    </p>

    <p v-if="sucesso" class="text-sm text-green-700">
      {{ sucesso }}
    </p>

    <p v-if="loading" class="text-slate-500">
      Carregando sugestões...
    </p>

    <div
      v-else-if="sugestoes.length > 0"
      class="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
    >
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-100 text-slate-600">
          <tr>
            <th class="px-4 py-3 font-medium">{{ aplicacao.identificadorRotulo }}</th>
            <th class="px-4 py-3 font-medium">Idade</th>
            <th class="px-4 py-3 font-medium">Lote atual</th>
            <th class="px-4 py-3 font-medium">Fase sugerida</th>
            <th class="px-4 py-3 font-medium">Mover para</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-200">
          <tr v-for="sugestao in sugestoes" :key="sugestao.animalId" class="align-top">
            <td class="px-4 py-3">
              <RouterLink
                :to="{ name: 'animais-ficha', params: { id: sugestao.animalId } }"
                class="font-medium text-blue-700 hover:underline"
              >
                {{ sugestao.brinco }}
              </RouterLink>
            </td>

            <td class="whitespace-nowrap px-4 py-3 text-slate-700">
              {{ formatarIdade(sugestao.idadeMeses) }}
            </td>

            <td class="whitespace-nowrap px-4 py-3 text-slate-700">
              Lote {{ sugestao.numeroLoteAtual }}
              <span class="text-xs text-slate-500">- {{ fasesLote.descricaoFase(sugestao.faseAtual) }}</span>
            </td>

            <td class="whitespace-nowrap px-4 py-3">
              <span class="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                {{ fasesLote.descricaoFase(sugestao.faseSugerida) }}
              </span>
            </td>

            <td class="px-4 py-3">
              <div v-if="sugestao.lotesDestino.length > 0" class="flex flex-wrap items-center gap-2">
                <select
                  v-model="destinoPorAnimal[sugestao.animalId]"
                  :aria-label="`Lote de destino do animal ${sugestao.brinco}`"
                  class="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm"
                >
                  <option
                    v-for="destino in sugestao.lotesDestino"
                    :key="destino.loteId"
                    :value="destino.loteId"
                  >
                    Lote {{ destino.numero }} ({{ destino.vagas }} vaga{{ destino.vagas === 1 ? '' : 's' }})
                  </option>
                </select>

                <button
                  type="button"
                  :disabled="movendoId !== null || !destinoPorAnimal[sugestao.animalId]"
                  @click="mover(sugestao)"
                  class="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-60"
                >
                  {{ movendoId === sugestao.animalId ? 'Movendo...' : 'Mover' }}
                </button>
              </div>

              <p v-else class="text-xs text-amber-700">
                Nenhum lote de {{ fasesLote.descricaoFase(sugestao.faseSugerida) }} com vaga nesta propriedade. Cadastre um lote dessa fase em Lotes.
              </p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else-if="!erro" class="text-slate-500">
      Nenhum animal precisa mudar de lote nesta propriedade.
    </p>
  </PageLayout>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageLayout from '@/components/PageLayout.vue'
import { useAplicacaoStore } from '@/stores/aplicacao'
import { useFasesLoteStore } from '@/stores/fasesLote'
import { animalService } from '@/services/animalService'
import { propriedadeService } from '@/services/propriedadeService'
import { getApiErrorMessage } from '@/utils/apiErrors'
import { dataHojeIso } from '@/utils/formatters'
import type { Propriedade, SugestaoReagrupamento } from '@/types/propriedade'

const route = useRoute()
const aplicacao = useAplicacaoStore()
const fasesLote = useFasesLoteStore()
const propriedadeId = Number(route.params.id)

const propriedade = ref<Propriedade | null>(null)
const sugestoes = ref<SugestaoReagrupamento[]>([])
const destinoPorAnimal = ref<Record<number, number | undefined>>({})

const loading = ref(true)
const movendoId = ref<number | null>(null)
const erro = ref('')
const sucesso = ref('')

function formatarIdade(meses: number | null): string {
  if (meses === null) return '-'
  if (meses < 24) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`

  const anos = Math.floor(meses / 12)
  const resto = meses % 12

  return `${anos} anos${resto > 0 ? ` e ${resto} ${resto === 1 ? 'mês' : 'meses'}` : ''}`
}

async function carregarSugestoes() {
  sugestoes.value = await propriedadeService.listSugestoesReagrupamento(propriedadeId)
  destinoPorAnimal.value = Object.fromEntries(
    sugestoes.value.map((sugestao) => [sugestao.animalId, sugestao.lotesDestino[0]?.loteId]),
  )
}

async function mover(sugestao: SugestaoReagrupamento) {
  const destinoId = destinoPorAnimal.value[sugestao.animalId]
  const destino = sugestao.lotesDestino.find((lote) => lote.loteId === destinoId)

  if (!destino) {
    return
  }

  if (!confirm(`Mover o animal ${sugestao.brinco} do Lote ${sugestao.numeroLoteAtual} para o Lote ${destino.numero}?`)) {
    return
  }

  erro.value = ''
  sucesso.value = ''
  movendoId.value = sugestao.animalId

  try {
    const animal = await animalService.getById(sugestao.animalId)

    await animalService.update(animal.id, {
      brinco: animal.brinco,
      dataNascimento: animal.dataNascimento,
      pesoAtual: animal.pesoAtual,
      sexo: animal.sexo,
      loteId: destino.loteId,
      dataPrimeiraPesagem: dataHojeIso(),
    })

    await carregarSugestoes()
    sucesso.value = `Animal ${sugestao.brinco} movido para o Lote ${destino.numero}.`
  } catch (err) {
    console.error('Falha ao mover animal de lote', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível mover o animal de lote.')
  } finally {
    movendoId.value = null
  }
}

onMounted(async () => {
  fasesLote.carregarFases().catch((err) => console.error('Falha ao carregar as fases do lote', err))

  try {
    const [dadosPropriedade] = await Promise.all([
      propriedadeService.getById(propriedadeId),
      carregarSugestoes(),
    ])

    propriedade.value = dadosPropriedade
  } catch (err) {
    console.error('Falha ao carregar sugestões de reagrupamento', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível carregar as sugestões de reagrupamento.')
  } finally {
    loading.value = false
  }
})
</script>
