import http from './http'
import { criarRecurso, extrair } from './crud'

// Um serviço por recurso da API existente (nenhum endpoint novo foi criado).
export const pacientes = {
  ...criarRecurso('/pacientes'),
  prontuario: (id) => http.get(`/pacientes/${id}/prontuario`).then(extrair)
}
export const medicos = criarRecurso('/medicos')
export const convenios = criarRecurso('/convenios')
export const salas = criarRecurso('/salas')
export const medicamentos = criarRecurso('/medicamentos')
export const leitos = criarRecurso('/leitos')
export const internacoes = criarRecurso('/internacoes')
export const insumos = criarRecurso('/insumos')
export const usuarios = criarRecurso('/usuarios')
export const faturamentos = {
  ...criarRecurso('/faturamentos'),
  resumo: () => http.get('/faturamentos/resumo').then(extrair)
}
export const consultas = {
  ...criarRecurso('/consultas'),
  filaTriagem: () => http.get('/consultas/fila-triagem').then(extrair),
  filaAtendimento: () => http.get('/consultas/fila-atendimento').then(extrair)
}
export const prontuarios = {
  prescrever: (idProntuario, corpo) => http.post(`/prontuarios/${idProntuario}/prescricoes`, corpo).then(extrair),
  solicitarExame: (idProntuario, corpo) => http.post(`/prontuarios/${idProntuario}/exames`, corpo).then(extrair),
  registrarResultado: (idExame, corpo) => http.patch(`/exames/${idExame}/resultado`, corpo).then(extrair)
}
export const dashboard = { obter: () => http.get('/dashboard').then(extrair) }
export const auth = {
  login: (email, senha) => http.post('/auth/login', { email, senha }).then(extrair),
  eu: () => http.get('/auth/me').then(extrair)
}
