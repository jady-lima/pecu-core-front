<template>
  <PageLayout
    titulo="Alertas"
    subtitulo="Gestão"
  >
    <section class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="opcao in FILTROS_STATUS"
          :key="opcao.valor"
          type="button"
          @click="filtroStatus = opcao.valor"
          class="rounded-full px-3 py-1 text-sm font-medium transition"
          :class="filtroStatus === opcao.valor ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100'"
        >
          {{ opcao.texto }}
          <span class="ml-1 text-xs opacity-75">{{ contagem(opcao.valor) }}</span>
        </button>
      </div>

      <div class="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
        <select
          v-model="filtroTipo"
          aria-label="Filtrar alertas por tipo"
          class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm sm:w-56"
        >
          <option value="">Todos os tipos</option>
          <option
            v-for="tipo in tiposPresentes"
            :key="tipo"
            :value="tipo"
          >
            {{ descricaoTipoAlerta(tipo) }}
          </option>
        </select>

        <input
          v-model="buscaAnimal"
          type="search"
          inputmode="numeric"
          :placeholder="`Buscar por ${aplicacao.identificador}`"
          :aria-label="`Buscar alerta por ${aplicacao.identificador}`"
          class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm sm:w-56"
        />
      </div>
    </section>

    <p v-if="erro" class="text-sm text-red-600">
      {{ erro }}
    </p>

    <p v-if="sucesso" class="text-sm text-green-700">
      {{ sucesso }}
    </p>

    <p v-if="loading" class="text-slate-500">
      Carregando alertas...
    </p>

    <div
      v-else-if="alertasFiltrados.length > 0"
      class="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
    >
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-100 text-slate-600">
          <tr>
            <th class="px-4 py-3 font-medium">Criado em</th>
            <th class="px-4 py-3 font-medium">Tipo</th>
            <th class="px-4 py-3 font-medium">Severidade</th>
            <th class="px-4 py-3 font-medium">Animal</th>
            <th class="px-4 py-3 font-medium">Mensagem</th>
            <th class="px-4 py-3 font-medium">Status</th>
            <th class="px-4 py-3 font-medium">Ações</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-200">
          <tr v-for="alerta in alertasFiltrados" :key="alerta.id" class="align-top">
            <td class="whitespace-nowrap px-4 py-3 text-slate-700">
              {{ formatarDataHora(alerta.dataCriacao) }}
            </td>

            <td class="px-4 py-3 font-medium text-slate-900">
              {{ descricaoTipoAlerta(alerta.tipo) }}
            </td>

            <td class="px-4 py-3 text-xs font-bold" :class="SEVERIDADE_ALERTA_CLASSE[alerta.severidade]">
              {{ SEVERIDADE_ALERTA_LABEL[alerta.severidade] ?? alerta.severidade }}
            </td>

            <td class="whitespace-nowrap px-4 py-3">
              <RouterLink
                :to="{ name: 'animais-ficha', params: { id: alerta.animal.id } }"
                class="text-blue-700 hover:underline"
              >
                {{ aplicacao.identificadorRotulo }} {{ alerta.animal.brinco }}
              </RouterLink>
            </td>

            <td class="px-4 py-3 text-slate-600">
              <p class="max-w-md">{{ alerta.mensagem }}</p>
            </td>

            <td class="whitespace-nowrap px-4 py-3">
              <span
                class="rounded-full px-2 py-0.5 text-xs font-medium"
                :class="STATUS_ALERTA_CLASSE[alerta.status]"
              >
                {{ STATUS_ALERTA_LABEL[alerta.status] }}
              </span>

              <p v-if="alerta.dataResolucao" class="mt-1 text-xs text-slate-500">
                {{ alerta.resolvidoAutomaticamente ? 'Resolvido automaticamente' : 'Encerrado' }}
                em {{ formatarDataHora(alerta.dataResolucao) }}
              </p>
            </td>

            <td class="px-4 py-3">
              <div v-if="alertaAtivo(alerta)" class="flex flex-wrap gap-2">
                <button
                  v-if="alerta.status === 'ABERTO'"
                  type="button"
                  :disabled="atualizandoId === alerta.id"
                  @click="alterarStatus(alerta, 'EM_ANALISE')"
                  class="whitespace-nowrap rounded-md bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 hover:bg-blue-200 disabled:opacity-60"
                >
                  Em análise
                </button>

                <button
                  type="button"
                  :disabled="atualizandoId === alerta.id"
                  @click="alterarStatus(alerta, 'RESOLVIDO')"
                  class="rounded-md bg-green-100 px-3 py-1 text-xs font-medium text-green-800 hover:bg-green-200 disabled:opacity-60"
                >
                  Resolver
                </button>

                <button
                  type="button"
                  :disabled="atualizandoId === alerta.id"
                  @click="alterarStatus(alerta, 'IGNORADO')"
                  class="rounded-md bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300 disabled:opacity-60"
                >
                  Ignorar
                </button>
              </div>

              <span v-else class="text-xs text-slate-400">-</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else-if="alertas.length > 0" class="text-slate-500">
      Nenhum alerta encontrado com os filtros selecionados.
    </p>

    <p v-else class="text-slate-500">
      Nenhum alerta registrado.
    </p>

    <p class="text-xs text-slate-500">
      Os alertas são gerados automaticamente pelo sistema. Alguns são encerrados sozinhos quando a situação deixa de existir.
    </p>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PageLayout from '@/components/PageLayout.vue'
