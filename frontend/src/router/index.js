import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { PAPEIS } from '@/config/perfis'

// meta.menu = { grupo, rotulo } faz a rota aparecer no menu lateral (filtrada por meta.perfis).
const rotas = [
  { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue'), meta: { publica: true, layout: 'vazio', titulo: 'Entrar' } },
  { path: '/', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { titulo: 'Dashboard', menu: { grupo: 'Painel', rotulo: 'Dashboard' } } },

  { path: '/pacientes', name: 'pacientes', component: () => import('@/views/CrudView.vue'), props: { recurso: 'pacientes' }, meta: { titulo: 'Pacientes', menu: { grupo: 'Atendimento', rotulo: 'Pacientes' } } },
  { path: '/pacientes/:id/prontuario', name: 'prontuario', component: () => import('@/views/ProntuarioView.vue'), props: true, meta: { titulo: 'Prontuário' } },
  { path: '/consultas', name: 'consultas', component: () => import('@/views/ConsultasView.vue'), meta: { titulo: 'Consultas', menu: { grupo: 'Atendimento', rotulo: 'Consultas' } } },
  { path: '/atendimento', name: 'atendimento', component: () => import('@/views/AtendimentoView.vue'), meta: { titulo: 'Triagem e atendimento', menu: { grupo: 'Atendimento', rotulo: 'Triagem e atendimento' } } },
  { path: '/internacoes', name: 'internacoes', component: () => import('@/views/InternacoesView.vue'), meta: { titulo: 'Internações', menu: { grupo: 'Atendimento', rotulo: 'Internações' } } },

  { path: '/leitos', name: 'leitos', component: () => import('@/views/CrudView.vue'), props: { recurso: 'leitos' }, meta: { titulo: 'Leitos', menu: { grupo: 'Estrutura', rotulo: 'Leitos' } } },
  { path: '/salas', name: 'salas', component: () => import('@/views/CrudView.vue'), props: { recurso: 'salas' }, meta: { titulo: 'Salas', menu: { grupo: 'Estrutura', rotulo: 'Salas' } } },
  { path: '/medicos', name: 'medicos', component: () => import('@/views/CrudView.vue'), props: { recurso: 'medicos' }, meta: { titulo: 'Médicos', menu: { grupo: 'Estrutura', rotulo: 'Médicos' } } },
  { path: '/medicamentos', name: 'medicamentos', component: () => import('@/views/CrudView.vue'), props: { recurso: 'medicamentos' }, meta: { titulo: 'Medicamentos', menu: { grupo: 'Estrutura', rotulo: 'Medicamentos' } } },
  { path: '/convenios', name: 'convenios', component: () => import('@/views/CrudView.vue'), props: { recurso: 'convenios' }, meta: { titulo: 'Convênios', menu: { grupo: 'Estrutura', rotulo: 'Convênios' } } },
  { path: '/estoque', name: 'estoque', component: () => import('@/views/CrudView.vue'), props: { recurso: 'insumos' }, meta: { titulo: 'Estoque de insumos', menu: { grupo: 'Estrutura', rotulo: 'Estoque de insumos' } } },

  { path: '/faturamento', name: 'faturamento', component: () => import('@/views/FaturamentoView.vue'), meta: { titulo: 'Faturamento', perfis: PAPEIS.FINANCEIRO, menu: { grupo: 'Administração', rotulo: 'Faturamento' } } },
  { path: '/usuarios', name: 'usuarios', component: () => import('@/views/CrudView.vue'), props: { recurso: 'usuarios' }, meta: { titulo: 'Usuários', perfis: PAPEIS.ADMIN, menu: { grupo: 'Administração', rotulo: 'Usuários' } } },

  { path: '/acesso-negado', name: 'acesso-negado', component: () => import('@/views/AcessoNegadoView.vue'), meta: { titulo: 'Acesso negado' } },
  { path: '/:caminho(.*)*', name: 'nao-encontrada', component: () => import('@/views/NaoEncontradaView.vue'), meta: { titulo: 'Página não encontrada' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes: rotas,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach(async (destino) => {
  const auth = useAuthStore()
  await auth.verificarSessao()

  if (destino.meta.publica) {
    return auth.autenticado ? { name: 'dashboard' } : true
  }
  if (!auth.autenticado) {
    return { name: 'login', query: destino.fullPath !== '/' ? { redirect: destino.fullPath } : {} }
  }
  if (destino.meta.perfis && !auth.pode(destino.meta.perfis)) {
    return { name: 'acesso-negado' }
  }
  return true
})

router.afterEach((destino) => {
  document.title = `${destino.meta.titulo ?? 'Sistema'} · Manus Hospital`
})

export default router
