// Formatadores de exibição. As datas da API chegam como "aaaa-mm-dd" (sem fuso),
// por isso não passam por new Date(): isso evitaria o deslocamento de um dia.
export function data(valor) {
  if (typeof valor !== 'string' || valor.length < 10) return '—'
  const [ano, mes, dia] = valor.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

export function hora(valor) {
  return valor ? String(valor).slice(0, 5) : '—'
}

export function dataHora(valor) {
  if (!valor) return '—'
  const d = new Date(valor)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function moeda(valor) {
  if (valor === null || valor === undefined) return '—'
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function simNao(valor) {
  return valor ? 'Sim' : 'Não'
}

export function texto(valor) {
  return valor === null || valor === undefined || valor === '' ? '—' : valor
}

export function hojeISO() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export function semAcento(valor) {
  return String(valor ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}
