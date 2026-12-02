<template>
  <PageLayout
    titulo="Metas de desempenho"
    subtitulo="Catálogos"
  >
      <p
        v-if="!loading && fasesSemMeta > 0"
        class="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200"
      >
        {{ fasesSemMeta }} fase(s) sem meta cadastrada nem meta padrão. Animais em lotes dessas fases só são comparados no Desempenho se o lote tiver meta própria.
      </p>

      <p v-if="erro" class="text-sm text-red-600">
        {{ erro }}
      </p>

      <p v-if="sucesso" class="text-sm text-green-700">
        {{ sucesso }}
      </p>

      <section>
      <p v-if="loading" class="text-slate-500">
        Carregando...
      </p>

      <div
        v-else
        class="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
      >
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-100 text-slate-600">
            <tr>
              <th class="px-4 py-3 font-medium">Fase</th>
              <th class="px-4 py-3 font-medium">Meta padrão da aplicação</th>
              <th class="px-4 py-3 font-medium">Meta cadastrada ({{ aplicacao.indicador }})</th>
              <th class="px-4 py-3 font-medium">Situação</th>
              <th class="px-4 py-3 font-medium">Ações</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-200">
            <tr
              v-for="fase in fasesLote.fases"
              :key="fase.codigo"
              :class="editandoFase === fase.codigo ? 'bg-amber-50' : ''"
            >
              <td class="px-4 py-3 font-medium text-slate-900">
                {{ fase.descricao }}
              </td>

              <td class="whitespace-nowrap px-4 py-3 text-slate-700">
                {{ formatarMeta(metaPadrao(fase), aplicacao.unidadeIndicador) }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                <span v-if="metaPorFase.get(fase.codigo) && editandoFase !== fase.codigo" class="whitespace-nowrap">
                  {{ formatarMeta(metaPorFase.get(fase.codigo)!, aplicacao.unidadeIndicador) }}
                </span>

                <form
                  v-else
                  class="flex flex-wrap items-center gap-2"
                  @submit.prevent="salvarMeta(fase.codigo)"
                >
                  <input
                    v-model.number="minimos[fase.codigo]"
                    type="number"
                    step="0.001"
                    placeholder="Mínimo"
                    aria-label="Mínimo"
                    class="w-28 rounded-md border border-slate-300 px-3 py-1.5"
                    required
                  />

                  <span class="text-slate-500">a</span>

                  <input
                    v-model.number="maximos[fase.codigo]"
                    type="number"
                    step="0.001"
                    placeholder="Máximo (opcional)"
                    aria-label="Máximo"
                    class="w-36 rounded-md border border-slate-300 px-3 py-1.5"
                  />

                  <span class="text-slate-500">{{ aplicacao.unidadeIndicador }}</span>

                  <button
                    type="submit"
                    :disabled="salvandoFase !== null"
                    class="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
                  >
                    {{ salvandoFase === fase.codigo ? 'Salvando...' : editandoFase === fase.codigo ? 'Salvar' : 'Cadastrar' }}
                  </button>

                  <button
                    v-if="editandoFase === fase.codigo"
                    type="button"
                    @click="cancelarEdicao"
                    class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                  >
                    Cancelar
                  </button>
                </form>
              </td>

              <td class="px-4 py-3">
                <span
                  v-if="metaPorFase.get(fase.codigo)"
                  class="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800"
                >
                  Cadastrada
                </span>

                <span
                  v-else-if="temMeta(metaPadrao(fase))"
                  class="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800"
                >
                  Usa a meta padrão
                </span>

                <span
                  v-else
                  class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
                >
                  Sem meta
                </span>
              </td>

              <td class="px-4 py-3">
                <div v-if="metaPorFase.get(fase.codigo) && editandoFase !== fase.codigo" class="flex gap-2">
                  <button
                    type="button"
                    @click="editarMeta(fase.codigo)"
                    class="rounded-md bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    @click="excluirMeta(fase.codigo)"
                    class="rounded-md bg-red-100 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-200"
                  >
                    Excluir
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="mt-3 text-xs text-slate-500">
        A meta cadastrada substitui a meta padrão da aplicação em todos os lotes da fase que não têm meta própria.
        Excluir a meta cadastrada faz esses lotes voltarem a usar a meta padrão, quando houver.
      </p>
      </section>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import PageLayout from '@/components/PageLayout.vue'
import { metaDesempenhoService } from '@/services/metaDesempenhoService'
import { getApiErrorMessage } from '@/utils/apiErrors'
import { formatarMeta, temMeta, type FaixaMeta } from '@/utils/meta'
import { useAplicacaoStore } from '@/stores/aplicacao'
import { useFasesLoteStore } from '@/stores/fasesLote'
import type { FaseLote, FinalidadeLote } from '@/types/lote'
import type { MetaDesempenho } from '@/types/metaDesempenho'

const aplicacao = useAplicacaoStore()
const fasesLote = useFasesLoteStore()

const metas = ref<MetaDesempenho[]>([])
const minimos = reactive<Partial<Record<FinalidadeLote, number | ''>>>({})
const maximos = reactive<Partial<Record<FinalidadeLote, number | ''>>>({})
const loading = ref(true)
const salvandoFase = ref<FinalidadeLote | null>(null)
const editandoFase = ref<FinalidadeLote | null>(null)
const erro = ref('')
const sucesso = ref('')

const metaPorFase = computed(() => new Map(metas.value.map((meta) => [meta.fase, meta])))

function metaPadrao(fase: FaseLote): FaixaMeta {
  return { minimo: fase.metaPadraoMinima, maximo: fase.metaPadraoMaxima }
}

const fasesSemMeta = computed(
  () => fasesLote.fases.filter((fase) => !metaPorFase.value.has(fase.codigo) && !temMeta(metaPadrao(fase))).length,
)

async function carregarMetas() {
  metas.value = await metaDesempenhoService.listAll()
}

function limparValores(fase: FinalidadeLote) {
  delete minimos[fase]
  delete maximos[fase]
}

async function salvarMeta(fase: FinalidadeLote) {
  erro.value = ''
  sucesso.value = ''

  const minimo = minimos[fase]
  const maximoInformado = maximos[fase]
  const maximo = typeof maximoInformado === 'number' ? maximoInformado : null

  if (typeof minimo !== 'number') {
    erro.value = `Informe o mínimo para ${fasesLote.descricaoFase(fase)}.`
    return
  }

  if (maximo !== null && minimo > maximo) {
    erro.value = `O mínimo não pode ser maior que o máximo em ${fasesLote.descricaoFase(fase)}.`
    return
  }

  const metaExistente = metaPorFase.value.get(fase)

  salvandoFase.value = fase

  try {
    if (metaExistente) {
      await metaDesempenhoService.update(metaExistente.id, { fase, minimo, maximo })
      sucesso.value = `Meta de ${fasesLote.descricaoFase(fase)} atualizada com sucesso.`
    } else {
      await metaDesempenhoService.create({ fase, minimo, maximo })
      sucesso.value = `Meta de ${fasesLote.descricaoFase(fase)} cadastrada com sucesso.`
    }

    await carregarMetas()
    limparValores(fase)
    editandoFase.value = null
  } catch (err) {
    console.error('Falha ao salvar meta de desempenho', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível salvar a meta.')
  } finally {
    salvandoFase.value = null
  }
}

function editarMeta(fase: FinalidadeLote) {
  if (editandoFase.value !== null) {
    limparValores(editandoFase.value)
  }

  const meta = metaPorFase.value.get(fase)

  editandoFase.value = fase
  minimos[fase] = meta?.minimo ?? ''
  maximos[fase] = meta?.maximo ?? ''
  erro.value = ''
  sucesso.value = ''
}

function cancelarEdicao() {
  if (editandoFase.value !== null) {
    limparValores(editandoFase.value)
  }

  editandoFase.value = null
  erro.value = ''
}

async function excluirMeta(fase: FinalidadeLote) {
  const meta = metaPorFase.value.get(fase)

  if (!meta) {
    return
  }

  if (!confirm(`Excluir a meta cadastrada de ${fasesLote.descricaoFase(fase)}? Os lotes dessa fase sem meta própria voltam a usar a meta padrão da aplicação, quando houver.`)) {
    return
  }

  erro.value = ''
  sucesso.value = ''

  try {
    await metaDesempenhoService.remove(meta.id)
    await carregarMetas()
    sucesso.value = `Meta de ${fasesLote.descricaoFase(fase)} excluída com sucesso.`
  } catch (err) {
    console.error('Falha ao excluir meta de desempenho', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível excluir a meta.')
  }
}

onMounted(async () => {
  try {
    await Promise.all([carregarMetas(), fasesLote.carregarFases()])
  } catch (err) {
    console.error('Falha ao carregar metas de desempenho', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível carregar as metas.')
  } finally {
    loading.value = false
  }
})
</script>