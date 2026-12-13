<template>
  <PageLayout
    titulo="Propriedades"
    subtitulo="Cadastros"
  >
      <div
        v-if="!podeEditar"
        class="rounded-md bg-slate-100 px-4 py-3 text-sm text-slate-600"
      >
        Propriedades em que você está vinculado como veterinário. Somente consulta.
        <p v-if="erro" class="mt-2 text-red-600">{{ erro }}</p>
      </div>

      <form
        v-if="podeEditar"
        @submit.prevent="salvarPropriedade"
        class="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <h3 class="mb-4 text-lg font-semibold text-slate-900">
          {{ editandoId ? 'Editar propriedade' : 'Cadastrar propriedade' }}
        </h3>

        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Nome da propriedade
            </label>

            <input
              v-model.trim="nome"
              type="text"
              maxlength="255"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Localização
            </label>

            <input
              v-model.trim="localizacao"
              type="text"
              maxlength="255"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
              required
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Frequência de pesagem (dias)
              <span class="font-normal text-slate-400">- opcional</span>
            </label>

            <input
              v-model.number="frequenciaPesagemDias"
              type="number"
              min="1"
              step="1"
              class="w-full rounded-md border border-slate-300 px-3 py-2"
            />

            <p class="mt-1 text-xs text-slate-500">
              Intervalo esperado entre pesagens. Usado no alerta de pesagem atrasada; em branco, vale o padrão do sistema.
            </p>
          </div>

          <div v-if="auth.isAdmin">
            <label class="mb-1 block text-sm font-medium text-slate-700">
              Produtor (dono)
            </label>

            <select
              v-model="usuarioId"
              class="w-full rounded-md border border-slate-300 bg-white px-3 py-2 disabled:bg-slate-100 disabled:text-slate-500"
              :disabled="editandoId !== null"
              required
            >
              <option :value="null" disabled>
                Selecione o produtor
              </option>

              <option
                v-for="produtor in produtores"
                :key="produtor.id"
                :value="produtor.id"
              >
                {{ produtor.nome }} ({{ produtor.username }})
              </option>
            </select>

            <p v-if="editandoId !== null" class="mt-1 text-xs text-slate-500">
              O dono da propriedade não pode ser alterado.
            </p>

            <p v-else-if="!loading && produtores.length === 0" class="mt-1 text-xs text-amber-700">
              Nenhum usuário com perfil Produtor cadastrado. Cadastre um em Usuários antes de criar a propriedade.
            </p>
          </div>
        </div>

        <div class="mt-5 flex gap-2">
          <button
            type="submit"
            :disabled="salvando"
            class="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60"
          >
            {{ salvando ? 'Salvando...' : editandoId ? 'Salvar alterações' : 'Cadastrar propriedade' }}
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

      <section>
      <h3 class="mb-3 text-lg font-semibold text-slate-900">
        Propriedades cadastradas
      </h3>

      <p v-if="loading" class="text-slate-500">
        Carregando...
      </p>

      <div
        v-else-if="propriedades.length > 0"
        class="overflow-x-auto rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
      >
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-100 text-slate-600">
            <tr>
              <th class="px-4 py-3 font-medium">Nome</th>
              <th class="px-4 py-3 font-medium">Localização</th>
              <th class="px-4 py-3 font-medium">Pesagem</th>
              <th v-if="auth.isAdmin" class="px-4 py-3 font-medium">Produtor</th>
              <th class="px-4 py-3 font-medium">Ações</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-slate-200">
            <tr v-for="propriedade in propriedades" :key="propriedade.id">
              <td class="px-4 py-3 text-slate-700">
                {{ propriedade.nome }}
              </td>

              <td class="px-4 py-3 text-slate-700">
                {{ propriedade.localizacao }}
              </td>

              <td class="whitespace-nowrap px-4 py-3 text-slate-700">
                {{ propriedade.frequenciaPesagemDias ? `a cada ${propriedade.frequenciaPesagemDias} dia(s)` : 'Padrão do sistema' }}
              </td>

              <td v-if="auth.isAdmin" class="px-4 py-3 text-slate-700">
                {{ nomeProdutor(propriedade.usuarioId) }}
              </td>

              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-2">
                  <RouterLink
                    :to="{ name: 'propriedades-reagrupamento', params: { id: propriedade.id } }"
                    class="rounded-md bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 hover:bg-blue-200"
                  >
                    Reagrupamento
                  </RouterLink>

                  <RouterLink
                    v-if="podeEditar"
                    :to="{ name: 'propriedades-regras-alerta', params: { id: propriedade.id } }"
                    class="whitespace-nowrap rounded-md bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 hover:bg-amber-200"
                  >
                    Regras de alerta
                  </RouterLink>

                  <button
                    v-if="podeEditar"
                    type="button"
                    @click="editarPropriedade(propriedade)"
                    class="rounded-md bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300"
                  >
                    Editar
                  </button>

                  <RouterLink
                    v-if="auth.isAdmin"
                    :to="{ name: 'propriedades-veterinarios', params: { id: propriedade.id } }"
                    class="rounded-md bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-300"
                  >
                    Veterinários
                  </RouterLink>

                  <button
                    v-if="podeEditar"
                    type="button"
                    @click="excluirPropriedade(propriedade)"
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
        Nenhuma propriedade encontrada.
      </p>
      </section>
  </PageLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PageLayout from '@/components/PageLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { propriedadeService } from '@/services/propriedadeService'
