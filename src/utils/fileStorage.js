/**
 * File Storage - File System Access API + IndexedDB
 * Persiste o handle do arquivo em IndexedDB para reutilização entre sessões.
 * Chrome/Edge suportam; Firefox/Safari não.
 */

const DB_NAME = 'controlelifeqa_filestorage'
const DB_VERSION = 1
const STORE_NAME = 'handles'
const HANDLE_KEY = 'organizacao'
const SAVES_FOLDER_KEY = 'savesFolder'
const PASTA_SAVES = 'Saves'
const ARQUIVO_ORGANIZACAO = 'controlelifeqa-organizacao.json'

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onsuccess = () => resolve(req.result)
    req.onupgradeneeded = (e) => {
      const db = e.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
  })
}

export async function saveFileHandle(handle) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.put(handle, HANDLE_KEY)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => reject(tx.error)
  })
}

export async function getFileHandle() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(HANDLE_KEY)
    req.onsuccess = () => { db.close(); resolve(req.result || null) }
    req.onerror = () => reject(req.error)
  })
}

export async function clearFileHandle() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.delete(HANDLE_KEY)
    store.delete(SAVES_FOLDER_KEY)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => reject(tx.error)
  })
}

export async function saveSavesFolderHandle(handle) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.put(handle, SAVES_FOLDER_KEY)
    store.delete(HANDLE_KEY)
    tx.oncomplete = () => { db.close(); resolve() }
    tx.onerror = () => reject(tx.error)
  })
}

export async function getSavesFolderHandle() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(SAVES_FOLDER_KEY)
    req.onsuccess = () => { db.close(); resolve(req.result || null) }
    req.onerror = () => reject(req.error)
  })
}

export function isFileSystemAccessSupported() {
  return 'showDirectoryPicker' in window && 'showOpenFilePicker' in window
}

/**
 * Solicita permissão para o handle (pode ser silencioso se já concedida)
 */
export async function requestPermission(handle) {
  if (!handle) return false
  try {
    const perm = await handle.requestPermission?.({ mode: 'readwrite' })
    return perm === 'granted'
  } catch {
    return false
  }
}

/**
 * Abre seletor para escolher arquivo JSON existente
 */
export async function pickExistingFile() {
  if (!isFileSystemAccessSupported()) return null
  try {
    const [handle] = await window.showOpenFilePicker({
      types: [{ description: 'JSON Organização', accept: { 'application/json': ['.json'] } }],
      multiple: false
    })
    return handle
  } catch (e) {
    if (e.name === 'AbortError') return null
    throw e
  }
}

/**
 * Abre seletor para escolher pasta base; cria subpasta "Saves" dentro dela.
 * Todos os arquivos (organização, metas) serão salvos em Saves/.
 */
export async function pickSavesFolder() {
  if (!isFileSystemAccessSupported()) return null
  try {
    const parentHandle = await window.showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'documents'
    })
    const savesHandle = await parentHandle.getDirectoryHandle(PASTA_SAVES, { create: true })
    return savesHandle
  } catch (e) {
    if (e.name === 'AbortError') return null
    throw e
  }
}

/**
 * Obtém ou cria o arquivo de organização dentro da pasta Saves
 */
export async function getOrganizacaoFileInFolder(dirHandle) {
  if (!dirHandle) return null
  return dirHandle.getFileHandle(ARQUIVO_ORGANIZACAO, { create: true })
}

/**
 * Lê o arquivo de organização da pasta Saves
 */
export async function readFromSavesFolder(dirHandle) {
  const fileHandle = await dirHandle.getFileHandle(ARQUIVO_ORGANIZACAO)
  const file = await fileHandle.getFile()
  return file.text()
}

/**
 * Escreve no arquivo de organização dentro da pasta Saves
 */
export async function writeToSavesFolder(dirHandle, data) {
  const fileHandle = await dirHandle.getFileHandle(ARQUIVO_ORGANIZACAO, { create: true })
  const writable = await fileHandle.createWritable()
  await writable.write(typeof data === 'string' ? data : JSON.stringify(data, null, 2))
  await writable.close()
}

/**
 * Abre seletor para criar novo arquivo (fallback - fora da pasta Saves)
 */
export async function pickOrCreateFile(suggestedName = ARQUIVO_ORGANIZACAO) {
  if (!isFileSystemAccessSupported()) return null
  try {
    const handle = await window.showSaveFilePicker({
      types: [{ description: 'JSON Organização', accept: { 'application/json': ['.json'] } }],
      suggestedName,
      startIn: 'documents'
    })
    return handle
  } catch (e) {
    if (e.name === 'AbortError') return null
    throw e
  }
}

/**
 * Lê conteúdo do arquivo via handle
 */
export async function readFromFile(handle) {
  const file = await handle.getFile()
  const text = await file.text()
  return text
}

/**
 * Escreve conteúdo no arquivo via handle
 */
export async function writeToFile(handle, data) {
  const writable = await handle.createWritable()
  await writable.write(typeof data === 'string' ? data : JSON.stringify(data, null, 2))
  await writable.close()
}
