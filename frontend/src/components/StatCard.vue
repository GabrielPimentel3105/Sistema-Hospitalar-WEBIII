<script setup>
defineProps({
  rotulo: { type: String, required: true },
  valor: { type: [String, Number], default: '—' },
  tom: { type: String, default: '' } // '', 'ok', 'aviso' ou 'perigo'
})
</script>

<template>
  <div class="indicador" :class="tom">
    <div class="valor">{{ valor }}</div>
    <div class="rotulo">{{ rotulo }}</div>
  </div>
</template>
