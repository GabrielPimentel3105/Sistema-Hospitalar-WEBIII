<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import * as api from '@/services/endpoints'
import { PAPEIS, CLASSIFICACOES_RISCO } from '@/config/perfis'
import { useAuthStore } from '@/stores/auth'
import { useAcao } from '@/composables/useAcao'
import { useCarregar } from '@/composables/useCarregar'
import { data, hora } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import DataTable from '@/components/DataTable.vue'
import ModalDialog from '@/components/ModalDialog.vue'
import DynamicForm from '@/components/DynamicForm.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const auth = useAuthStore()
const { executar, ocupado, erro, limpar } = useAcao()
const triagem = useCarregar(() => api.consultas.filaTriagem())
const atendimento = useCarregar(() => api.consultas.filaAtendimento())

const aba = ref('triagem')
const consultaSelecionada = ref(null)
const podeTriar = computed(() => auth.pode(PAPEIS.ASSISTENCIAL))

const colunasTriagem = [
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'data', rotulo: 'Data', formato: (v) => data(v) },
  { chave: 'horario', rotulo: 'Horário', formato: (v) => hora(v) },
  { chave: 'medicoNome', rotulo: 'Médico' }
]
const colunasAtendimento = [
  { chave: 'classificacaoRisco', rotulo: 'Risco', selo: true },
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'queixaPrincipal', rotulo: 'Queixa', truncar: true },
  { chave: 'sinais', rotulo: 'Sinais vitais' },
  { chave: 'minutosAguardando', rotulo: 'Espera' }
]

const camposTriagem = [
  { name: 'temperatura', label: 'Temperatura (°C)', tipo: 'number', obrigatorio: true, min: 30, max: 45, step: '0.1' },
  { name: 'pressaoArterial', label: 'Pressão arterial', tipo: 'text', obrigatorio: true, placeholder: '120/80', pattern: '\\d{2,3}/\\d{2,3}', ajuda: 'Formato sistólica/diastólica, ex.: 120/80.' },
  { name: 'frequenciaCardiaca', label: 'Frequência cardíaca (bpm)', tipo: 'number', obrigatorio: true, min: 0, max: 300, step: 1 },
  { name: 'saturacaoOxigenio', label: 'Saturação de O₂ (%)', tipo: 'number', obrigatorio: true, min: 0, max: 100, step: 1, padrao: 98 },
  { name: 'escalaDor', label: 'Escala de dor (0 a 10)', tipo: 'number', obrigatorio: true, min: 0, max: 10, step: 1 },
  { name: 'classificacaoRisco', label: 'Classificação de risco', tipo: 'select', opcoes: CLASSIFICACOES_RISCO, vazio: 'Calcular automaticamente', ajuda: 'Você só pode elevar a classificação calculada.' },
  { name: 'queixaPrincipal', label: 'Queixa principal', tipo: 'textarea' }
]

const linhasAtendimento = computed(() =>
  (atendimento.dados.value ?? []).map((l) => ({
    ...l,
    sinais: `${l.temperatura} °C · PA ${l.pressaoArterial ?? '—'} · FC ${l.frequenciaCardiaca} · SpO₂ ${l.saturacaoOxigenio}% · dor ${l.escalaDor}`
  }))
)

function carregarTudo() {
  triagem.carregar()
  atendimento.carregar()
}

function abrirTriagem(linha) {
  limpar()
  consultaSelecionada.value = linha
}

async function registrarTriagem(corpo) {
  const alvo = consultaSelecionada.value
  const resultado = await executar(() => api.consultas.post(alvo.idConsulta, 'triagem', corpo), {
    sucesso: (r) => `Triagem registrada${r?.data?.classificacaoRisco ? ` — classificação ${r.data.classificacaoRisco}` : ''}.`
  })
  if (resultado) {
    consultaSelecionada.value = null
    carregarTudo()
    aba.value = 'atendimento'
  }
}

let temporizador
onMounted(() => {
  carregarTudo()
  temporizador = setInterval(carregarTudo, 30000) // as filas mudam o tempo todo
})
onUnmounted(() => clearInterval(temporizador))
</script>

<template>
  <section class="pagina">
    <PageHeader titulo="Triagem e atendimento" subtitulo="Filas atualizadas automaticamente a cada 30 segundos.">
      <template #acoes>
        <button type="button" class="btn" :disabled="triagem.carregando.value || atendimento.carregando.value" @click="carregarTudo">Atualizar agora</button>
      </template>
    </PageHeader>

    <div class="abas" role="tablist">
      <button type="button" class="aba" role="tab" :aria-selected="aba === 'triagem'" @click="aba = 'triagem'">Fila de triagem ({{ triagem.dados.value?.length ?? 0 }})</button>
      <button type="button" class="aba" role="tab" :aria-selected="aba === 'atendimento'" @click="aba = 'atendimento'">Fila de atendimento ({{ atendimento.dados.value?.length ?? 0 }})</button>
    </div>

    <DataTable
      v-if="aba === 'triagem'"
      :colunas="colunasTriagem"
      :linhas="triagem.dados.value ?? []"
      :carregando="triagem.carregando.value"
      :erro="triagem.erro.value"
      chave-linha="idConsulta"
      :com-acoes="podeTriar"
      vazio="Nenhum paciente aguardando triagem."
      @tentar-novamente="triagem.carregar"
    >
      <template #acoes="{ linha }">
        <button type="button" class="btn btn-pequeno btn-primario" @click="abrirTriagem(linha)">Realizar triagem</button>
      </template>
    </DataTable>

    <DataTable
      v-else
      :colunas="colunasAtendimento"
      :linhas="linhasAtendimento"
      :carregando="atendimento.carregando.value"
      :erro="atendimento.erro.value"
      chave-linha="idConsulta"
      com-acoes
      vazio="Nenhum paciente aguardando atendimento."
      @tentar-novamente="atendimento.carregar"
    >
      <template #celula-minutosAguardando="{ linha }">
        {{ linha.minutosAguardando }} min (alvo {{ linha.tempoAlvoMinutos }} min)
        <StatusBadge v-if="linha.atrasado" valor="Atrasado" />
      </template>
      <template #acoes="{ linha }">
        <RouterLink :to="`/pacientes/${linha.idPaciente}/prontuario`" class="btn btn-pequeno btn-primario">Abrir prontuário</RouterLink>
      </template>
    </DataTable>

    <ModalDialog v-if="consultaSelecionada" :titulo="`Triagem — ${consultaSelecionada.pacienteNome}`" largo @fechar="consultaSelecionada = null">
      <DynamicForm :campos="camposTriagem" :ocupado="ocupado" :erro="erro" texto-enviar="Registrar triagem" @enviar="registrarTriagem" @cancelar="consultaSelecionada = null" />
    </ModalDialog>
  </section>
</template>
