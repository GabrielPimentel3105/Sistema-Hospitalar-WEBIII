<script setup>
import StatusBadge from './StatusBadge.vue'

// colunas: [{ chave, rotulo, formato?: (valor, linha) => texto, selo?: true | (valor, linha) => texto, truncar?: true }]
defineProps({
  colunas: { type: Array, required: true },
  linhas: { type: Array, default: () => [] },
  carregando: { type: Boolean, default: false },
  erro: { type: String, default: '' },
  vazio: { type: String, default: 'Nenhum registro encontrado.' },
  chaveLinha: { type: String, default: 'id' },
  comAcoes: { type: Boolean, default: false }
})
const emit = defineEmits(['tentar-novamente'])

function valorDe(coluna, linha) {
  const bruto = linha[coluna.chave]
  if (typeof coluna.selo === 'function') return coluna.selo(bruto, linha)
  if (coluna.formato) return coluna.formato(bruto, linha)
  return bruto === null || bruto === undefined || bruto === '' ? '—' : bruto
}
</script>

<template>
  <div v-if="erro" class="alerta-erro" role="alert">
    <p>{{ erro }}</p>
    <button type="button" class="btn btn-pequeno" style="margin-top: .5rem" @click="emit('tentar-novamente')">Tentar novamente</button>
  </div>
  <div v-else-if="carregando && linhas.length === 0" class="tabela-rolavel">
    <div class="estado-carregando" role="status"><span class="giro" /> Carregando…</div>
  </div>
  <div v-else-if="linhas.length === 0" class="tabela-rolavel">
    <p class="estado-vazio">{{ vazio }}</p>
  </div>
  <div v-else class="tabela-rolavel" :aria-busy="carregando">
    <table class="tabela tabela-responsiva">
      <thead>
        <tr>
          <th v-for="coluna in colunas" :key="coluna.chave" scope="col">{{ coluna.rotulo }}</th>
          <th v-if="comAcoes" scope="col" class="coluna-acoes">Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(linha, indice) in linhas" :key="linha[chaveLinha] ?? indice">
          <td v-for="coluna in colunas" :key="coluna.chave" :data-rotulo="coluna.rotulo" :class="{ truncar: coluna.truncar }" :title="coluna.truncar ? String(valorDe(coluna, linha)) : undefined">
            <slot :name="`celula-${coluna.chave}`" :linha="linha" :valor="linha[coluna.chave]">
              <StatusBadge v-if="coluna.selo" :valor="valorDe(coluna, linha)" />
              <template v-else>{{ valorDe(coluna, linha) }}</template>
            </slot>
          </td>
          <td v-if="comAcoes" class="coluna-acoes">
            <div class="acoes-linha"><slot name="acoes" :linha="linha" /></div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
