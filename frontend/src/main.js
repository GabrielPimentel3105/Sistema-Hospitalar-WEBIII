import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { configurarHttp } from '@/services/http'
import { useAuthStore } from '@/stores/auth'
import { useNotificacoes } from '@/stores/notificacoes'
import './assets/main.css'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

// Liga o Axios à sessão: envia o Bearer token e trata o 401 (sessão expirada).
configurarHttp({
  obterToken: () => useAuthStore().token,
  aoNaoAutorizado: () => {
    const auth = useAuthStore()
    if (!auth.autenticado) return
    auth.logout()
    useNotificacoes().aviso('Sua sessão expirou. Entre novamente.')
    router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
  }
})

app.mount('#app')
