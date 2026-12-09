import { ref } from 'vue'
import { useNotificacoes } from '@/stores/notificacoes'
import { mensagemDeErro } from '@/services/http'

/**
 * Executa uma operação da API e dá feedback ao usuário (toast de sucesso ou de erro).
 * Devolve a resposta em caso de sucesso e null em caso de falha.
 */
export function useAcao() {
  const notificacoes = useNotificacoes()
  const ocupado = ref(false)
  const erro = ref('')

  async function executar(operacao, { sucesso } = {}) {
    ocupado.value = true
    erro.value = ''
    try {
      const resposta = await operacao()
      const texto = typeof sucesso === 'function' ? sucesso(resposta) : sucesso
      notificacoes.sucesso(texto || resposta?.message || 'Operação realizada com sucesso.')
      return resposta ?? true
    } catch (e) {
      erro.value = mensagemDeErro(e)
      notificacoes.erro(erro.value)
      return null
    } finally {
      ocupado.value = false
    }
  }

  function limpar() {
    erro.value = ''
  }

  return { executar, ocupado, erro, limpar }
}
