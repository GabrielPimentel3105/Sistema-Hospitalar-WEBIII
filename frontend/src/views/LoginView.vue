<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificacoes } from '@/stores/notificacoes'
import { mensagemDeErro } from '@/services/http'

const auth = useAuthStore()
const notificacoes = useNotificacoes()
const route = useRoute()
const router = useRouter()

const email = ref('')
const senha = ref('')
const ocupado = ref(false)
const erro = ref('')

async function entrar() {
  ocupado.value = true
  erro.value = ''
  try {
    await auth.login(email.value.trim(), senha.value)
    notificacoes.sucesso(`Bem-vindo(a), ${auth.nome}.`)
    const destino = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/'
    await router.replace(destino)
  } catch (e) {
    erro.value = mensagemDeErro(e)
    senha.value = ''
  } finally {
    ocupado.value = false
  }
}
</script>

<template>
  <main class="tela-login">
    <form class="cartao-login" @submit.prevent="entrar">
      <div>
        <h1>Manus Hospital</h1>
        <p class="nota">Entre com seu e-mail e senha para acessar o sistema.</p>
      </div>
      <div class="campos">
        <div class="campo">
          <label for="login-email">E-mail</label>
          <input id="login-email" v-model="email" type="email" required autocomplete="username" placeholder="nome@hospital.local" />
        </div>
        <div class="campo">
          <label for="login-senha">Senha</label>
          <input id="login-senha" v-model="senha" type="password" required autocomplete="current-password" />
        </div>
      </div>
      <p v-if="erro" class="alerta-erro" role="alert">{{ erro }}</p>
      <button type="submit" class="btn btn-primario" :disabled="ocupado">{{ ocupado ? 'Entrando…' : 'Entrar' }}</button>
    </form>
  </main>
</template>
