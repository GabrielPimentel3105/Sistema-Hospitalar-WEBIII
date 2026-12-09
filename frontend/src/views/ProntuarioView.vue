<script setup>
import { computed, onMounted, ref } from 'vue'
import * as api from '@/services/endpoints'
import { PAPEIS } from '@/config/perfis'
import { opcoesMedicamentos } from '@/config/opcoes'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useNotificacoes } from '@/stores/notificacoes'
import { useAcao } from '@/composables/useAcao'
import { useCarregar } from '@/composables/useCarregar'
import { data, hora, dataHora, texto } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import DataTable from '@/components/DataTable.vue'
import ModalDialog from '@/components/ModalDialog.vue'
import DynamicForm from '@/components/DynamicForm.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const props = defineProps({ id: { type: [String, Number], required: true } })

const auth = useAuthStore()
const ui = useUiStore()
const notificacoes = useNotificacoes()
const { executar, ocupado, erro, limpar } = useAcao()
const { dados, carregando, erro: erroCarga, carregar } = useCarregar(() => api.pacientes.prontuario(props.id))

const modal = ref(null) // { tipo: 'evolucao' | 'prescricao' | 'exame' | 'resultado', ... }

const podeEvoluir = computed(() => auth.pode(PAPEIS.ASSISTENCIAL))
const podePrescrever = computed(() => auth.pode(PAPEIS.MEDICO))
const podeSolicitarExame = computed(() => auth.pode(PAPEIS.CLINICO))
const podeLiberar = computed(() => auth.pode(PAPEIS.CLINICO))
const paciente = computed(() => dados.value?.paciente)

const colunasTriagem = [
  { chave: 'dataTriagem', rotulo: 'Data', formato: (v) => dataHora(v) },
  { chave: 'classificacaoRisco', rotulo: 'Risco', selo: true },
  { chave: 'temperatura', rotulo: 'Temp.', formato: (v) => (v == null ? '—' : `${v} °C`) },
  { chave: 'pressaoArterial', rotulo: 'PA' },
  { chave: 'frequenciaCardiaca', rotulo: 'FC' },
  { chave: 'saturacaoOxigenio', rotulo: 'SpO₂', formato: (v) => (v == null ? '—' : `${v}%`) },
  { chave: 'escalaDor', rotulo: 'Dor' },
  { chave: 'queixaPrincipal', rotulo: 'Queixa', truncar: true }
]
const colunasPrescricao = [
  { chave: 'nomeMedicamento', rotulo: 'Medicamento' },
  { chave: 'dosagem', rotulo: 'Dosagem' },
  { chave: 'frequencia', rotulo: 'Frequência' },
  { chave: 'duracaoTratamento', rotulo: 'Duração' },
  { chave: 'dataPrescricao', rotulo: 'Data', formato: (v) => dataHora(v) }
]
const colunasExame = [
  { chave: 'nomeExame', rotulo: 'Exame' },
  { chave: 'dataExame', rotulo: 'Data', formato: (v) => data(v) },
  { chave: 'resultado', rotulo: 'Resultado', truncar: true }
]
const colunasConsulta = [
  { chave: 'data', rotulo: 'Data', formato: (v) => data(v) },
  { chave: 'horario', rotulo: 'Horário', formato: (v) => hora(v) },
  { chave: 'medicoNome', rotulo: 'Médico' },
  { chave: 'status', rotulo: 'Status', selo: true }
]

