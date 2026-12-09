<script setup>
import { reactive, ref, onMounted } from 'vue'
import { mensagemDeErro } from '@/services/http'

/*
 * Formulário dirigido por configuração. Cada campo:
 * { name, label, tipo: text|textarea|email|password|tel|number|date|time|select|checkbox,
 *   obrigatorio, opcoes (lista ou função async), vazio (rótulo da opção em branco), padrao,
 *   ajuda, inteiro (ocupa a linha toda), min, max, step, maxlength, pattern, placeholder }
 * Ao enviar, emite "enviar" com o corpo JSON pronto para a API.
 */
const props = defineProps({
  campos: { type: Array, required: true },
  valores: { type: Object, default: () => ({}) },
  ocupado: { type: Boolean, default: false },
  erro: { type: String, default: '' },
  textoEnviar: { type: String, default: 'Salvar' }
})
const emit = defineEmits(['enviar', 'cancelar'])

const form = reactive({})
const listas = reactive({})
const falhaOpcoes = ref('')

const normalizar = (o) => (typeof o === 'object' && o !== null ? o : { value: o, label: o })

for (const campo of props.campos) {
  const inicial = props.valores?.[campo.name]
  form[campo.name] = inicial ?? campo.padrao ?? (campo.tipo === 'checkbox' ? false : '')
}

onMounted(async () => {
  for (const campo of props.campos) {
    if (campo.tipo !== 'select') continue
    try {
      const origem = typeof campo.opcoes === 'function' ? await campo.opcoes() : campo.opcoes ?? []
      listas[campo.name] = origem.map(normalizar)
    } catch (e) {
      listas[campo.name] = []
      falhaOpcoes.value = mensagemDeErro(e)
    }
  }
})

function montarCorpo() {
  const corpo = {}
  for (const campo of props.campos) {
    const valor = form[campo.name]
    if (campo.tipo === 'checkbox') corpo[campo.name] = !!valor
    else if (campo.tipo === 'number') corpo[campo.name] = valor === '' || valor === null ? null : Number(valor)
    else if (campo.tipo === 'select') corpo[campo.name] = valor === '' ? null : valor
    else {
      const texto = typeof valor === 'string' ? valor.trim() : valor
      // Campos de texto obrigatórios vão como "" (a API valida); os opcionais vão como null.
      corpo[campo.name] = texto === '' && !campo.obrigatorio ? null : texto
    }
  }
  return corpo
}

function enviar() {
  emit('enviar', montarCorpo())
}
</script>

<template>
  <form @submit.prevent="enviar">
    <div v-if="falhaOpcoes" class="alerta-aviso" role="alert" style="margin-bottom: .8rem">
      Algumas listas não puderam ser carregadas: {{ falhaOpcoes }}
    </div>
    <div class="campos">
      <template v-for="campo in campos" :key="campo.name">
        <div v-if="campo.tipo === 'checkbox'" class="campo inteiro">
          <div class="campo-checkbox">
            <input :id="`campo-${campo.name}`" v-model="form[campo.name]" type="checkbox" />
            <label :for="`campo-${campo.name}`">{{ campo.label }}</label>
          </div>
          <span v-if="campo.ajuda" class="ajuda">{{ campo.ajuda }}</span>
        </div>

        <div v-else class="campo" :class="{ inteiro: campo.inteiro || campo.tipo === 'textarea' }">
          <label :for="`campo-${campo.name}`">
            {{ campo.label }}<span v-if="campo.obrigatorio" class="obrigatorio" aria-hidden="true"> *</span>
          </label>

          <select v-if="campo.tipo === 'select'" :id="`campo-${campo.name}`" v-model="form[campo.name]" :required="campo.obrigatorio">
            <option value="">{{ campo.vazio ?? 'Selecione…' }}</option>
            <option v-for="opcao in listas[campo.name] ?? []" :key="opcao.value" :value="opcao.value">{{ opcao.label }}</option>
          </select>
          <textarea v-else-if="campo.tipo === 'textarea'" :id="`campo-${campo.name}`" v-model="form[campo.name]" :required="campo.obrigatorio" :maxlength="campo.maxlength" :placeholder="campo.placeholder" />
          <input
            v-else
            :id="`campo-${campo.name}`"
            v-model="form[campo.name]"
            :type="campo.tipo ?? 'text'"
            :required="campo.obrigatorio"
            :min="campo.min"
            :max="campo.max"
            :step="campo.step"
            :maxlength="campo.maxlength"
            :pattern="campo.pattern"
            :placeholder="campo.placeholder"
            :autocomplete="campo.tipo === 'password' ? 'new-password' : 'off'"
          />
          <span v-if="campo.ajuda" class="ajuda">{{ campo.ajuda }}</span>
        </div>
      </template>
    </div>

    <p v-if="erro" class="alerta-erro" role="alert" style="margin-top: .9rem">{{ erro }}</p>

    <div class="acoes-formulario">
      <button type="button" class="btn" :disabled="ocupado" @click="emit('cancelar')">Cancelar</button>
      <button type="submit" class="btn btn-primario" :disabled="ocupado">{{ ocupado ? 'Salvando…' : textoEnviar }}</button>
    </div>
  </form>
</template>
