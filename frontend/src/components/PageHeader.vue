<script setup>
defineProps({
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' }
})
</script>

<template>
  <header class="cabecalho-pagina">
    <div>
      <h1>{{ titulo }}</h1>
      <p v-if="subtitulo">{{ subtitulo }}</p>
    </div>
    <div class="cabecalho-acoes"><slot name="acoes" /></div>
  </header>
</template>
