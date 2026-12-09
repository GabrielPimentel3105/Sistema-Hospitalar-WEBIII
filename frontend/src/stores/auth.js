import { defineStore } from 'pinia'
import { auth as authApi } from '@/services/endpoints'

const CHAVE = 'hospital.sessao'

function lerSessao() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE)) ?? null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => {
    const sessao = lerSessao()
    return {
      token: sessao?.token ?? null,
      usuario: sessao?.usuario ?? null,
      verificada: false
    }
  },
  getters: {
    autenticado: (estado) => !!estado.token,
    perfil: (estado) => estado.usuario?.perfil ?? null,
    nome: (estado) => estado.usuario?.nome ?? ''
  },
  actions: {
    /** Sem lista de perfis = qualquer usuário autenticado. */
    pode(perfis) {
      if (!perfis || perfis.length === 0) return true
      return perfis.includes(this.perfil)
    },
    persistir() {
      sessionStorage.setItem(CHAVE, JSON.stringify({ token: this.token, usuario: this.usuario }))
    },
    async login(email, senha) {
      const { data } = await authApi.login(email, senha)
      this.token = data.token
      this.usuario = data.usuario
      this.verificada = true
      this.persistir()
      return data
    },
    logout() {
      this.token = null
      this.usuario = null
      this.verificada = false
      sessionStorage.removeItem(CHAVE)
    },
    /** Confere o token guardado com a API (GET /auth/me) uma vez por carregamento da página. */
    async verificarSessao() {
      if (this.verificada || !this.token) return
      try {
        const { data } = await authApi.eu()
        if (data?.perfil) {
          this.usuario = data
          this.persistir()
        }
        this.verificada = true
      } catch (erro) {
        // 401 já aciona o logout pelo interceptor; outros erros (API fora do ar) mantêm a sessão.
        if (erro?.response?.status === 401) this.logout()
      }
    }
  }
})
