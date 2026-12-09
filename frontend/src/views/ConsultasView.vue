<script setup>
import { computed, onMounted, ref } from 'vue'
import * as api from '@/services/endpoints'
import { PAPEIS, STATUS_CONSULTA } from '@/config/perfis'
import { opcoesPacientes, opcoesMedicos, opcoesSalas, opcoesConvenios } from '@/config/opcoes'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useAcao } from '@/composables/useAcao'
import { useCarregar } from '@/composables/useCarregar'
import { data, hora, hojeISO } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import DataTable from '@/components/DataTable.vue'
import ModalDialog from '@/components/ModalDialog.vue'
import DynamicForm from '@/components/DynamicForm.vue'

const auth = useAuthStore()
const ui = useUiStore()
const { executar, ocupado, erro, limpar } = useAcao()

const filtroData = ref('')
const filtroStatus = ref('')
const { dados, carregando, erro: erroLista, carregar } = useCarregar(() =>
  api.consultas.listar({ data: filtroData.value || undefined, status: filtroStatus.value || undefined })
)
const modalAberto = ref(false)

const podeAgendar = computed(() => auth.pode(PAPEIS.RECEPCAO))
const podeLiberar = computed(() => auth.pode(PAPEIS.CLINICO))

const colunas = [
  { chave: 'data', rotulo: 'Data', formato: (v) => data(v) },
  { chave: 'horario', rotulo: 'Horário', formato: (v) => hora(v) },
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'medicoNome', rotulo: 'Médico', formato: (v, l) => (v ? `${v}${l.especialidade ? ` (${l.especialidade})` : ''}` : '—') },
  { chave: 'salaNumero', rotulo: 'Sala' },
  { chave: 'convenioNome', rotulo: 'Convênio', formato: (v) => v ?? 'Particular' },
  { chave: 'status', rotulo: 'Status', selo: true }
]

const campos = [
  { name: 'idPaciente', label: 'Paciente', tipo: 'select', opcoes: opcoesPacientes, obrigatorio: true, inteiro: true },
  { name: 'idMedico', label: 'Médico', tipo: 'select', opcoes: opcoesMedicos, vazio: 'Sem médico definido' },
  { name: 'idSala', label: 'Sala', tipo: 'select', opcoes: opcoesSalas, vazio: 'Sem sala definida' },
  { name: 'data', label: 'Data', tipo: 'date', obrigatorio: true, min: hojeISO() },
  { name: 'horario', label: 'Horário', tipo: 'time', obrigatorio: true },
  { name: 'idConvenio', label: 'Convênio', tipo: 'select', opcoes: opcoesConvenios, vazio: 'Particular (sem convênio)' },
  { name: 'enviarParaTriagem', label: 'Enviar direto para a triagem', tipo: 'checkbox' }
]

function abrirModal() {
  limpar()
  modalAberto.value = true
}

async function agendar(corpo) {
  const resultado = await executar(() => api.consultas.criar(corpo), { sucesso: 'Consulta agendada com sucesso.' })
  if (resultado) {
    modalAberto.value = false
    await carregar()
  }
}

async function acao(linha, sub, sucesso, confirmacao) {
  if (confirmacao) {
    const ok = await ui.confirmar({ ...confirmacao, mensagem: `${confirmacao.mensagem} (${linha.pacienteNome})` })
    if (!ok) return
  }
  const resultado = await executar(() => api.consultas.patch(linha.id, sub), { sucesso })
  if (resultado) await carregar()
}

const podeCancelar = (l) => ['Agendada', 'Aguardando Triagem'].includes(l.status)

function hoje() {
  filtroData.value = hojeISO()
  carregar()
}
function limparFiltros() {
  filtroData.value = ''
  filtroStatus.value = ''
  carregar()
}

onMounted(carregar)
</script>

<template>
  <section class="pagina">
    <PageHeader titulo="Consultas" subtitulo="Agenda de consultas e encaminhamento para a triagem.">
      <template #acoes>
        <button v-if="podeAgendar" type="button" class="btn btn-primario" @click="abrirModal">Agendar consulta</button>
      </template>
    </PageHeader>

    <form class="filtros" @submit.prevent="carregar">
      <div class="campo">
        <label for="filtro-data">Data</label>
        <input id="filtro-data" v-model="filtroData" type="date" />
      </div>
      <div class="campo">
        <label for="filtro-status">Status</label>
        <select id="filtro-status" v-model="filtroStatus">
          <option value="">Todos</option>
          <option v-for="s in STATUS_CONSULTA" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
      <button type="submit" class="btn btn-primario" :disabled="carregando">Filtrar</button>
      <button type="button" class="btn" @click="hoje">Hoje</button>
      <button type="button" class="btn" @click="limparFiltros">Limpar</button>
    </form>

    <DataTable :colunas="colunas" :linhas="dados ?? []" :carregando="carregando" :erro="erroLista" com-acoes vazio="Nenhuma consulta encontrada para os filtros." @tentar-novamente="carregar">
      <template #acoes="{ linha }">
        <RouterLink :to="`/pacientes/${linha.idPaciente}/prontuario`" class="btn btn-pequeno">Prontuário</RouterLink>
        <template v-if="podeAgendar">
          <button v-if="linha.status === 'Agendada'" type="button" class="btn btn-pequeno" :disabled="ocupado" @click="acao(linha, 'enviar-triagem', 'Paciente enviado para a triagem.')">Enviar à triagem</button>
          <button v-if="podeCancelar(linha)" type="button" class="btn btn-pequeno" :disabled="ocupado" @click="acao(linha, 'nao-compareceu', 'Falta registrada com sucesso.', { titulo: 'Registrar não comparecimento?', mensagem: 'A consulta será marcada como Não Compareceu.', confirmar: 'Registrar' })">Não compareceu</button>
          <button v-if="podeCancelar(linha)" type="button" class="btn btn-pequeno btn-texto-perigo" :disabled="ocupado" @click="acao(linha, 'cancelar', 'Consulta cancelada com sucesso.', { titulo: 'Cancelar consulta?', mensagem: 'A consulta será cancelada.', confirmar: 'Cancelar consulta', perigo: true })">Cancelar</button>
        </template>
        <button v-if="podeLiberar && linha.status === 'Em Atendimento'" type="button" class="btn btn-pequeno" :disabled="ocupado" @click="acao(linha, 'liberar', 'Paciente liberado com sucesso.', { titulo: 'Liberar paciente?', mensagem: 'O atendimento será encerrado.', confirmar: 'Liberar' })">Liberar</button>
      </template>
    </DataTable>

    <ModalDialog v-if="modalAberto" titulo="Agendar consulta" @fechar="modalAberto = false">
      <DynamicForm :campos="campos" :ocupado="ocupado" :erro="erro" texto-enviar="Agendar" @enviar="agendar" @cancelar="modalAberto = false" />
    </ModalDialog>
  </section>
</template>
