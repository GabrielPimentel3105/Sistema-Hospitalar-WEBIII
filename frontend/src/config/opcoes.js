import * as api from '@/services/endpoints'

// Carregadores de opções para campos <select> alimentados pela API.
const montar = (promessa, rotulo) => async () => {
  const { data } = await promessa()
  return (data ?? []).map((item) => ({ value: item.id, label: rotulo(item) }))
}

export const opcoesPacientes = montar(() => api.pacientes.listar(), (p) => `${p.nome} — ${p.cpfFormatado}`)
export const opcoesMedicos = montar(() => api.medicos.listar(), (m) => `${m.nome} (${m.especialidade})`)
export const opcoesSalas = montar(() => api.salas.listar(), (s) => `Sala ${s.numero} — ${s.tipo}`)
export const opcoesConvenios = montar(() => api.convenios.listar(), (c) => c.nome)
export const opcoesMedicamentos = montar(() => api.medicamentos.listar(), (m) => m.nome)
export const opcoesLeitos = montar(() => api.leitos.listar(), (l) => `Leito ${l.numero} — ${l.ala} (${l.status})`)
export const opcoesLeitosDisponiveis = montar(
  () => api.leitos.listar({ status: 'Disponível' }),
  (l) => `Leito ${l.numero} — ${l.ala}`
)
