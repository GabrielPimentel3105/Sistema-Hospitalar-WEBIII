import axios from 'axios'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5080/api'

const http = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: { Accept: 'application/json' }
})

// O token e o tratamento de sessão expirada são injetados pelo main.js.
// Assim este arquivo não depende das stores (evita importação circular).
let obterToken = () => null
let aoNaoAutorizado = () => {}

export function configurarHttp(opcoes) {
  if (opcoes.obterToken) obterToken = opcoes.obterToken
  if (opcoes.aoNaoAutorizado) aoNaoAutorizado = opcoes.aoNaoAutorizado
}

http.interceptors.request.use((config) => {
  const token = obterToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const url = erro.config?.url ?? ''
    // 401 em qualquer rota (exceto no próprio login) = token ausente, inválido ou expirado.
    if (erro.response?.status === 401 && !url.includes('auth/login')) aoNaoAutorizado()
    return Promise.reject(erro)
  }
)

/** Converte qualquer erro do Axios em texto para o usuário (usa o ResultWrapper da API). */
export function mensagemDeErro(erro) {
  if (erro?.response) {
    const corpo = erro.response.data
    if (corpo && typeof corpo === 'object') {
      const erros = Array.isArray(corpo.errors) ? corpo.errors.filter(Boolean) : []
      if (erros.length) return erros.join(' ')
      if (corpo.message) return corpo.message
    }
    return `A API respondeu com erro ${erro.response.status}.`
  }
  if (erro?.code === 'ECONNABORTED') return 'A API demorou demais para responder. Tente novamente.'
  return `Não foi possível conectar à API (${API_URL}). Verifique se ela está em execução.`
}

export default http