const camposEvolucao = [
  { name: 'evolucaoClinica', label: 'Evolução clínica', tipo: 'textarea', obrigatorio: true },
  { name: 'observacoes', label: 'Observações', tipo: 'textarea' }
]
const camposPrescricao = [
  { name: 'idMedicamento', label: 'Medicamento', tipo: 'select', opcoes: opcoesMedicamentos, obrigatorio: true, inteiro: true },
  { name: 'dosagem', label: 'Dosagem', tipo: 'text', obrigatorio: true, placeholder: 'Ex.: 500 mg' },
  { name: 'frequencia', label: 'Frequência', tipo: 'text', obrigatorio: true, placeholder: 'Ex.: a cada 8 horas' },
  { name: 'duracaoTratamento', label: 'Duração do tratamento', tipo: 'text', obrigatorio: true, placeholder: 'Ex.: 7 dias' },
  { name: 'confirmarInteracao', label: 'Estou ciente de possíveis interações medicamentosas', tipo: 'checkbox', ajuda: 'Marque se a API alertar sobre interação com outro medicamento e você quiser prosseguir.' }
]
const camposExame = [
  { name: 'nomeExame', label: 'Nome do exame', tipo: 'text', obrigatorio: true, inteiro: true },
  { name: 'dataExame', label: 'Data do exame', tipo: 'date' },
  { name: 'resultado', label: 'Resultado (se já disponível)', tipo: 'textarea' }
]
const camposResultado = [{ name: 'resultado', label: 'Resultado do exame', tipo: 'textarea', obrigatorio: true }]

const titulos = {
  evolucao: 'Registrar evolução clínica',
  prescricao: 'Nova prescrição',
  exame: 'Solicitar exame',
  resultado: 'Registrar resultado do exame'
}
const camposPorTipo = { evolucao: camposEvolucao, prescricao: camposPrescricao, exame: camposExame, resultado: camposResultado }

function abrir(estado) {
  limpar()
  modal.value = estado
}

async function enviar(corpo) {
  const m = modal.value
  let resultado
  if (m.tipo === 'evolucao') {
    resultado = await executar(() => api.consultas.post(m.idConsulta, 'prontuario', corpo), { sucesso: 'Evolução registrada com sucesso.' })
  } else if (m.tipo === 'prescricao') {
    resultado = await executar(() => api.prontuarios.prescrever(m.idProntuario, corpo), { sucesso: 'Prescrição registrada com sucesso.' })
    const alertas = resultado?.data?.alertas
    if (alertas?.length) notificacoes.aviso(`Atenção: ${alertas.join(' ')}`)
  } else if (m.tipo === 'exame') {
    resultado = await executar(() => api.prontuarios.solicitarExame(m.idProntuario, corpo), { sucesso: 'Exame solicitado com sucesso.' })
  } else {
    resultado = await executar(() => api.prontuarios.registrarResultado(m.idExame, corpo), { sucesso: 'Resultado registrado com sucesso.' })
  }
  if (resultado) {
    modal.value = null
    await carregar()
  }
}

async function liberar(consulta) {
  const ok = await ui.confirmar({ titulo: 'Liberar paciente?', mensagem: `O atendimento de ${paciente.value.nome} será encerrado.`, confirmar: 'Liberar' })
  if (!ok) return
  const resultado = await executar(() => api.consultas.patch(consulta.id, 'liberar'), { sucesso: 'Paciente liberado com sucesso.' })
  if (resultado) await carregar()
}

onMounted(carregar)
</script>

