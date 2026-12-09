import { defineStore } from 'pinia'

let proximoId = 1

export const useNotificacoes = defineStore('notificacoes', {
  state: () => ({ itens: [] }),
  actions: {
    adicionar(tipo, mensagem, duracao) {
      const id = proximoId++
      this.itens.push({ id, tipo, mensagem })
      if (duracao > 0) setTimeout(() => this.remover(id), duracao)
      return id
    },
    remover(id) {
      this.itens = this.itens.filter((item) => item.id !== id)
    },
    sucesso(mensagem) {
      return this.adicionar('sucesso', mensagem, 5000)
    },
    erro(mensagem) {
      return this.adicionar('erro', mensagem, 9000)
    },
    aviso(mensagem) {
      return this.adicionar('aviso', mensagem, 9000)
    },
    info(mensagem) {
      return this.adicionar('info', mensagem, 5000)
    }
  }
})
