<script setup>
import { onMounted, onUnmounted } from 'vue'
import * as api from '@/services/endpoints'
import { useCarregar } from '@/composables/useCarregar'
import { data, hora, dataHora } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import DataTable from '@/components/DataTable.vue'

const { dados, carregando, erro, carregar } = useCarregar(() => api.dashboard.obter())

const colunasAlertas = [
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'classificacaoRisco', rotulo: 'Risco', selo: true },
  { chave: 'pressaoArterial', rotulo: 'Pressão arterial' },
  { chave: 'temperatura', rotulo: 'Temperatura', formato: (v) => (v == null ? '—' : `${v} °C`) }
]
const colunasConsultas = [
  { chave: 'data', rotulo: 'Data', formato: (v) => data(v) },
  { chave: 'horario', rotulo: 'Horário', formato: (v) => hora(v) },
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'medicoNome', rotulo: 'Médico' },
  { chave: 'status', rotulo: 'Status', selo: true }
]

let temporizador
onMounted(() => {
  carregar()
  temporizador = setInterval(carregar, 60000)
})
onUnmounted(() => clearInterval(temporizador))
</script>

<template>
  <section class="pagina">
    <PageHeader titulo="Dashboard" :subtitulo="dados ? `Atualizado em ${dataHora(dados.geradoEm)}` : 'Visão geral do hospital.'">
      <template #acoes>
        <button type="button" class="btn" :disabled="carregando" @click="carregar">{{ carregando ? 'Atualizando…' : 'Atualizar' }}</button>
      </template>
    </PageHeader>

    <p v-if="erro" class="alerta-erro" role="alert">{{ erro }} <button type="button" class="btn btn-pequeno" @click="carregar">Tentar novamente</button></p>

    <div class="grade-indicadores">
      <StatCard rotulo="Pacientes internados" :valor="dados?.pacientesInternados ?? '—'" />
      <StatCard rotulo="Leitos disponíveis" :valor="dados?.leitosDisponiveis ?? '—'" tom="ok" />
      <StatCard rotulo="Consultas hoje" :valor="dados?.consultasHoje ?? '—'" />
      <StatCard rotulo="Triagens pendentes" :valor="dados?.triagensPendentes ?? '—'" tom="aviso" />
    </div>

    <div class="pilha">
      <div>
        <h2 style="margin-bottom: .6rem">Alertas de triagem</h2>
        <DataTable :colunas="colunasAlertas" :linhas="dados?.alertasTriagem ?? []" :carregando="carregando" chave-linha="idPaciente" vazio="Nenhum alerta de triagem no momento." />
      </div>
      <div>
        <h2 style="margin-bottom: .6rem">Próximas consultas</h2>
        <DataTable :colunas="colunasConsultas" :linhas="dados?.proximasConsultas ?? []" :carregando="carregando" vazio="Nenhuma consulta agendada." />
      </div>
    </div>
  </section>
</template>
