<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'
import ToastHost from '@/components/ToastHost.vue'
import ConfirmHost from '@/components/ConfirmHost.vue'

const route = useRoute()
const semLayout = computed(() => route.meta.layout === 'vazio')
</script>

<template>
  <RouterView v-if="semLayout" />
  <AppLayout v-else>
    <RouterView :key="route.path" />
  </AppLayout>
  <ToastHost />
  <ConfirmHost />
</template>
