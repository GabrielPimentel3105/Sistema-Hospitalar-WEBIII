import { ref } from 'vue'
import { mensagemDeErro } from '@/services/http'

/** Carrega dados de uma leitura da API, expondo estados de carregamento e de erro. */
export function useCarregar(leitura) {
  const dados = ref(null)
  const carregando = ref(false)
  const erro = ref('')

  async function carregar(...argumentos) {
    carregando.value = true
    erro.value = ''
    try {
      const resposta = await leitura(...argumentos)
      dados.value = resposta.data
    } catch (e) {
      erro.value = mensagemDeErro(e)
    } finally {
      carregando.value = false
    }
  }

  return { dados, carregando, erro, carregar }
}
