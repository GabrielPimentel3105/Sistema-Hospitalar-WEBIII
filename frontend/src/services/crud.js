import http from './http'

/** Desembrulha o ResultWrapper da API: { success, message, data, errors }. */
export const extrair = (resposta) => ({
  data: resposta.data?.data ?? null,
  message: resposta.data?.message ?? ''
})

/** Cria os métodos HTTP de um recurso da API (ex.: "/pacientes"). */
export function criarRecurso(caminho) {
  return {
    listar: (params) => http.get(caminho, { params }).then(extrair),
    obter: (id) => http.get(`${caminho}/${id}`).then(extrair),
    criar: (corpo) => http.post(caminho, corpo).then(extrair),
    atualizar: (id, corpo) => http.put(`${caminho}/${id}`, corpo).then(extrair),
    remover: (id) => http.delete(`${caminho}/${id}`).then(extrair),
    get: (sub, params) => http.get(`${caminho}/${sub}`, { params }).then(extrair),
    post: (id, sub, corpo) => http.post(`${caminho}/${id}/${sub}`, corpo ?? {}).then(extrair),
    patch: (id, sub, corpo) => http.patch(`${caminho}/${id}/${sub}`, corpo ?? {}).then(extrair)
  }
}
