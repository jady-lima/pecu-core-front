<template>
  <PageLayout
    titulo="Lotes"
    subtitulo="Cadastros"
  >
      <div
        v-if="!podeEditar"
        class="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600"
      >
        Lotes das propriedades em que você está vinculado como veterinário. Somente consulta.
        <p v-if="erro" class="mt-2 text-red-600">{{ erro }}</p>
      </div>

      <form
        v-if="podeEditar"
        @submit.prevent="salvarLote"
        class="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <h3 class="mb-4 text-lg font-semibold text-slate-900">
          {{ editandoId ? 'Editar lote' : 'Cadastrar lote' }}
        </h3>

        <div class="grid gap-4 md:grid-cols-2">

          <div class="md:col-span-2">
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Propriedade
            </label>

            <select
              v-model="propriedadeId"
              class="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
              required
            >
              <option :value="null" disabled>
                Selecione a propriedade
              </option>

              <option
                v-for="propriedade in propriedades"
                :key="propriedade.id"
                :value="propriedade.id"
              >
                {{ descricaoPropriedade(propriedade) }}
              </option>
            </select>

            <p
              v-if="!loading && propriedades.length === 0"
              class="mt-1 text-xs text-amber-700"
            >
              Nenhuma propriedade cadastrada. Cadastre uma em Propriedades antes de criar lotes.
            </p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Número
            </label>

            <input
              v-model.number="numero"
              type="number"
              min="1"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />

            <p class="mt-1 text-xs text-slate-500">
              Deve ser único dentro da propriedade.
            </p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Finalidade
            </label>

            <select
              v-model="finalidade"
              class="w-full rounded-md border border-slate-300 bg-white px-3 py-2"
              required
            >
              <option value="" disabled>
                Selecione a finalidade
              </option>
              <option
                v-for="fase in fasesLote.fases"
                :key="fase.codigo"
                :value="fase.codigo"
              >
                {{ fase.descricao }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Capacidade
            </label>

            <input
              v-model.number="capacidade"
              type="number"
              :min="capacidadeMinima"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />

            <p v-if="editandoId !== null && ativosNoLoteEditado > 0" class="mt-1 text-xs text-slate-500">
              Este lote tem {{ ativosNoLoteEditado }} animal(is) ativo(s); a capacidade não pode ser menor que isso.
            </p>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Data de criação
            </label>

            <input
              v-model="dataCriacao"
              type="date"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />
          </div>

        </div>

        <div class="mt-5 flex gap-2">
          <button
            type="submit"
            :disabled="salvando"
            class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {{ salvando ? 'Salvando...' : editandoId ? 'Salvar alterações' : 'Cadastrar lote' }}
          </button>

          <button
            v-if="editandoId"
            type="button"
            @click="cancelarEdicao"
            class="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Cancelar
          </button>
        </div>

        <p v-if="erro" class="mt-3 text-sm text-red-600">
          {{ erro }}
        </p>

        <p v-if="sucesso" class="mt-3 text-sm text-green-700">
          {{ sucesso }}
        </p>
      </form>

      <form
        v-if="loteMeta && podeEditar"
        @submit.prevent="salvarMeta"
        class="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <h3 class="mb-1 text-lg font-semibold text-slate-900">
          Meta de {{ aplicacao.indicador }} - Lote {{ loteMeta.numero }}
        </h3>

        <p class="mb-4 text-sm text-slate-500">
          Meta da fase {{ fasesLote.descricaoFase(loteMeta.finalidade) }}:
          <span class="font-medium text-slate-700">
            {{ metaDaFase(loteMeta) === null
              ? 'não definida'
              : `${formatarMeta(metaDaFase(loteMeta)!.meta, aplicacao.unidadeIndicador)} (${metaDaFase(loteMeta)!.origem})` }}
          </span>
        </p>

        <div class="grid max-w-xl gap-4 md:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Mínimo ({{ aplicacao.unidadeIndicador }})
            </label>

            <input
              v-model.number="metaMinima"
              type="number"
              step="0.001"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Máximo ({{ aplicacao.unidadeIndicador }})
            </label>

            <input
              v-model.number="metaMaxima"
              type="number"
              step="0.001"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
            />
          </div>
        </div>

        <p class="mt-3 text-xs text-slate-500">
          Preencha o mínimo, o máximo ou os dois. Valores negativos são aceitos (ex.: pequena perda de peso tolerada na manutenção).
          A meta do lote substitui a meta da fase na comparação de desempenho dos animais deste lote.
        </p>

        <div class="mt-5 flex flex-wrap gap-2">
          <button
            type="submit"
            :disabled="salvandoMeta"
            class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {{ salvandoMeta ? 'Salvando...' : 'Salvar meta' }}
          </button>

          <button
            v-if="temMeta(metaPropria(loteMeta))"
            type="button"
            :disabled="salvandoMeta"
            @click="removerMeta"
            class="rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60"
          >
            Usar a meta da fase
          </button>

          <button
            type="button"
            @click="fecharMeta"
            class="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Cancelar
          </button>
        </div>

        <p v-if="erroMeta" class="mt-3 text-sm text-red-600">
          {{ erroMeta }}
        </p>
      </form>

      <div v-if="loteAnalise" id="analise-lote" class="space-y-2">
        <div class="flex justify-end">
          <button
            type="button"
            @click="loteAnalise = null"
            class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Fechar análise
          </button>
        </div>

        <AnaliseIASection
          :key="loteAnalise.id"
          :lote-id="loteAnalise.id"
          :numero-lote="loteAnalise.numero"
        />
      </div>

      <section>
      <h3 class="mb-3 text-lg font-semibold text-slate-900">
        Lotes cadastrados
      </h3>

      <p v-if="loading" class="text-slate-500">
        Carregando...
      </p>

      <div
        v-else-if="lotes.length > 0"
        class="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
      >
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-100 text-slate-600">
            <tr>
              <th class="px-4 py-3 font-medium">Número</th>
              <th class="px-4 py-3 font-medium">Finalidade</th>
              <th class="px-4 py-3 font-medium">Ocupação</th>
              <th class="px-4 py-3 font-medium">Meta de {{ aplicacao.indicador }}</th>
              <th class="px-4 py-3 font-medium">Data de criação</th>
              <th class="px-4 py-3 font-medium">Propriedade</th>
              <th v-if="auth.isAdmin" class="px-4 py-3 font-medium">Produtor</th>
              <th class="px-4 py-3 font-medium">Ações</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-200">
            <tr v-for="lote in lotes" :key="lote.id">
              <td class="px-4 py-3 font-medium text-slate-900">
                {{ lote.numero }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ fasesLote.descricaoFase(lote.finalidade) }}
              </td>

              <td
                class="px-4 py-3"
                :class="(ativosPorLote.get(lote.id) ?? 0) >= lote.capacidade ? 'font-medium text-amber-700' : 'text-slate-700'"
              >
                {{ ativosPorLote.get(lote.id) ?? 0 }}/{{ lote.capacidade }}
              </td>

              <td class="whitespace-nowrap px-4 py-3">
                <template v-if="temMeta(metaPropria(lote))">
                  <span class="font-medium text-slate-900">{{ formatarMeta(metaPropria(lote), aplicacao.unidadeIndicador) }}</span>
                  <span class="ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">do lote</span>
                </template>

                <template v-else-if="metaDaFase(lote) !== null">
                  <span class="text-slate-700">{{ formatarMeta(metaDaFase(lote)!.meta, aplicacao.unidadeIndicador) }}</span>
                  <span class="ml-1 text-xs text-slate-500">({{ metaDaFase(lote)!.origem }})</span>
                </template>

                <span
                  v-else
                  class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
                >
                   Sem meta
                </span>
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ formatarData(lote.dataCriacao) }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ propriedadePorId.get(lote.propriedadeId)?.nome ?? `Propriedade #${lote.propriedadeId}` }}
              </td>

              <td v-if="auth.isAdmin" class="px-4 py-3 text-slate-700">
                {{ nomeProdutor(propriedadePorId.get(lote.propriedadeId)?.usuarioId ?? null) }}
              </td>

              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button
                    type="button"
                    @click="abrirAnalise(lote)"
                    class="whitespace-nowrap rounded-md bg-teal-100 px-3 py-1 text-xs font-medium text-teal-800 hover:bg-teal-200"
                  >
                    Análise IA
                  </button>

                  <button
                    v-if="podeEditar"
                    type="button"
                    @click="editarLote(lote)"
                    class="rounded-md bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300"
                  >
                    Editar
                  </button>

                  <button
                    v-if="podeEditar"
                    type="button"
                    @click="abrirMeta(lote)"
                    class="rounded-md bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 hover:bg-blue-200"
                  >
                    Meta
                  </button>

                  <button
                    v-if="podeEditar"
                    type="button"
                    @click="excluirLote(lote)"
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

      <p v-else class="text-slate-500">
        Nenhum lote encontrado.
      </p>
      </section>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import PageLayout from '@/components/PageLayout.vue'
