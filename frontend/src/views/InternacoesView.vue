<script setup>
import { computed, onMounted, ref } from 'vue'
import * as api from '@/services/endpoints'
import { PAPEIS } from '@/config/perfis'
import { opcoesPacientes, opcoesLeitosDisponiveis } from '@/config/opcoes'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useAcao } from '@/composables/useAcao'
import { useCarregar } from '@/composables/useCarregar'
import { dataHora } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import DataTable from '@/components/DataTable.vue'
import ModalDialog from '@/components/ModalDialog.vue'
import DynamicForm from '@/components/DynamicForm.vue'

const auth = useAuthStore()
const ui = useUiStore()
const { executar, ocupado, erro, limpar } = useAcao()

const somenteAtivas = ref(true)
const { dados, carregando, erro: erroLista, carregar } = useCarregar(() => api.internacoes.listar({ somenteAtivas: somenteAtivas.value }))
const modal = ref(null) // { tipo: 'nova' | 'transferir', linha? }

const podeInternar = computed(() => auth.pode(PAPEIS.ASSISTENCIAL))
const podeAlta = computed(() => auth.pode(PAPEIS.CLINICO))

const colunas = [
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'leitoNumero', rotulo: 'Leito', formato: (v, l) => `${v} — ${l.ala}` },
  { chave: 'dataEntrada', rotulo: 'Entrada', formato: (v) => dataHora(v) },
  { chave: 'dataAlta', rotulo: 'Alta', formato: (v) => dataHora(v) },
  { chave: 'status', rotulo: 'Status', selo: true }
]

const camposNova = [
  { name: 'idPaciente', label: 'Paciente', tipo: 'select', opcoes: opcoesPacientes, obrigatorio: true, inteiro: true },
  { name: 'idLeito', label: 'Leito disponível', tipo: 'select', opcoes: opcoesLeitosDisponiveis, obrigatorio: true, inteiro: true }
]
const camposTransferir = [
  { name: 'idNovoLeito', label: 'Novo leito (disponível)', tipo: 'select', opcoes: opcoesLeitosDisponiveis, obrigatorio: true, inteiro: true }
]

function abrir(estado) {
  limpar()
  modal.value = estado
}

async function enviar(corpo) {
  const estado = modal.value
  const resultado =
    estado.tipo === 'nova'
      ? await executar(() => api.internacoes.criar(corpo), { sucesso: 'Paciente internado com sucesso.' })
      : await executar(() => api.internacoes.patch(estado.linha.id, 'transferencia', corpo), { sucesso: 'Paciente transferido com sucesso.' })
  if (resultado) {
    modal.value = null
    await carregar()
  }
}

async function darAlta(linha) {
  const ok = await ui.confirmar({
    titulo: 'Dar alta ao paciente?',
    mensagem: `A internação de ${linha.pacienteNome} (leito ${linha.leitoNumero}) será encerrada.`,
    confirmar: 'Dar alta'
  })
  if (!ok) return
  const resultado = await executar(() => api.internacoes.patch(linha.id, 'alta'), { sucesso: 'Alta registrada com sucesso.' })
  if (resultado) await carregar()
}

onMounted(carregar)
</script>

<template>
  <section class="pagina">
    <PageHeader titulo="Internações" subtitulo="Pacientes internados, transferências e altas.">
      <template #acoes>
        <button v-if="podeInternar" type="button" class="btn btn-primario" @click="abrir({ tipo: 'nova' })">Nova internação</button>
      </template>
    </PageHeader>

    <div class="barra-ferramentas">
      <div class="campo-checkbox">
        <input id="somente-ativas" v-model="somenteAtivas" type="checkbox" @change="carregar" />
        <label for="somente-ativas">Mostrar somente internações ativas</label>
      </div>
    </div>

    <DataTable :colunas="colunas" :linhas="dados ?? []" :carregando="carregando" :erro="erroLista" com-acoes vazio="Nenhuma internação encontrada." @tentar-novamente="carregar">
      <template #acoes="{ linha }">
        <RouterLink :to="`/pacientes/${linha.idPaciente}/prontuario`" class="btn btn-pequeno">Prontuário</RouterLink>
        <template v-if="linha.status === 'Ativa'">
          <button v-if="podeInternar" type="button" class="btn btn-pequeno" @click="abrir({ tipo: 'transferir', linha })">Transferir</button>
          <button v-if="podeAlta" type="button" class="btn btn-pequeno" :disabled="ocupado" @click="darAlta(linha)">Dar alta</button>
        </template>
      </template>
    </DataTable>

    <ModalDialog v-if="modal" :titulo="modal.tipo === 'nova' ? 'Nova internação' : `Transferir — ${modal.linha.pacienteNome}`" @fechar="modal = null">
      <DynamicForm
        :campos="modal.tipo === 'nova' ? camposNova : camposTransferir"
        :ocupado="ocupado"
        :erro="erro"
        :texto-enviar="modal.tipo === 'nova' ? 'Internar' : 'Transferir'"
        @enviar="enviar"
        @cancelar="modal = null"
      />
    </ModalDialog>
  </section>
</template>
