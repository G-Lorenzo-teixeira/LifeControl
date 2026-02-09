const STORAGE_KEYS = {
  FINANCAS: 'controlelifeqa_financas',
  ORGANIZACAO: 'controlelifeqa_organizacao',
  OWNER_ID: 'controlelifeqa_owner_id',
}

export const COR_SEM_TAG = '#87CEEB' // azul claro para itens sem tag
export const SCHEMA_VERSION = 1

const TAGS_PADRAO = [
  { id: 'tag-tarefa', nome: 'Tarefa', cor: '#DB2813' },
  { id: 'tag-estudo', nome: 'Estudo', cor: '#FFE600' },
]

/** UUID para IDs únicos (evita colisão ao mesclar calendários no futuro) */
export function uuid() {
  if (typeof crypto?.randomUUID === 'function') return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

/** Owner único por instalação - usado no futuro para integrar calendários entre pessoas */
export function getOrCreateOwnerId() {
  try {
    let id = localStorage.getItem(STORAGE_KEYS.OWNER_ID)
    if (!id) {
      id = uuid()
      localStorage.setItem(STORAGE_KEYS.OWNER_ID, id)
    }
    return id
  } catch {
    return uuid()
  }
}

const ownerId = getOrCreateOwnerId()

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

/** Metadata e campos para futuro compartilhamento/integração de calendários */
function normalizeMetadata(data) {
  const now = new Date().toISOString()
  if (!data.metadata) {
    data.metadata = {
      schemaVersion: SCHEMA_VERSION,
      ownerId: ownerId,
      createdAt: now,
      updatedAt: now
    }
  } else {
    data.metadata.schemaVersion = data.metadata.schemaVersion ?? SCHEMA_VERSION
    data.metadata.ownerId = data.metadata.ownerId ?? ownerId
    data.metadata.updatedAt = data.metadata.updatedAt ?? now
  }
  return data
}

/** Adiciona ownerId em itens que não têm (para merge futuro). Não sobrescreve timestamps. */
function ensureItemMetadata(item, defaultOwnerId) {
  const oid = defaultOwnerId || ownerId
  const out = { ...item }
  if (out.ownerId == null) out.ownerId = oid
  return out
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

export function normalizeOrganizacao(data) {
  if (!data) return null
  data = migrarEstudosParaRotina(data)
  data = normalizeMetadata(data)
  const oid = data.metadata?.ownerId ?? ownerId
  if (!Array.isArray(data.tags) || data.tags.length === 0) data.tags = [...TAGS_PADRAO]
  data.tags = data.tags.map(t => ({ ...t, cor: t.cor || COR_SEM_TAG }))
  data.metas = (data.metas || []).map(m => ensureItemMetadata({
    ...m,
    tagIds: m.tagIds || [],
    hora: m.hora || m.horaInicio || '',
    horaInicio: m.horaInicio || m.hora || '',
    horaFim: m.horaFim || '',
    diaInteiro: m.diaInteiro || false
  }, oid))
  data.rotina = (data.rotina || []).map(r => {
    const dataInicio = r.dataInicio || (r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : null)
    const base = {
      ...r,
      tagIds: r.tagIds || [],
      titulo: r.titulo ?? r.materia ?? '',
      hora: r.hora || r.horaInicio || '',
      horaInicio: r.horaInicio || r.hora || '',
      horaFim: r.horaFim || '',
      diaInteiro: r.diaInteiro || false,
      dataInicio: dataInicio || null,
      excluirEmDatas: r.excluirEmDatas || [],
      excluidaAPartirDe: r.excluidaAPartirDe || null
    }
    if (!base.periodicidade) {
      base.periodicidade = 'semanal'
      base.diasSemana = r.diaSemana !== undefined ? [r.diaSemana] : []
    }
    return ensureItemMetadata(base, oid)
  })
  return data
}

export function getOrganizacao() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORGANIZACAO)
    let data = raw ? JSON.parse(raw) : null
    if (!data) {
      return normalizeOrganizacao({ rotina: [], metas: [], tags: [...TAGS_PADRAO] })
    }
    return normalizeOrganizacao(data)
  } catch {
    return normalizeOrganizacao({ rotina: [], metas: [], tags: [...TAGS_PADRAO] })
  }
}

export function saveOrganizacao(data) {
  const toSave = { ...data }
  if (toSave.metadata) toSave.metadata.updatedAt = new Date().toISOString()
  localStorage.setItem(STORAGE_KEYS.ORGANIZACAO, JSON.stringify(toSave))
}

/** Converte dados brutos (ex: do arquivo) para formato normalizado */
export function parseOrganizacaoFromRaw(raw) {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
    return normalizeOrganizacao(parsed)
  } catch {
    return null
  }
}
