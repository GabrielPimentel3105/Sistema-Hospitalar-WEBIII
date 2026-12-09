import { defineStore } from 'pinia'

let resolver = null

// Caixa de confirmação compartilhada: const ok = await ui.confirmar({ ... })
export const useUiStore = defineStore('ui', {
  state: () => ({ confirmacao: null }),
  actions: {
    confirmar(opcoes) {
      this.confirmacao = {
        titulo: opcoes.titulo ?? 'Confirmar ação',
        mensagem: opcoes.mensagem ?? '',
        confirmar: opcoes.confirmar ?? 'Confirmar',
        perigo: !!opcoes.perigo
      }
      return new Promise((resolve) => {
        resolver = resolve
      })
    },
    responder(resposta) {
      this.confirmacao = null
      if (resolver) resolver(resposta)
      resolver = null
    }
  }
})