<template>
  <section class="pagina">
    <PageHeader :titulo="paciente ? `Prontuário — ${paciente.nome}` : 'Prontuário'" subtitulo="Histórico clínico, triagens, evoluções, prescrições e exames.">
      <template #acoes>
        <RouterLink to="/pacientes" class="btn">Voltar aos pacientes</RouterLink>
        <button type="button" class="btn" :disabled="carregando" @click="carregar">{{ carregando ? 'Atualizando…' : 'Atualizar' }}</button>
      </template>
    </PageHeader>

    <div v-if="erroCarga" class="alerta-erro" role="alert">
      <p>{{ erroCarga }}</p>
      <button type="button" class="btn btn-pequeno" style="margin-top: .5rem" @click="carregar">Tentar novamente</button>
    </div>
    <div v-else-if="!dados" class="estado-carregando" role="status"><span class="giro" /> Carregando prontuário…</div>

    <template v-else>
      <div class="cartao">
        <dl class="ficha">
          <div><dt>CPF</dt><dd>{{ paciente.cpfFormatado }}</dd></div>
          <div><dt>Idade</dt><dd>{{ paciente.idade }} anos ({{ data(paciente.dataNascimento) }})</dd></div>
          <div><dt>Tipo sanguíneo</dt><dd>{{ texto(paciente.tipoSanguineo) }}</dd></div>
          <div><dt>Telefone</dt><dd>{{ texto(paciente.telefone) }}</dd></div>
          <div><dt>Endereço</dt><dd>{{ texto(paciente.endereco) }}</dd></div>
        </dl>
        <p v-if="paciente.alergias" class="alerta-aviso" style="margin-top: .8rem"><strong>Alergias:</strong> {{ paciente.alergias }}</p>
        <p v-if="paciente.historicoClinico" class="nota" style="margin-top: .6rem"><strong>Histórico clínico:</strong> {{ paciente.historicoClinico }}</p>
      </div>

      <div class="cartao">
        <h2>Consulta em atendimento</h2>
        <DataTable :colunas="colunasConsulta" :linhas="dados.consultaEmAtendimento ?? []" com-acoes vazio="Nenhuma consulta em atendimento para este paciente.">
          <template #acoes="{ linha }">
            <button v-if="podeEvoluir" type="button" class="btn btn-pequeno btn-primario" @click="abrir({ tipo: 'evolucao', idConsulta: linha.id })">Registrar evolução</button>
            <button v-if="podeLiberar" type="button" class="btn btn-pequeno" :disabled="ocupado" @click="liberar(linha)">Liberar paciente</button>
          </template>
        </DataTable>
      </div>

      <div>
        <h2 style="margin-bottom: .6rem">Triagens</h2>
        <DataTable :colunas="colunasTriagem" :linhas="dados.triagens ?? []" vazio="Nenhuma triagem registrada." />
      </div>

      <div class="pilha">
        <h2>Registros do prontuário</h2>
        <p v-if="(dados.registros ?? []).length === 0" class="nota">Nenhuma evolução registrada ainda.</p>
        <article v-for="registro in dados.registros" :key="registro.id" class="cartao registro">
          <div class="cabeca-registro">
            <h3>{{ dataHora(registro.dataRegistro) }}</h3>
            <span class="nota">{{ texto(registro.profissional) }}</span>
          </div>
          <p>{{ registro.evolucaoClinica }}</p>
          <p v-if="registro.observacoes" class="nota" style="margin-top: .3rem">Observações: {{ registro.observacoes }}</p>

          <div class="sublista">
            <h3>
              Prescrições
              <button v-if="podePrescrever" type="button" class="btn btn-pequeno" @click="abrir({ tipo: 'prescricao', idProntuario: registro.id })">Prescrever</button>
            </h3>
            <DataTable v-if="registro.prescricoes?.length" :colunas="colunasPrescricao" :linhas="registro.prescricoes" />
            <p v-else class="nota">Nenhuma prescrição neste registro.</p>
          </div>

          <div class="sublista">
            <h3>
              Exames
              <button v-if="podeSolicitarExame" type="button" class="btn btn-pequeno" @click="abrir({ tipo: 'exame', idProntuario: registro.id })">Solicitar exame</button>
            </h3>
            <DataTable v-if="registro.exames?.length" :colunas="colunasExame" :linhas="registro.exames" :com-acoes="podeSolicitarExame">
              <template #acoes="{ linha }">
                <button type="button" class="btn btn-pequeno" @click="abrir({ tipo: 'resultado', idExame: linha.id })">{{ linha.resultado ? 'Corrigir resultado' : 'Registrar resultado' }}</button>
              </template>
            </DataTable>
            <p v-else class="nota">Nenhum exame neste registro.</p>
          </div>
        </article>
      </div>
    </template>

    <ModalDialog v-if="modal" :titulo="titulos[modal.tipo]" @fechar="modal = null">
      <DynamicForm :key="modal.tipo" :campos="camposPorTipo[modal.tipo]" :ocupado="ocupado" :erro="erro" @enviar="enviar" @cancelar="modal = null" />
    </ModalDialog>
  </section>
</template>
