<script setup>
import { computed } from 'vue'

const props = defineProps({ valor: { type: [String, Boolean], default: '' } })

// O texto sempre aparece junto da cor, então o status nunca depende só da cor.
const TONS = {
  'Disponível': 'ok', 'Pago': 'ok', 'Liberado': 'ok', 'Verde': 'ok', 'Alta': 'ok', 'Normal': 'ok', 'Ativo': 'ok', 'Válida': 'ok',
  'Pendente': 'aviso', 'Aguardando Triagem': 'aviso', 'Higienização': 'aviso', 'Amarelo': 'aviso', 'Auditoria': 'aviso', 'Manutenção': 'aviso', 'Atrasado': 'aviso',
  'Agendada': 'info', 'Em Atendimento': 'info', 'Ativa': 'info', 'Azul': 'info', 'Ocupado': 'info', 'Ocupada': 'info',
  'Cancelado': 'perigo', 'Cancelada': 'perigo', 'Não Compareceu': 'perigo', 'Vermelho': 'perigo', 'Crítico': 'perigo', 'Vencida': 'perigo', 'Inativo': 'perigo', 'Bloqueado': 'perigo',
  'Laranja': 'laranja'
}
const tom = computed(() => TONS[props.valor] ?? 'neutro')
</script>

<template>
  <span class="selo" :class="tom">{{ valor }}</span>
</template>
