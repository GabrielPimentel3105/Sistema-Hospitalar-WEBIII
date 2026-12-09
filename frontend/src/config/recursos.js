import * as api from '@/services/endpoints'
import { PAPEIS, LISTA_PERFIS, NOME_PERFIL, STATUS_LEITO, TIPOS_SALA, STATUS_SALA, TIPOS_SANGUINEOS, ESPECIALIDADES } from './perfis'
import { opcoesLeitos } from './opcoes'
import { data, moeda, simNao } from '@/utils/formatar'

/*
 * Descrição dos módulos com CRUD genérico (usada pela CrudView).
 *  - servico: métodos HTTP do recurso (services/endpoints.js)
 *  - colunas: colunas da listagem
 *  - campos: formulário; "somente" restringe o campo a 'criar' ou 'editar'
 *  - perfis: quem vê cada botão (espelha os [Authorize(Roles)] da API; a API continua decidindo)
 *  - acoes: operações extras da linha, com formulário próprio
 */
export const recursos = {
  pacientes: {
    servico: api.pacientes,
    titulo: 'Pacientes',
    subtitulo: 'Cadastro de pacientes e acesso ao prontuário.',
    singular: 'paciente',
    rotuloNovo: 'Novo paciente',
    rotuloLinha: (l) => l.nome,
    mensagens: { criado: 'Paciente cadastrado com sucesso.', atualizado: 'Paciente atualizado com sucesso.', excluido: 'Paciente excluído com sucesso.' },
    perfis: { criar: PAPEIS.CADASTRO_PACIENTE, editar: PAPEIS.CADASTRO_PACIENTE, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'nome', rotulo: 'Nome' },
      { chave: 'cpfFormatado', rotulo: 'CPF' },
      { chave: 'idade', rotulo: 'Idade', formato: (v) => (v == null ? '—' : `${v} anos`) },
      { chave: 'telefone', rotulo: 'Telefone' },
      { chave: 'tipoSanguineo', rotulo: 'Tipo sanguíneo' }
    ],
    campos: [
      { name: 'nome', label: 'Nome completo', tipo: 'text', obrigatorio: true, inteiro: true },
      { name: 'cpf', label: 'CPF', tipo: 'text', obrigatorio: true, ajuda: 'Com ou sem pontuação.', maxlength: 14 },
      { name: 'dataNascimento', label: 'Data de nascimento', tipo: 'date', obrigatorio: true },
      { name: 'telefone', label: 'Telefone', tipo: 'tel' },
      { name: 'tipoSanguineo', label: 'Tipo sanguíneo', tipo: 'select', opcoes: TIPOS_SANGUINEOS, vazio: 'Não informado' },
      { name: 'endereco', label: 'Endereço', tipo: 'text', inteiro: true },
      { name: 'alergias', label: 'Alergias', tipo: 'textarea' },
      { name: 'historicoClinico', label: 'Histórico clínico', tipo: 'textarea' },
      { name: 'enviarParaTriagem', label: 'Enviar para a triagem após o cadastro', tipo: 'checkbox', padrao: true, somente: 'criar' }
    ],
    links: [{ rotulo: 'Prontuário', para: (l) => `/pacientes/${l.id}/prontuario` }]
  },

  medicos: {
    servico: api.medicos,
    titulo: 'Médicos',
    subtitulo: 'Corpo clínico do hospital.',
    singular: 'médico',
    rotuloNovo: 'Novo médico',
    rotuloLinha: (l) => l.nome,
    mensagens: { criado: 'Médico cadastrado com sucesso.', atualizado: 'Médico atualizado com sucesso.', excluido: 'Médico excluído com sucesso.' },
    perfis: { criar: PAPEIS.ADMIN, editar: PAPEIS.ADMIN, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'nome', rotulo: 'Nome' },
      { chave: 'crm', rotulo: 'CRM' },
      { chave: 'especialidade', rotulo: 'Especialidade' },
      { chave: 'telefone', rotulo: 'Telefone' },
      { chave: 'email', rotulo: 'E-mail' }
    ],
    campos: [
      { name: 'nome', label: 'Nome', tipo: 'text', obrigatorio: true, inteiro: true },
      { name: 'crm', label: 'CRM', tipo: 'text', obrigatorio: true },
      { name: 'especialidade', label: 'Especialidade', tipo: 'select', opcoes: ESPECIALIDADES, obrigatorio: true },
      { name: 'telefone', label: 'Telefone', tipo: 'tel' },
      { name: 'email', label: 'E-mail', tipo: 'email' }
    ]
  },

  convenios: {
    servico: api.convenios,
    titulo: 'Convênios',
    subtitulo: 'Planos aceitos e validade das carteiras.',
    singular: 'convênio',
    rotuloNovo: 'Novo convênio',
    rotuloLinha: (l) => l.nome,
    mensagens: { criado: 'Convênio cadastrado com sucesso.', atualizado: 'Convênio atualizado com sucesso.', excluido: 'Convênio excluído com sucesso.' },
    perfis: { criar: PAPEIS.ADMIN, editar: PAPEIS.ADMIN, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'nome', rotulo: 'Nome' },
      { chave: 'validadeCarteira', rotulo: 'Validade da carteira', formato: (v) => data(v) },
      { chave: 'vencido', rotulo: 'Situação', selo: (v) => (v ? 'Vencida' : 'Válida') },
      { chave: 'telefone', rotulo: 'Telefone' }
    ],
    campos: [
      { name: 'nome', label: 'Nome', tipo: 'text', obrigatorio: true, inteiro: true },
      { name: 'validadeCarteira', label: 'Validade da carteira', tipo: 'date' },
      { name: 'telefone', label: 'Telefone', tipo: 'tel' }
    ]
  },

  medicamentos: {
    servico: api.medicamentos,
    titulo: 'Medicamentos',
    subtitulo: 'Catálogo usado nas prescrições.',
    singular: 'medicamento',
    rotuloNovo: 'Novo medicamento',
    rotuloLinha: (l) => l.nome,
    mensagens: { criado: 'Medicamento cadastrado com sucesso.', atualizado: 'Medicamento atualizado com sucesso.', excluido: 'Medicamento excluído com sucesso.' },
    perfis: { criar: PAPEIS.ADMIN, editar: PAPEIS.ADMIN, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'nome', rotulo: 'Nome' },
      { chave: 'contraindicacoes', rotulo: 'Contraindicações', truncar: true },
      { chave: 'interacoesMedicamentosas', rotulo: 'Interações medicamentosas', truncar: true }
    ],
    campos: [
      { name: 'nome', label: 'Nome', tipo: 'text', obrigatorio: true, inteiro: true },
      { name: 'contraindicacoes', label: 'Contraindicações', tipo: 'textarea' },
      { name: 'interacoesMedicamentosas', label: 'Interações medicamentosas', tipo: 'textarea', ajuda: 'Informe os medicamentos que interagem; a prescrição exibirá alerta.' }
    ]
  },

  salas: {
    servico: api.salas,
    titulo: 'Salas',
    subtitulo: 'Consultórios, salas de exame, cirurgia e internação.',
    singular: 'sala',
    rotuloNovo: 'Nova sala',
    rotuloLinha: (l) => `Sala ${l.numero}`,
    mensagens: { criado: 'Sala cadastrada com sucesso.', atualizado: 'Sala atualizada com sucesso.', excluido: 'Sala excluída com sucesso.' },
    perfis: { criar: PAPEIS.ADMIN, editar: PAPEIS.ADMIN, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'numero', rotulo: 'Número' },
      { chave: 'tipo', rotulo: 'Tipo' },
      { chave: 'status', rotulo: 'Status', selo: true }
    ],
    campos: [
      { name: 'numero', label: 'Número', tipo: 'text', obrigatorio: true },
      { name: 'tipo', label: 'Tipo', tipo: 'select', opcoes: TIPOS_SALA, obrigatorio: true },
      { name: 'status', label: 'Status', tipo: 'select', opcoes: STATUS_SALA, obrigatorio: true, somente: 'editar' },
      { name: 'vincularLeito', label: 'Criar também um leito com o mesmo número', tipo: 'checkbox', somente: 'criar' },
      { name: 'ala', label: 'Ala do leito', tipo: 'text', somente: 'criar', ajuda: 'Obrigatória apenas se for criar o leito.' }
    ]
  },

  leitos: {
    servico: api.leitos,
    titulo: 'Leitos',
    subtitulo: 'Mapa de leitos e situação de ocupação.',
    singular: 'leito',
    rotuloNovo: 'Novo leito',
    rotuloLinha: (l) => `Leito ${l.numero}`,
    mensagens: { criado: 'Leito cadastrado com sucesso.', atualizado: 'Leito atualizado com sucesso.', excluido: 'Leito excluído com sucesso.' },
    perfis: { criar: PAPEIS.ADMIN, editar: PAPEIS.ADMIN, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'numero', rotulo: 'Número' },
      { chave: 'ala', rotulo: 'Ala' },
      { chave: 'status', rotulo: 'Status', selo: true },
      { chave: 'pacienteAtual', rotulo: 'Paciente atual' }
    ],
    campos: [
      { name: 'numero', label: 'Número', tipo: 'text', obrigatorio: true },
      { name: 'ala', label: 'Ala', tipo: 'text', obrigatorio: true }
    ],
    acoes: [
      {
        rotulo: 'Alterar status',
        titulo: 'Alterar status do leito',
        perfis: PAPEIS.ASSISTENCIAL,
        campos: [{ name: 'status', label: 'Novo status', tipo: 'select', opcoes: STATUS_LEITO, obrigatorio: true }],
        valores: (l) => ({ status: l.status }),
        executar: (l, f) => api.leitos.patch(l.id, 'status', { status: f.status }),
        sucesso: 'Status do leito atualizado com sucesso.'
      }
    ]
  },

  insumos: {
    servico: api.insumos,
    titulo: 'Estoque de insumos',
    subtitulo: 'Controle de quantidades, entradas, saídas e uso em leitos.',
    singular: 'insumo',
    rotuloNovo: 'Novo insumo',
    rotuloLinha: (l) => l.nome,
    mensagens: { criado: 'Insumo cadastrado com sucesso.', atualizado: 'Insumo atualizado com sucesso.', excluido: 'Insumo excluído com sucesso.' },
    perfis: { criar: PAPEIS.ESTOQUE, editar: PAPEIS.ESTOQUE, excluir: [] },
    colunas: [
      { chave: 'nome', rotulo: 'Insumo' },
      { chave: 'quantidadeEstoque', rotulo: 'Em estoque' },
      { chave: 'valorUnitario', rotulo: 'Valor unitário', formato: (v) => moeda(v) },
      { chave: 'estoqueCritico', rotulo: 'Situação', selo: (v) => (v ? 'Crítico' : 'Normal') }
    ],
    campos: [
      { name: 'nome', label: 'Nome', tipo: 'text', obrigatorio: true, inteiro: true },
      { name: 'quantidadeInicial', label: 'Quantidade inicial', tipo: 'number', obrigatorio: true, min: 0, step: 1, somente: 'criar' },
      { name: 'valorUnitario', label: 'Valor unitário (R$)', tipo: 'number', obrigatorio: true, min: 0, step: '0.01' }
    ],
    acoes: [
      {
        rotulo: 'Movimentar',
        titulo: 'Movimentar estoque',
        perfis: PAPEIS.ESTOQUE,
        campos: [
          { name: 'tipo', label: 'Tipo de movimentação', tipo: 'select', opcoes: [{ value: 'entrada', label: 'Entrada' }, { value: 'saida', label: 'Saída' }], obrigatorio: true },
          { name: 'quantidade', label: 'Quantidade', tipo: 'number', obrigatorio: true, min: 1, step: 1 }
        ],
        executar: (l, f) => api.insumos.post(l.id, 'movimentacoes', { tipo: f.tipo, quantidade: f.quantidade }),
        sucesso: 'Movimentação registrada com sucesso.'
      },
      {
        rotulo: 'Registrar uso',
        titulo: 'Registrar uso em um leito',
        perfis: PAPEIS.ESTOQUE,
        campos: [
          { name: 'idLeito', label: 'Leito', tipo: 'select', opcoes: opcoesLeitos, obrigatorio: true },
          { name: 'quantidade', label: 'Quantidade usada', tipo: 'number', obrigatorio: true, min: 1, step: 1 }
        ],
        executar: (l, f) => api.insumos.post(l.id, 'usos', { idLeito: f.idLeito, quantidade: f.quantidade }),
        sucesso: 'Uso do insumo registrado com sucesso.'
      }
    ]
  },

  usuarios: {
    servico: api.usuarios,
    titulo: 'Usuários',
    subtitulo: 'Contas de acesso e perfis de permissão.',
    singular: 'usuário',
    rotuloNovo: 'Novo usuário',
    rotuloLinha: (l) => l.nome,
    mensagens: { criado: 'Usuário cadastrado com sucesso.', atualizado: 'Usuário atualizado com sucesso.', excluido: 'Usuário excluído com sucesso.' },
    perfis: { criar: PAPEIS.ADMIN, editar: PAPEIS.ADMIN, excluir: PAPEIS.ADMIN },
    colunas: [
      { chave: 'nome', rotulo: 'Nome' },
      { chave: 'email', rotulo: 'E-mail' },
      { chave: 'perfil', rotulo: 'Perfil', formato: (v) => NOME_PERFIL[v] ?? v },
      { chave: 'ativo', rotulo: 'Ativo', formato: (v) => simNao(v) },
      { chave: 'bloqueado', rotulo: 'Acesso', selo: (v) => (v ? 'Bloqueado' : 'Normal') }
    ],
    campos: [
      { name: 'nome', label: 'Nome', tipo: 'text', obrigatorio: true, inteiro: true },
      { name: 'email', label: 'E-mail', tipo: 'email', obrigatorio: true, somente: 'criar' },
      { name: 'senha', label: 'Senha', tipo: 'password', obrigatorio: true, somente: 'criar', ajuda: 'A API valida a força da senha.' },
      { name: 'perfil', label: 'Perfil', tipo: 'select', opcoes: LISTA_PERFIS, obrigatorio: true },
      { name: 'ativo', label: 'Usuário ativo', tipo: 'checkbox', padrao: true, somente: 'editar' }
    ],
    acoes: [
      {
        rotulo: 'Redefinir senha',
        titulo: 'Redefinir senha',
        perfis: PAPEIS.ADMIN,
        campos: [{ name: 'novaSenha', label: 'Nova senha', tipo: 'password', obrigatorio: true }],
        executar: (l, f) => api.usuarios.patch(l.id, 'senha', { novaSenha: f.novaSenha }),
        sucesso: 'Senha redefinida com sucesso.'
      }
    ]
  }
}
