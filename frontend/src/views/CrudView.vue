<script setup>
import { computed, onMounted, ref } from 'vue'
import { recursos } from '@/config/recursos'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useAcao } from '@/composables/useAcao'
import { useCarregar } from '@/composables/useCarregar'
import { semAcento } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import DataTable from '@/components/DataTable.vue'
import ModalDialog from '@/components/ModalDialog.vue'
import DynamicForm from '@/components/DynamicForm.vue'

// Tela genérica de CRUD: lista, cadastra, edita e exclui qualquer recurso descrito em config/recursos.js.
const props = defineProps({ recurso: { type: String, required: true } })

const cfg = recursos[props.recurso]
const auth = useAuthStore()
const ui = useUiStore()
const { executar, ocupado, erro, limpar } = useAcao()
const { dados, carregando, erro: erroLista, carregar } = useCarregar(() => cfg.servico.listar())

const busca = ref('')
const modal = ref(null) // { tipo: 'formulario', modo, linha } | { tipo: 'acao', acao, linha }

const podeCriar = computed(() => auth.pode(cfg.perfis.criar))
const podeEditar = computed(() => auth.pode(cfg.perfis.editar))
const podeExcluir = computed(() => cfg.perfis.excluir.length > 0 && auth.pode(cfg.perfis.excluir))
const acoesVisiveis = computed(() => (cfg.acoes ?? []).filter((a) => auth.pode(a.perfis)))
const temAcoes = computed(() => podeEditar.value || podeExcluir.value || acoesVisiveis.value.length > 0 || (cfg.links ?? []).length > 0)

const linhas = computed(() => {
  const lista = dados.value ?? []
  const termo = semAcento(busca.value.trim())
  if (!termo) return lista
  return lista.filter((linha) => semAcento(Object.values(linha).join(' ')).includes(termo))
})

const camposDoModal = computed(() => {
  if (modal.value?.tipo === 'acao') return modal.value.acao.campos
  const modo = modal.value?.modo
  return cfg.campos.filter((c) => !c.somente || c.somente === modo)
})
const valoresDoModal = computed(() => {
  if (!modal.value) return {}
  if (modal.value.tipo === 'acao') return modal.value.acao.valores?.(modal.value.linha) ?? {}
  return modal.value.modo === 'editar' ? modal.value.linha : {}
})
const tituloDoModal = computed(() => {
  if (!modal.value) return ''
  if (modal.value.tipo === 'acao') return `${modal.value.acao.titulo} — ${cfg.rotuloLinha(modal.value.linha)}`
  return modal.value.modo === 'criar' ? cfg.rotuloNovo : `Editar ${cfg.singular}`
})

function abrir(estado) {
  limpar()
  modal.value = estado
}
function fechar() {
  modal.value = null
}

async function enviar(corpo) {
  const estado = modal.value
  let resultado
  if (estado.tipo === 'acao') {
    resultado = await executar(() => estado.acao.executar(estado.linha, corpo), { sucesso: estado.acao.sucesso })
  } else if (estado.modo === 'criar') {
    resultado = await executar(() => cfg.servico.criar(corpo), { sucesso: cfg.mensagens.criado })
  } else {
    resultado = await executar(() => cfg.servico.atualizar(estado.linha.id, corpo), { sucesso: cfg.mensagens.atualizado })
  }
  if (resultado) {
    fechar()
    await carregar()
  }
}

async function excluir(linha) {
  const confirmado = await ui.confirmar({
    titulo: `Excluir ${cfg.singular}?`,
    mensagem: `"${cfg.rotuloLinha(linha)}" será excluído. Esta ação não pode ser desfeita.`,
    confirmar: 'Excluir',
    perigo: true
  })
  if (!confirmado) return
  const resultado = await executar(() => cfg.servico.remover(linha.id), { sucesso: cfg.mensagens.excluido })
  if (resultado) await carregar()
}

onMounted(carregar)
</script>

<template>
  <section class="pagina">
    <PageHeader :titulo="cfg.titulo" :subtitulo="cfg.subtitulo">
      <template #acoes>
        <button v-if="podeCriar" type="button" class="btn btn-primario" @click="abrir({ tipo: 'formulario', modo: 'criar' })">{{ cfg.rotuloNovo }}</button>
      </template>
    </PageHeader>

    <div class="barra-ferramentas">
      <input v-model="busca" class="busca" type="search" :placeholder="`Buscar em ${cfg.titulo.toLowerCase()}…`" :aria-label="`Buscar em ${cfg.titulo}`" />
      <button type="button" class="btn" :disabled="carregando" @click="carregar">{{ carregando ? 'Atualizando…' : 'Atualizar' }}</button>
    </div>

    <DataTable
      :colunas="cfg.colunas"
      :linhas="linhas"
      :carregando="carregando"
      :erro="erroLista"
      :com-acoes="temAcoes"
      :vazio="busca ? 'Nenhum resultado para a busca.' : `Nenhum(a) ${cfg.singular} cadastrado(a) ainda.`"
      @tentar-novamente="carregar"
    >
      <template #acoes="{ linha }">
        <RouterLink v-for="link in cfg.links ?? []" :key="link.rotulo" :to="link.para(linha)" class="btn btn-pequeno">{{ link.rotulo }}</RouterLink>
        <button v-for="acao in acoesVisiveis" :key="acao.rotulo" type="button" class="btn btn-pequeno" @click="abrir({ tipo: 'acao', acao, linha })">{{ acao.rotulo }}</button>
        <button v-if="podeEditar" type="button" class="btn btn-pequeno" @click="abrir({ tipo: 'formulario', modo: 'editar', linha })">Editar</button>
        <button v-if="podeExcluir" type="button" class="btn btn-pequeno btn-texto-perigo" :disabled="ocupado" @click="excluir(linha)">Excluir</button>
      </template>
    </DataTable>

    <ModalDialog v-if="modal" :titulo="tituloDoModal" @fechar="fechar">
      <DynamicForm
        :key="`${modal.tipo}-${modal.modo ?? modal.acao?.rotulo}-${modal.linha?.id ?? 'novo'}`"
        :campos="camposDoModal"
        :valores="valoresDoModal"
        :ocupado="ocupado"
        :erro="erro"
        :texto-enviar="modal.tipo === 'acao' ? 'Confirmar' : 'Salvar'"
        @enviar="enviar"
        @cancelar="fechar"
      />
    </ModalDialog>
  </section>
</template>