import AnaliseIASection from '@/views/animais/AnaliseIASection.vue'
import { useAuthStore } from '@/stores/auth'
import { useAplicacaoStore } from '@/stores/aplicacao'
import { useFasesLoteStore } from '@/stores/fasesLote'
import { animalService } from '@/services/animalService'
import { loteService } from '@/services/loteService'
import { metaDesempenhoService } from '@/services/metaDesempenhoService'
import { propriedadeService } from '@/services/propriedadeService'
import { usuarioService } from '@/services/usuarioService'
import { getApiErrorMessage } from '@/utils/apiErrors'
import { formatarData } from '@/utils/formatters'
import { formatarMeta, temMeta, type FaixaMeta } from '@/utils/meta'
import type { Animal } from '@/types/animal'
import type { FinalidadeLote, Lote } from '@/types/lote'
import type { MetaDesempenho } from '@/types/metaDesempenho'
import type { Propriedade } from '@/types/propriedade'
import type { Usuario } from '@/types/usuario'

const auth = useAuthStore()
const fasesLote = useFasesLoteStore()
const aplicacao = useAplicacaoStore()

const podeEditar = computed(() => auth.isAdmin || auth.isProdutor)

const lotes = ref<Lote[]>([])
const animais = ref<Animal[]>([])
const propriedades = ref<Propriedade[]>([])
const usuarios = ref<Usuario[]>([])
const loading = ref(true)
const salvando = ref(false)
const erro = ref('')
const sucesso = ref('')

