// Espelha Papeis.cs da API. A API continua sendo quem autoriza de verdade;
// aqui só decidimos o que mostrar (menus, botões e rotas).
export const PERFIL = {
  ADMIN: 'Administrador',
  MEDICO: 'Medico',
  ENFERMAGEM: 'Enfermagem',
  RECEPCAO: 'Recepcao'
}

export const PAPEIS = {
  ADMIN: [PERFIL.ADMIN],
  MEDICO: [PERFIL.MEDICO],
  CADASTRO_PACIENTE: [PERFIL.ADMIN, PERFIL.RECEPCAO, PERFIL.ENFERMAGEM],
  RECEPCAO: [PERFIL.ADMIN, PERFIL.RECEPCAO],
  ASSISTENCIAL: [PERFIL.ADMIN, PERFIL.MEDICO, PERFIL.ENFERMAGEM],
  CLINICO: [PERFIL.ADMIN, PERFIL.MEDICO],
  ESTOQUE: [PERFIL.ADMIN, PERFIL.ENFERMAGEM],
  FINANCEIRO: [PERFIL.ADMIN, PERFIL.RECEPCAO]
}

export const NOME_PERFIL = {
  Administrador: 'Administrador',
  Medico: 'Médico',
  Enfermagem: 'Enfermagem',
  Recepcao: 'Recepção'
}

export const LISTA_PERFIS = Object.values(PERFIL).map((valor) => ({ value: valor, label: NOME_PERFIL[valor] }))

// Listas de domínio (Dominios.cs)
export const STATUS_CONSULTA = ['Agendada', 'Aguardando Triagem', 'Em Atendimento', 'Liberado', 'Cancelada', 'Não Compareceu']
export const STATUS_LEITO = ['Disponível', 'Ocupado', 'Higienização', 'Manutenção']
export const STATUS_SALA = ['Disponível', 'Ocupada', 'Manutenção']
export const TIPOS_SALA = ['Consultório', 'Cirurgia', 'Exame', 'Triagem', 'Internação']
export const STATUS_FATURAMENTO = ['Pendente', 'Auditoria', 'Pago', 'Cancelado']
export const CLASSIFICACOES_RISCO = ['Vermelho', 'Laranja', 'Amarelo', 'Verde', 'Azul']
export const TIPOS_SANGUINEOS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
export const ESPECIALIDADES = [
  'Cardiologia', 'Neurologia', 'Ortopedia', 'Pediatria', 'Ginecologia', 'Oftalmologia',
  'Otorrinolaringologia', 'Dermatologia', 'Psiquiatria', 'Cirurgia Geral', 'Clínica Geral'
]
