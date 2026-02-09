/**
 * Hook que gerencia o storage da organização: arquivo local (File System API)
 * ou localStorage como fallback. Salva automaticamente a cada alteração.
 */
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  getOrganizacao,
  saveOrganizacao,
  parseOrganizacaoFromRaw
} from './storage'
import {
  getFileHandle,
  getSavesFolderHandle,
  saveFileHandle,
  saveSavesFolderHandle,
  clearFileHandle,
  pickExistingFile,
  pickOrCreateFile,
  pickSavesFolder,
  readFromFile,
  readFromSavesFolder,
  writeToFile,
  writeToSavesFolder,
  requestPermission,
  isFileSystemAccessSupported
} from './fileStorage'

const STORAGE_MODE = { FILE: 'file', LOCAL: 'local' }
const STORAGE_TYPE = { SAVES_FOLDER: 'saves', SINGLE_FILE: 'file' }

export function useOrganizacaoStorage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [storageMode, setStorageMode] = useState(STORAGE_MODE.LOCAL)
  const [fileName, setFileName] = useState(null)
  const [storageType, setStorageType] = useState(null)
  const handleRef = useRef(null)
  const storageTypeRef = useRef(null)
  const saveTimeoutRef = useRef(null)

  const saveToStorage = useCallback(async (handle, payload, isSavesFolder) => {
    if (!handle) return
    try {
      if (isSavesFolder) {
        await writeToSavesFolder(handle, payload)
      } else {
        await writeToFile(handle, payload)
      }
    } catch (e) {
      console.error('Erro ao salvar no arquivo:', e)
      setError('Não foi possível salvar no arquivo. Permissão pode ter expirado.')
    }
  }, [])

  const saveData = useCallback((payload) => {
    const toSave = { ...payload }
    if (toSave.metadata) toSave.metadata.updatedAt = new Date().toISOString()
    if (handleRef.current) {
      const isSavesFolder = storageTypeRef.current === STORAGE_TYPE.SAVES_FOLDER
      saveToStorage(handleRef.current, toSave, isSavesFolder)
      setStorageMode(STORAGE_MODE.FILE)
    }
    saveOrganizacao(toSave)
    if (!handleRef.current) setStorageMode(STORAGE_MODE.LOCAL)
  }, [saveToStorage])

  const debouncedSave = useCallback((payload) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    saveTimeoutRef.current = setTimeout(() => {
      saveData(payload)
      saveTimeoutRef.current = null
    }, 300)
  }, [saveData])

  const setDataAndSave = useCallback((updater) => {
    setData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      if (next) debouncedSave(next)
      return next
    })
  }, [debouncedSave])

  const loadFromHandle = useCallback(async (handle, isSavesFolder = false) => {
    try {
      const raw = isSavesFolder ? await readFromSavesFolder(handle) : await readFromFile(handle)
      const parsed = parseOrganizacaoFromRaw(raw)
      if (parsed) {
        setData(parsed)
        saveOrganizacao(parsed)
        handleRef.current = handle
        storageTypeRef.current = isSavesFolder ? STORAGE_TYPE.SAVES_FOLDER : STORAGE_TYPE.SINGLE_FILE
        setStorageType(storageTypeRef.current)
        setStorageMode(STORAGE_MODE.FILE)
        setFileName(isSavesFolder ? `Saves/${handle.name || 'controlelifeqa-organizacao.json'}` : handle.name)
        return true
      }
    } catch (e) {
      console.error('Erro ao ler arquivo:', e)
      setError('Não foi possível ler o arquivo.')
    }
    return false
  }, [])

  const initStorage = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let ok = false
      const savesFolder = await getSavesFolderHandle()
      if (savesFolder && isFileSystemAccessSupported()) {
        const permitted = await requestPermission(savesFolder)
        if (permitted) {
          ok = await loadFromHandle(savesFolder, true)
        }
      }
      if (!ok) {
        const fileHandle = await getFileHandle()
        if (fileHandle && isFileSystemAccessSupported()) {
          const permitted = await requestPermission(fileHandle)
          if (permitted) {
            ok = await loadFromHandle(fileHandle, false)
          }
        }
      }
      if (!ok) {
        await clearFileHandle()
        handleRef.current = null
        storageTypeRef.current = null
        setStorageType(null)
        setData(getOrganizacao())
        setStorageMode(STORAGE_MODE.LOCAL)
        setFileName(null)
      }
    } catch (e) {
      console.error('Erro ao inicializar storage:', e)
      setData(getOrganizacao())
      setStorageMode(STORAGE_MODE.LOCAL)
    }
    setLoading(false)
  }, [loadFromHandle])

  useEffect(() => {
    initStorage()
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current)
    }
  }, [initStorage])

  const chooseSavesFolder = useCallback(async () => {
    if (!isFileSystemAccessSupported()) {
      setError('Seu navegador não suporta salvamento em arquivo. Use Chrome ou Edge.')
      return false
    }
    try {
      const dirHandle = await pickSavesFolder()
      if (!dirHandle) return false
      const currentData = data || getOrganizacao()
      await writeToSavesFolder(dirHandle, currentData)
      await saveSavesFolderHandle(dirHandle)
      handleRef.current = dirHandle
      storageTypeRef.current = STORAGE_TYPE.SAVES_FOLDER
      setStorageType(STORAGE_TYPE.SAVES_FOLDER)
      setData(currentData)
      setStorageMode(STORAGE_MODE.FILE)
      setFileName('Saves/controlelifeqa-organizacao.json')
      setError(null)
      return true
    } catch (e) {
      setError(e?.message || 'Erro ao configurar pasta Saves.')
      return false
    }
  }, [data])

  const chooseExistingFile = useCallback(async () => {
    if (!isFileSystemAccessSupported()) {
      setError('Seu navegador não suporta salvamento em arquivo. Use Chrome ou Edge.')
      return false
    }
    try {
      const handle = await pickExistingFile()
      if (!handle) return false
      const ok = await loadFromHandle(handle, false)
      if (ok) {
        await saveFileHandle(handle)
        setError(null)
        return true
      }
    } catch (e) {
      setError(e?.message || 'Erro ao abrir arquivo.')
    }
    return false
  }, [loadFromHandle])

  const chooseNewFile = useCallback(async () => {
    if (!isFileSystemAccessSupported()) {
      setError('Seu navegador não suporta salvamento em arquivo. Use Chrome ou Edge.')
      return false
    }
    try {
      const handle = await pickOrCreateFile()
      if (!handle) return false
      const currentData = data || getOrganizacao()
      await writeToFile(handle, currentData)
      await saveFileHandle(handle)
      handleRef.current = handle
      storageTypeRef.current = STORAGE_TYPE.SINGLE_FILE
      setStorageType(STORAGE_TYPE.SINGLE_FILE)
      setData(currentData)
      setStorageMode(STORAGE_MODE.FILE)
      setFileName(handle.name)
      setError(null)
      return true
    } catch (e) {
      setError(e?.message || 'Erro ao criar arquivo.')
      return false
    }
  }, [data])

  const switchToLocalStorage = useCallback(async () => {
    const currentData = data || getOrganizacao()
    saveOrganizacao(currentData)
    await clearFileHandle()
    handleRef.current = null
    storageTypeRef.current = null
    setStorageType(null)
    setStorageMode(STORAGE_MODE.LOCAL)
    setFileName(null)
    setData(currentData)
    setError(null)
  }, [data])

  return {
    data,
    setData: setDataAndSave,
    loading,
    error,
    storageMode,
    fileName,
    fileSupported: isFileSystemAccessSupported(),
    chooseSavesFolder,
    chooseExistingFile,
    chooseNewFile,
    switchToLocalStorage,
    clearError: () => setError(null)
  }
}
