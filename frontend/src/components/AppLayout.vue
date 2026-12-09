<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificacoes } from '@/stores/notificacoes'
import { NOME_PERFIL } from '@/config/perfis'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const notificacoes = useNotificacoes()
const menuAberto = ref(false)

// O menu é montado a partir das rotas (meta.menu) e só mostra o que o perfil pode acessar.
const grupos = computed(() => {
  const mapa = new Map()
  for (const rota of router.getRoutes()) {
    const menu = rota.meta?.menu
    if (!menu || !auth.pode(rota.meta.perfis)) continue
    if (!mapa.has(menu.grupo)) mapa.set(menu.grupo, [])
    mapa.get(menu.grupo).push({ rotulo: menu.rotulo, para: rota.path })
  }
  const ordem = ['Painel', 'Atendimento', 'Estrutura', 'Administração']
  return ordem.filter((g) => mapa.has(g)).map((g) => ({ nome: g, itens: mapa.get(g) }))
})

watch(() => route.path, () => { menuAberto.value = false })

function sair() {
  auth.logout()
  notificacoes.info('Você saiu do sistema.')
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="layout" :class="{ 'menu-aberto': menuAberto }">
    <div v-if="menuAberto" class="menu-fundo" @click="menuAberto = false" />
    <aside class="lateral" aria-label="Navegação principal">
      <RouterLink to="/" class="marca">Manus Hospital<small>Gestão hospitalar</small></RouterLink>
      <nav v-for="grupo in grupos" :key="grupo.nome" class="menu-grupo" :aria-label="grupo.nome">
        <h2>{{ grupo.nome }}</h2>
        <RouterLink v-for="item in grupo.itens" :key="item.para" :to="item.para" class="menu-link" :class="{ ativo: item.para !== '/' && route.path.startsWith(item.para) }">
          {{ item.rotulo }}
        </RouterLink>
      </nav>
    </aside>

    <div class="conteudo">
      <header class="topo">
        <button type="button" class="btn botao-menu" aria-label="Abrir menu" @click="menuAberto = true">Menu</button>
        <div class="usuario">
          <strong>{{ auth.nome }}</strong>
          <span>{{ NOME_PERFIL[auth.perfil] ?? auth.perfil }}</span>
          <button type="button" class="btn btn-pequeno" @click="sair">Sair</button>
        </div>
      </header>
      <main class="principal"><slot /></main>
    </div>
  </div>
</template>
