<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

defineProps({
  titulo: { type: String, required: true },
  largo: { type: Boolean, default: false }
})
const emit = defineEmits(['fechar'])
const caixa = ref(null)

function aoTeclar(evento) {
  if (evento.key === 'Escape') emit('fechar')
}

onMounted(() => {
  document.addEventListener('keydown', aoTeclar)
  caixa.value?.focus()
})
onUnmounted(() => document.removeEventListener('keydown', aoTeclar))
</script>

<template>
  <Teleport to="body">
    <div class="modal-fundo" @mousedown.self="emit('fechar')">
      <div ref="caixa" class="modal" :class="{ largo }" role="dialog" aria-modal="true" :aria-label="titulo" tabindex="-1">
        <div class="modal-topo">
          <h2>{{ titulo }}</h2>
          <button type="button" class="modal-fechar" aria-label="Fechar" @click="emit('fechar')">×</button>
        </div>
        <div class="modal-corpo">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
