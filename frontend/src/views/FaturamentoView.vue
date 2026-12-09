<script setup>
import { onMounted, ref } from 'vue'
import * as api from '@/services/endpoints'
import { STATUS_FATURAMENTO } from '@/config/perfis'
import { opcoesPacientes } from '@/config/opcoes'
import { useUiStore } from '@/stores/ui'
import { useAcao } from '@/composables/useAcao'
import { useCarregar } from '@/composables/useCarregar'
import { data, moeda } from '@/utils/formatar'
import PageHeader from '@/components/PageHeader.vue'
import StatCard from '@/components/StatCard.vue'
import DataTable from '@/components/DataTable.vue'
import ModalDialog from '@/components/ModalDialog.vue'
import DynamicForm from '@/components/DynamicForm.vue'

const ui = useUiStore()
const { executar, ocupado, erro, limpar } = useAcao()

const filtroStatus = ref('')
const lista = useCarregar(() => api.faturamentos.listar({ status: filtroStatus.value || undefined }))
const resumo = useCarregar(() => api.faturamentos.resumo())
const modal = ref(null) // { tipo: 'emitir' | 'cancelar', linha? }

const colunas = [
  { chave: 'id', rotulo: 'Guia', formato: (v) => `#${v}` },
  { chave: 'pacienteNome', rotulo: 'Paciente' },
  { chave: 'valorTotal', rotulo: 'Valor', formato: (v) => moeda(v) },
  { chave: 'dataFaturamento', rotulo: 'Data', formato: (v) => data(v) },
  { chave: 'status', rotulo: 'Status', selo: true }
]

const camposEmitir = [
  { name: 'idPaciente', label: 'Paciente', tipo: 'select', opcoes: opcoesPacientes, obrigatorio: true, inteiro: true },
  { name: 'valor', label: 'Valor (R$)', tipo: 'number', min: 0, step: '0.01', inteiro: true, ajuda: 'Deixe em branco para usar o total consolidado dos gastos do paciente. Guias a partir de R$ 10.000,00 vão para auditoria.' }
]
const camposCancelar = [{ name: 'motivo', label: 'Motivo do cancelamento', tipo: 'textarea', obrigatorio: true }]

function recarregar() {
  lista.carregar()
  resumo.carregar()
}

function abrir(estado) {
  limpar()
  modal.value = estado
}

async function enviar(corpo) {
  const estado = modal.value
  const resultado =
    estado.tipo === 'emitir'
      ? await executar(() => api.faturamentos.criar(corpo), { sucesso: 'Guia emitida com sucesso.' })
      : await executar(() => api.faturamentos.patch(estado.linha.id, 'cancelar', corpo), { sucesso: 'Guia cancelada com sucesso.' })
  if (resultado) {
    modal.value = null
    recarregar()
  }
}

async function mudarStatus(linha, sub, sucesso, confirmacao) {
  const ok = await ui.confirmar({ ...confirmacao, mensagem: `${confirmacao.mensagem} Guia #${linha.id} — ${linha.pacienteNome} (${moeda(linha.valorTotal)}).` })
  if (!ok) return
  const resultado = await executar(() => api.faturamentos.patch(linha.id, sub), { sucesso })
  if (resultado) recarregar()
}

onMounted(recarregar)
</script>

<template>
  <section class="pagina">
    <PageHeader titulo="Faturamento" subtitulo="Guias, auditoria e pagamentos.">
      <template #acoes>
        <button type="button" class="btn btn-primario" @click="abrir({ tipo: 'emitir' })">Emitir guia</button>
      </template>
    </PageHeader>

    <div class="grade-indicadores">
      <StatCard rotulo="Total pendente" :valor="resumo.dados.value ? moeda(resumo.dados.value.totalPendente) : '—'" tom="aviso" />
      <StatCard rotulo="Recebido no mês" :valor="resumo.dados.value ? moeda(resumo.dados.value.totalRecebidoMes) : '—'" tom="ok" />
      <StatCard rotulo="Em auditoria" :valor="resumo.dados.value?.quantidadeEmAuditoria ?? '—'" />
    </div>

    <form class="filtros" @submit.prevent="lista.carregar">
      <div class="campo">
        <label for="filtro-status-fat">Status</label>
        <select id="filtro-status-fat" v-model="filtroStatus" @change="lista.carregar">
          <option value="">Todos</option>
          <option v-for="s in STATUS_FATURAMENTO" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>
    </form>

    <DataTable :colunas="colunas" :linhas="lista.dados.value ?? []" :carregando="lista.carregando.value" :erro="lista.erro.value" com-acoes vazio="Nenhuma guia encontrada." @tentar-novamente="recarregar">
      <template #acoes="{ linha }">
        <template v-if="linha.status === 'Pendente'">
          <button type="button" class="btn btn-pequeno" :disabled="ocupado" @click="mudarStatus(linha, 'pagar', 'Pagamento registrado com sucesso.', { titulo: 'Registrar pagamento?', mensagem: 'A guia será marcada como paga.', confirmar: 'Registrar pagamento' })">Pagar</button>
          <button type="button" class="btn btn-pequeno" :disabled="ocupado" @click="mudarStatus(linha, 'auditoria', 'Guia enviada para auditoria.', { titulo: 'Enviar para auditoria?', mensagem: 'A guia ficará aguardando aprovação.', confirmar: 'Enviar' })">Enviar à auditoria</button>
        </template>
        <button v-if="linha.status === 'Auditoria'" type="button" class="btn btn-pequeno" :disabled="ocupado" @click="mudarStatus(linha, 'aprovar', 'Guia aprovada com sucesso.', { titulo: 'Aprovar auditoria?', mensagem: 'A auditoria da guia será aprovada.', confirmar: 'Aprovar' })">Aprovar</button>
        <button v-if="['Pendente', 'Auditoria'].includes(linha.status)" type="button" class="btn btn-pequeno btn-texto-perigo" @click="abrir({ tipo: 'cancelar', linha })">Cancelar</button>
      </template>
    </DataTable>

    <ModalDialog v-if="modal" :titulo="modal.tipo === 'emitir' ? 'Emitir guia' : `Cancelar guia #${modal.linha.id}`" @fechar="modal = null">
      <DynamicForm
        :campos="modal.tipo === 'emitir' ? camposEmitir : camposCancelar"
        :ocupado="ocupado"
        :erro="erro"
        :texto-enviar="modal.tipo === 'emitir' ? 'Emitir guia' : 'Cancelar guia'"
        @enviar="enviar"
        @cancelar="modal = null"
      />
    </ModalDialog>
  </section>
</template>
