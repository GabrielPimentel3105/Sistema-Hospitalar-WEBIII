<script setup>
import { useNotificacoes } from '@/stores/notificacoes'

const notificacoes = useNotificacoes()
</script>

<template>
  <div class="toasts" aria-live="polite">
    <div v-for="item in notificacoes.itens" :key="item.id" class="toast" :class="item.tipo" :role="item.tipo === 'erro' ? 'alert' : 'status'">
      <p>{{ item.mensagem }}</p>
      <button type="button" aria-label="Fechar mensagem" @click="notificacoes.remover(item.id)">×</button>
    </div>
  </div>
</template>
