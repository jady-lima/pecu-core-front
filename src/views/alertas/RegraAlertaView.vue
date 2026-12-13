<template>
  <PageLayout
    :titulo="propriedade ? `Regras de alerta - ${propriedade.nome}` : 'Regras de alerta'"
    subtitulo="Gestão"
    :voltar-para="{ name: 'propriedades' }"
  >
    <p class="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600">
      Sem regra, o alerta usa o valor padrão do sistema. Crie uma regra para mudar o limite nesta propriedade, ou desative-a para não gerar mais o alerta aqui.
    </p>

    <p v-if="erro" class="text-sm text-red-600">
      {{ erro }}
    </p>

    <p v-if="sucesso" class="text-sm text-green-700">
      {{ sucesso }}
    </p>

    <p v-if="loading" class="text-slate-500">
      Carregando regras...
    </p>

    <div
      v-else-if="linhas.length > 0"
      class="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
    >
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-100 text-slate-600">
          <tr>
            <th class="px-4 py-3 font-medium">Alerta</th>
            <th class="px-4 py-3 font-medium">Padrão do sistema</th>
            <th class="px-4 py-3 font-medium">Limite nesta propriedade</th>
            <th class="px-4 py-3 font-medium">Situação</th>
            <th class="px-4 py-3 font-medium">Ações</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-200">
          <tr v-for="linha in linhas" :key="linha.tipo.codigo" class="align-top">
            <td class="px-4 py-3">
              <p class="font-medium text-slate-900">{{ descricaoTipoAlerta(linha.tipo.codigo) }}</p>
              <p v-if="linha.tipo.regraParametro" class="mt-1 text-xs text-slate-500">
                Informe {{ linha.tipo.regraParametro }}.
              </p>
            </td>

            <td class="whitespace-nowrap px-4 py-3 text-slate-700">
              {{ linha.tipo.parametroPadrao === null ? 'Sem limite padrão' : formatarParametro(linha.tipo.codigo, linha.tipo.parametroPadrao) }}
            </td>

            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <input
                  v-model.number="valores[linha.tipo.codigo]"
                  type="number"
                  min="0"
                  :step="passoParametro(linha.tipo.codigo)"
                  :aria-label="`Limite de ${descricaoTipoAlerta(linha.tipo.codigo)}`"
                  class="w-28 rounded-md border border-slate-300 px-2 py-1"
                />
                <span class="whitespace-nowrap text-xs text-slate-500">{{ unidadeParametro(linha.tipo.codigo) }}</span>
              </div>
            </td>

            <td class="whitespace-nowrap px-4 py-3">
              <span
                v-if="!linha.regra"
                class="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                Usa o padrão
              </span>

              <span
                v-else-if="linha.regra.ativa"
                class="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800"
              >
                Ativa
              </span>

              <span
                v-else
                class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800"
              >
                Desativada
              </span>
            </td>

            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  :disabled="salvandoTipo !== null"
                  @click="salvar(linha.tipo, linha.regra)"
                  class="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-60"
                >
                  {{ salvandoTipo === linha.tipo.codigo ? 'Salvando...' : linha.regra ? 'Salvar' : 'Criar regra' }}
                </button>

                <button
                  v-if="linha.regra"
                  type="button"
                  :disabled="salvandoTipo !== null"
                  @click="alternarAtiva(linha.regra)"
                  class="rounded-md px-3 py-1 text-xs font-medium disabled:opacity-60"
                  :class="linha.regra.ativa ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-green-100 text-green-800 hover:bg-green-200'"
                >
                  {{ linha.regra.ativa ? 'Desativar' : 'Ativar' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else class="text-slate-500">
      Nenhum alerta configurável disponível.
    </p>

    <section v-if="!loading && tiposFixos.length > 0">
      <h3 class="mb-2 text-sm font-semibold text-slate-900">Alertas fixos do sistema</h3>
      <p class="text-sm text-slate-600">
        {{ tiposFixos.map((tipo) => descricaoTipoAlerta(tipo.codigo)).join(', ') }}.
      </p>
      <p class="mt-1 text-xs text-slate-500">
        Esses alertas não têm limite a configurar.
      </p>
    </section>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import PageLayout from '@/components/PageLayout.vue'
import { useAplicacaoStore } from '@/stores/aplicacao'
import { alertaService } from '@/services/alertaService'
import { propriedadeService } from '@/services/propriedadeService'
import { getApiErrorMessage } from '@/utils/apiErrors'
import { formatarMoeda, formatarNumero } from '@/utils/formatters'
import { descricaoTipoAlerta, type RegraAlerta, type TipoAlerta } from '@/types/alerta'
import type { Propriedade } from '@/types/propriedade'

const route = useRoute()
const aplicacao = useAplicacaoStore()
const propriedadeId = Number(route.params.id)

const propriedade = ref<Propriedade | null>(null)
const tipos = ref<TipoAlerta[]>([])
const regras = ref<RegraAlerta[]>([])
const valores = ref<Record<string, number | ''>>({})

const loading = ref(true)
const salvandoTipo = ref<string | null>(null)
const erro = ref('')
const sucesso = ref('')

const regraPorTipo = computed(() => new Map(regras.value.map((regra) => [regra.tipo, regra])))

const linhas = computed(() =>
  tipos.value
    .filter((tipo) => tipo.configuravel)
    .map((tipo) => ({ tipo, regra: regraPorTipo.value.get(tipo.codigo) ?? null })),
)

const tiposFixos = computed(() => tipos.value.filter((tipo) => !tipo.configuravel))

function unidadeParametro(codigo: string): string {
  if (codigo === 'DESEMPENHO_FORA_META') return aplicacao.unidadeIndicador
  if (codigo === 'CUSTO_ACIMA') return 'R$'
  return 'dias'
}

function passoParametro(codigo: string): string {
  if (codigo === 'DESEMPENHO_FORA_META') return '0.001'
  if (codigo === 'CUSTO_ACIMA') return '0.01'
  return '1'
}

function formatarParametro(codigo: string, valor: number): string {
  if (codigo === 'CUSTO_ACIMA') return formatarMoeda(valor)
  if (codigo === 'DESEMPENHO_FORA_META') return `${formatarNumero(valor, 3)} ${aplicacao.unidadeIndicador}`
  return `${formatarNumero(valor, 0)} dia(s)`
}

function preencherValores() {
  const novos: Record<string, number | ''> = {}

  for (const tipo of tipos.value) {
    const regra = regraPorTipo.value.get(tipo.codigo)
    novos[tipo.codigo] = regra?.parametro ?? tipo.parametroPadrao ?? ''
  }

  valores.value = novos
}

function substituirRegra(atualizada: RegraAlerta) {
  regras.value = [...regras.value.filter((regra) => regra.id !== atualizada.id), atualizada]
}

async function salvar(tipo: TipoAlerta, regra: RegraAlerta | null) {
  erro.value = ''
  sucesso.value = ''

  const parametro = valores.value[tipo.codigo]

  if (typeof parametro !== 'number' || !(parametro > 0)) {
    erro.value = `Informe um limite maior que zero para ${descricaoTipoAlerta(tipo.codigo).toLowerCase()}.`
    return
  }

  salvandoTipo.value = tipo.codigo

  try {
    if (regra) {
      substituirRegra(await alertaService.atualizarRegra(regra.id, { parametro, ativa: regra.ativa }))
      sucesso.value = 'Regra atualizada com sucesso.'
    } else {
      substituirRegra(await alertaService.criarRegra({ propriedadeId, tipo: tipo.codigo, parametro }))
      sucesso.value = 'Regra criada com sucesso.'
    }
  } catch (err) {
    console.error('Falha ao salvar regra de alerta', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível salvar a regra de alerta.')
  } finally {
    salvandoTipo.value = null
  }
}

async function alternarAtiva(regra: RegraAlerta) {
  erro.value = ''
  sucesso.value = ''
  salvandoTipo.value = regra.tipo

  try {
    const atualizada = await alertaService.atualizarRegra(regra.id, {
      parametro: regra.parametro,
      ativa: !regra.ativa,
    })

    substituirRegra(atualizada)
    sucesso.value = atualizada.ativa ? 'Regra ativada.' : 'Regra desativada: o alerta não será mais gerado nesta propriedade.'
  } catch (err) {
    console.error('Falha ao ativar ou desativar regra de alerta', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível alterar a regra de alerta.')
  } finally {
    salvandoTipo.value = null
  }
}

onMounted(async () => {
  try {
    const [dadosPropriedade, dadosTipos, dadosRegras] = await Promise.all([
      propriedadeService.getById(propriedadeId),
      alertaService.listarTipos(),
      alertaService.listarRegras(propriedadeId),
    ])

    propriedade.value = dadosPropriedade
    tipos.value = dadosTipos
    regras.value = dadosRegras
    preencherValores()
  } catch (err) {
    console.error('Falha ao carregar regras de alerta', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível carregar as regras de alerta.')
  } finally {
    loading.value = false
  }
})
</script>
