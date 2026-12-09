<script setup>
import ModalDialog from './ModalDialog.vue'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
</script>

<template>
  <ModalDialog v-if="ui.confirmacao" :titulo="ui.confirmacao.titulo" @fechar="ui.responder(false)">
    <p>{{ ui.confirmacao.mensagem }}</p>
    <div class="acoes-formulario">
      <button type="button" class="btn" @click="ui.responder(false)">Cancelar</button>
      <button type="button" class="btn" :class="ui.confirmacao.perigo ? 'btn-perigo' : 'btn-primario'" @click="ui.responder(true)">
        {{ ui.confirmacao.confirmar }}
      </button>
    </div>
  </ModalDialog>
</template>