import { usuarioService } from '@/services/usuarioService'
import { getApiErrorMessage } from '@/utils/apiErrors'
import type { NovaPropriedadePayload, Propriedade } from '@/types/propriedade'
import type { Usuario } from '@/types/usuario'

const auth = useAuthStore()

const podeEditar = computed(() => auth.isAdmin || auth.isProdutor)

const propriedades = ref<Propriedade[]>([])
const usuarios = ref<Usuario[]>([])
const loading = ref(true)
const salvando = ref(false)
const erro = ref('')
const sucesso = ref('')

const editandoId = ref<number | null>(null)
const nome = ref('')
const localizacao = ref('')
const frequenciaPesagemDias = ref<number | ''>('')
const usuarioId = ref<number | null>(null)

const produtores = computed(() =>
  usuarios.value.filter((usuario) => usuario.perfil === 'PRODUTOR'),
)

function nomeProdutor(id: number | null): string {
  if (id === null) {
    return '-'
  }

  return usuarios.value.find((usuario) => usuario.id === id)?.nome ?? `Usuário #${id}`
}

async function carregarPropriedades() {
  propriedades.value = await propriedadeService.listAll()
}

async function carregarUsuarios() {
  usuarios.value = await usuarioService.listAll()
}

function limparFormulario() {
  nome.value = ''
  localizacao.value = ''
  frequenciaPesagemDias.value = ''
  usuarioId.value = null
  editandoId.value = null
}

async function salvarPropriedade() {
  erro.value = ''
  sucesso.value = ''

  if (auth.isAdmin && editandoId.value === null && usuarioId.value === null) {
    erro.value = 'Selecione o produtor dono da propriedade.'
    return
  }

  const frequencia = typeof frequenciaPesagemDias.value === 'number' ? frequenciaPesagemDias.value : null

  if (frequencia !== null && (!Number.isInteger(frequencia) || frequencia < 1)) {
    erro.value = 'A frequência de pesagem deve ser um número inteiro de dias maior que zero.'
    return
  }

  salvando.value = true

  try {
    if (editandoId.value !== null) {
      await propriedadeService.update(editandoId.value, {
        nome: nome.value,
        localizacao: localizacao.value,
        frequenciaPesagemDias: frequencia,
      })

      sucesso.value = 'Propriedade atualizada com sucesso.'
    } else {
      const payload: NovaPropriedadePayload = {
        nome: nome.value,
        localizacao: localizacao.value,
        frequenciaPesagemDias: frequencia,
      }

      if (auth.isAdmin && usuarioId.value !== null) {
        payload.usuarioId = usuarioId.value
      }

      await propriedadeService.create(payload)

      sucesso.value = 'Propriedade cadastrada com sucesso.'
    }

    await carregarPropriedades()
    limparFormulario()
  } catch (err) {
    console.error('Falha ao salvar propriedade', err)
    erro.value = getApiErrorMessage(
      err,
      'Não foi possível salvar a propriedade. Verifique os dados e tente novamente.',
    )
  } finally {
    salvando.value = false
  }
}

function editarPropriedade(propriedade: Propriedade) {
  editandoId.value = propriedade.id
  nome.value = propriedade.nome
  localizacao.value = propriedade.localizacao
  frequenciaPesagemDias.value = propriedade.frequenciaPesagemDias ?? ''
  usuarioId.value = propriedade.usuarioId
  erro.value = ''
  sucesso.value = ''

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelarEdicao() {
  limparFormulario()
  erro.value = ''
  sucesso.value = ''
}

async function excluirPropriedade(propriedade: Propriedade) {
  if (!confirm(`Tem certeza que deseja excluir a propriedade "${propriedade.nome}"?`)) {
    return
  }

  erro.value = ''
  sucesso.value = ''

  try {
    await propriedadeService.remove(propriedade.id)

    if (editandoId.value === propriedade.id) {
      limparFormulario()
    }

    await carregarPropriedades()
    sucesso.value = 'Propriedade excluída com sucesso.'
  } catch (err) {
    console.error('Falha ao excluir propriedade', err)
    erro.value = getApiErrorMessage(
      err,
      'Não foi possível excluir a propriedade. Verifique se existem lotes ou outros registros associados.',
    )
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      carregarPropriedades(),
      auth.isAdmin ? carregarUsuarios() : Promise.resolve(),
    ])
  } catch (err) {
    console.error('Falha ao carregar propriedades', err)
    erro.value = getApiErrorMessage(err, 'Não foi possível carregar as propriedades.')
  } finally {
    loading.value = false
  }
})
</script>