const editandoId = ref<number | null>(null)

const numero = ref<number | null>(null)
const finalidade = ref<FinalidadeLote>('')
const capacidade = ref<number | null>(null)
const dataCriacao = ref('')
const propriedadeId = ref<number | null>(null)

const metasFase = ref<MetaDesempenho[]>([])
const loteMeta = ref<Lote | null>(null)
const loteAnalise = ref<Lote | null>(null)

async function abrirAnalise(lote: Lote) {
  loteAnalise.value = lote
  await nextTick()
  document.getElementById('analise-lote')?.scrollIntoView({ behavior: 'smooth' })
}
const metaMinima = ref<number | ''>('')
const metaMaxima = ref<number | ''>('')
const salvandoMeta = ref(false)
const erroMeta = ref('')

const metaCadastradaPorFase = computed(
  () => new Map(metasFase.value.map((meta) => [meta.fase, meta])),
)

/**
 * Meta da fase do lote, na mesma ordem do back: a cadastrada pelo administrador (/metas-desempenho)
 * ou, sem ela, a padrão da aplicação (ex.: NRC 2007 nos equinos).
 */
function metaDaFase(lote: Lote): { meta: FaixaMeta; origem: 'da fase' | 'padrão' } | null {
  const cadastrada = metaCadastradaPorFase.value.get(lote.finalidade)

  if (cadastrada) {
    return { meta: cadastrada, origem: 'da fase' }
  }

  const fase = fasesLote.fases.find((item) => item.codigo === lote.finalidade)
  const padrao: FaixaMeta = { minimo: fase?.metaPadraoMinima ?? null, maximo: fase?.metaPadraoMaxima ?? null }

  return temMeta(padrao) ? { meta: padrao, origem: 'padrão' } : null
}

function metaPropria(lote: Lote): FaixaMeta {
  return { minimo: lote.metaDesempenho, maximo: lote.metaDesempenhoMaxima }
}

function abrirMeta(lote: Lote) {
  loteMeta.value = lote
  metaMinima.value = lote.metaDesempenho ?? ''
  metaMaxima.value = lote.metaDesempenhoMaxima ?? ''
  erroMeta.value = ''
  sucesso.value = ''
}

function fecharMeta() {
  loteMeta.value = null
  metaMinima.value = ''
  metaMaxima.value = ''
  erroMeta.value = ''
}

async function salvarMeta() {
  if (!loteMeta.value) {
    return
  }

  const minimo = typeof metaMinima.value === 'number' ? metaMinima.value : null
  const maximo = typeof metaMaxima.value === 'number' ? metaMaxima.value : null

  if (minimo === null && maximo === null) {
    erroMeta.value = 'Informe o mínimo, o máximo ou os dois.'
    return
  }

  if (minimo !== null && maximo !== null && minimo > maximo) {
    erroMeta.value = 'O mínimo não pode ser maior que o máximo.'
    return
  }

  const lote = loteMeta.value
  erroMeta.value = ''
  salvandoMeta.value = true

  try {
    await loteService.definirMetaDesempenho(lote.id, { metaDesempenho: minimo, metaDesempenhoMaxima: maximo })
    await carregarLotes()
    fecharMeta()
    sucesso.value = `Meta do lote ${lote.numero} atualizada.`
  } catch (err) {
    console.error('Falha ao salvar meta do lote', err)
    erroMeta.value = getApiErrorMessage(err, 'Não foi possível salvar a meta do lote.')
  } finally {
    salvandoMeta.value = false
  }
}