import { useAplicacaoStore } from '@/stores/aplicacao'
import { alertaService } from '@/services/alertaService'
import { getApiErrorMessage } from '@/utils/apiErrors'
import { formatarDataHora } from '@/utils/formatters'
import {
  SEVERIDADE_ALERTA_CLASSE,
  SEVERIDADE_ALERTA_LABEL,
  STATUS_ALERTA_CLASSE,
  STATUS_ALERTA_LABEL,
  alertaAtivo,
  descricaoTipoAlerta,
  type Alerta,
  type StatusAlerta,
} from '@/types/alerta'

type FiltroStatus = 'ATIVOS' | 'TODOS' | StatusAlerta

const FILTROS_STATUS: { valor: FiltroStatus; texto: string }[] = [
  { valor: 'ATIVOS', texto: 'Ativos' },
  { valor: 'ABERTO', texto: 'Abertos' },
  { valor: 'EM_ANALISE', texto: 'Em análise' },
  { valor: 'RESOLVIDO', texto: 'Resolvidos' },
  { valor: 'IGNORADO', texto: 'Ignorados' },
  { valor: 'TODOS', texto: 'Todos' },
]

const aplicacao = useAplicacaoStore()

const alertas = ref<Alerta[]>([])
const loading = ref(true)
const erro = ref('')
const sucesso = ref('')
const atualizandoId = ref<number | null>(null)

const filtroStatus = ref<FiltroStatus>('ATIVOS')
const filtroTipo = ref('')
const buscaAnimal = ref('')

function atendeStatus(alerta: Alerta, filtro: FiltroStatus): boolean {
  if (filtro === 'TODOS') return true
  if (filtro === 'ATIVOS') return alertaAtivo(alerta)
  return alerta.status === filtro
}

function contagem(filtro: FiltroStatus): number {
  return alertas.value.filter((alerta) => atendeStatus(alerta, filtro)).length
}

const tiposPresentes = computed(() =>
  [...new Set(alertas.value.map((alerta) => alerta.tipo))].sort((a, b) =>
    descricaoTipoAlerta(a).localeCompare(descricaoTipoAlerta(b)),
  ),
)

const alertasFiltrados = computed(() => {
  const termo = buscaAnimal.value.replace(/\D/g, '')

  return alertas.value
    .filter((alerta) => atendeStatus(alerta, filtroStatus.value))
    .filter((alerta) => !filtroTipo.value || alerta.tipo === filtroTipo.value)
    .filter((alerta) => !termo || String(alerta.animal.brinco).includes(termo))
})

async function carregarAlertas() {
  alertas.value = await alertaService.listarAlertas()
}

async function alterarStatus(alerta: Alerta, status: StatusAlerta) {
  erro.value = ''
  sucesso.value = ''
  atualizandoId.value = alerta.id

  try {
    const atualizado = await alertaService.atualizarStatusAlerta(alerta.id, status)
    const indice = alertas.value.findIndex((item) => item.id === alerta.id)

    if (indice !== -1) {
      alertas.value[indice] = atualizado
    }

    sucesso.value = `Alerta marcado como ${STATUS_ALERTA_LABEL[status].toLowerCase()}.`
  } catch (err) {
    console.error('Falha ao atualizar o status do alerta', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível atualizar o status do alerta.')
  } finally {
    atualizandoId.value = null
  }
}

onMounted(async () => {
  try {
    await carregarAlertas()
  } catch (err) {
    console.error('Falha ao carregar alertas', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível carregar os alertas.')
  } finally {
    loading.value = false
  }
})
</script>
