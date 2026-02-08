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
  saveFileHandle,
  clearFileHandle,
  pickExistingFile,
  pickOrCreateFile,
  readFromFile,
  writeToFile,
  requestPermission,
  isFileSystemAccessSupported
} from './fileStorage'

const STORAGE_MODE = { FILE: 'file', LOCAL: 'local' }

export function useOrganizacaoStorage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [storageMode, setStorageMode] = useState(STORAGE_MODE.LOCAL)
  const [fileName, setFileName] = useState(null)
  const handleRef = useRef(null)
  const saveTimeoutRef = useRef(null)

  const saveToFile = useCallback(async (handle, payload) => {
    if (!handle) return
    try {
      await writeToFile(handle, payload)
    } catch (e) {
      console.error('Erro ao salvar no arquivo:', e)
      setError('Não foi possível salvar no arquivo. Permissão pode ter expirado.')
    }
  }, [])

  const saveData = useCallback((payload) => {
    const toSave = { ...payload }
    if (toSave.metadata) toSave.metadata.updatedAt = new Date().toISOString()
    if (handleRef.current) {
      saveToFile(handleRef.current, toSave)
      setStorageMode(STORAGE_MODE.FILE)
    }
    saveOrganizacao(toSave)
    if (!handleRef.current) setStorageMode(STORAGE_MODE.LOCAL)
  }, [saveToFile])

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

  const loadFromHandle = useCallback(async (handle) => {
    try {
      const raw = await readFromFile(handle)
      const parsed = parseOrganizacaoFromRaw(raw)
      if (parsed) {
        setData(parsed)
        saveOrganizacao(parsed)
        handleRef.current = handle
        setStorageMode(STORAGE_MODE.FILE)
        setFileName(handle.name)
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
      const handle = await getFileHandle()
      if (handle && isFileSystemAccessSupported()) {
        const permitted = await requestPermission(handle)
        if (permitted) {
          const ok = await loadFromHandle(handle)
          if (ok) {
            setLoading(false)
            return
          }
        }
        await clearFileHandle()
        handleRef.current = null
      }
      setData(getOrganizacao())
      setStorageMode(STORAGE_MODE.LOCAL)
      setFileName(null)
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

  const chooseExistingFile = useCallback(async () => {
    if (!isFileSystemAccessSupported()) {
      setError('Seu navegador não suporta salvamento em arquivo. Use Chrome ou Edge.')
      return false
    }
    try {
      const handle = await pickExistingFile()
      if (!handle) return false
      const ok = await loadFromHandle(handle)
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
    chooseExistingFile,
    chooseNewFile,
    switchToLocalStorage,
    clearError: () => setError(null)
  }
}