async function removerMeta() {
  if (!loteMeta.value) {
    return
  }

  const lote = loteMeta.value

  if (!confirm(`Remover a meta própria do lote ${lote.numero} e voltar a usar a meta da fase?`)) {
    return
  }

  erroMeta.value = ''
  salvandoMeta.value = true

  try {
    await loteService.removerMetaDesempenho(lote.id)
    await carregarLotes()
    fecharMeta()
    sucesso.value = `O lote ${lote.numero} voltou a usar a meta da fase.`
  } catch (err) {
    console.error('Falha ao remover meta do lote', err)
    erroMeta.value = getApiErrorMessage(err, 'Não foi possível remover a meta do lote.')
  } finally {
    salvandoMeta.value = false
  }
}

const propriedadePorId = computed(
  () => new Map(propriedades.value.map((propriedade) => [propriedade.id, propriedade])),
)

const ativosPorLote = computed(() => {
  const contagem = new Map<number, number>()

  for (const animal of animais.value) {
    if (animal.status === 'ATIVO') {
      contagem.set(animal.loteId, (contagem.get(animal.loteId) ?? 0) + 1)
    }
  }

  return contagem
})

const ativosNoLoteEditado = computed(() =>
  editandoId.value === null ? 0 : ativosPorLote.value.get(editandoId.value) ?? 0,
)

const capacidadeMinima = computed(() => Math.max(1, ativosNoLoteEditado.value))

function nomeProdutor(id: number | null): string {
  if (id === null) {
    return '-'
  }

  return usuarios.value.find((usuario) => usuario.id === id)?.nome ?? `Usuário #${id}`
}

function descricaoPropriedade(propriedade: Propriedade): string {
  if (auth.isAdmin) {
    return `${propriedade.nome} - ${nomeProdutor(propriedade.usuarioId)}`
  }

  return `${propriedade.nome} (${propriedade.localizacao})`
}


async function carregarLotes() {
  lotes.value = await loteService.listAll()
}

function limparFormulario() {
  numero.value = null
  finalidade.value = ''
  capacidade.value = null
  dataCriacao.value = ''
  propriedadeId.value = null
  editandoId.value = null
}

async function salvarLote() {
  erro.value = ''
  sucesso.value = ''

  if (
    numero.value === null ||
    !finalidade.value ||
    capacidade.value === null ||
    propriedadeId.value === null ||
    !dataCriacao.value
  ) {
    erro.value = 'Preencha todos os campos do lote.'
    return
  }

  salvando.value = true

  try {
    const payload = {
      numero: numero.value,
      finalidade: finalidade.value,
      capacidade: capacidade.value,
      dataCriacao: dataCriacao.value,
      propriedadeId: propriedadeId.value,
    }

    if (editandoId.value !== null) {
      await loteService.update(editandoId.value, payload)
      sucesso.value = 'Lote atualizado com sucesso.'
    } else {
      await loteService.create(payload)
      sucesso.value = 'Lote cadastrado com sucesso.'
    }

    await carregarLotes()
    limparFormulario()
  } catch (err) {
    console.error('Falha ao salvar lote', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível salvar o lote.')
  } finally {
    salvando.value = false
  }
}

function editarLote(lote: Lote) {
  editandoId.value = lote.id
  numero.value = lote.numero
  finalidade.value = lote.finalidade
  capacidade.value = lote.capacidade
  dataCriacao.value = lote.dataCriacao
  propriedadeId.value = lote.propriedadeId
  erro.value = ''
  sucesso.value = ''

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelarEdicao() {
  limparFormulario()
  erro.value = ''
  sucesso.value = ''
}

async function excluirLote(lote: Lote) {
  if (!confirm(`Tem certeza que deseja excluir o lote ${lote.numero}?`)) {
    return
  }

  erro.value = ''
  sucesso.value = ''

  try {
    await loteService.remove(lote.id)

    if (editandoId.value === lote.id) {
      limparFormulario()
    }

    await carregarLotes()
    sucesso.value = 'Lote excluído com sucesso.'
  } catch (err) {
    console.error('Falha ao excluir lote', err)
    erro.value = getApiErrorMessage(
      err,
      'Não foi possível excluir o lote. Verifique se existem animais ativos nesse lote.',
    )
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      carregarLotes(),
      fasesLote.carregarFases(),
      animalService.listAll().then((dados) => {
        animais.value = dados
      }),
      propriedadeService.listAll().then((dados) => {
        propriedades.value = dados
      }),
      metaDesempenhoService.listAll().then((dados) => {
        metasFase.value = dados
      }),
      auth.isAdmin
        ? usuarioService.listAll().then((dados) => {
            usuarios.value = dados
          })
        : Promise.resolve(),
    ])
  } catch (err) {
    console.error('Falha ao carregar lotes', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível carregar os lotes.')
  } finally {
    loading.value = false
  }
})
</script>
