const STORAGE_KEYS = {
  FINANCAS: 'controlelifeqa_financas',
  ORGANIZACAO: 'controlelifeqa_organizacao',
}

const TAGS_PADRAO = [
  { id: 'tag-tarefa', nome: 'Tarefa' },
  { id: 'tag-estudo', nome: 'Estudo' },
]

function migrarEstudosParaRotina(data) {
  if (Array.isArray(data.estudos) && !Array.isArray(data.rotina)) {
    data.rotina = data.estudos.map(e => ({
      ...e,
      tagIds: e.tagIds || [],
      titulo: e.titulo || e.materia || '',
    }))
  }
  if (!Array.isArray(data.rotina)) data.rotina = []
  return data
}

export function getFinancas() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FINANCAS)
    return data ? JSON.parse(data) : { transacoes: [], saldoInicial: 0 }
  } catch {
    return { transacoes: [], saldoInicial: 0 }
  }
}

export function saveFinancas(data) {
  localStorage.setItem(STORAGE_KEYS.FINANCAS, JSON.stringify(data))
}

export function getOrganizacao() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORGANIZACAO)
    let data = raw ? JSON.parse(raw) : null
    if (!data) {
      return { rotina: [], metas: [], tags: [...TAGS_PADRAO] }
    }
    if (!Array.isArray(data.tags) || data.tags.length === 0) {
      data.tags = [...TAGS_PADRAO]
    }
    data.metas = (data.metas || []).map(m => ({ ...m, tagIds: m.tagIds || [] }))
    data = migrarEstudosParaRotina(data)
    data.rotina = (data.rotina || []).map(r => ({ ...r, tagIds: r.tagIds || [], titulo: r.titulo ?? r.materia ?? '' }))
    return data
  } catch {
    return { rotina: [], metas: [], tags: [...TAGS_PADRAO] }
  }
}

export function saveOrganizacao(data) {
  localStorage.setItem(STORAGE_KEYS.ORGANIZACAO, JSON.stringify(data))
}
