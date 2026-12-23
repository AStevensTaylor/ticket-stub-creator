/*
 * Small key/value store on IndexedDB, falling back to localStorage.
 *
 * A successful IndexedDB write removes the localStorage copy, so a localStorage
 * copy that still exists (not yet migrated, or written as a fallback) is the newer one.
 * It also leaves a marker behind, so that a later session which cannot read
 * IndexedDB knows there is saved data there that must not be overwritten.
 */

const DB_NAME = 'ticket-stub-creator'
const STORE = 'kv'
const OPEN_TIMEOUT_MS = 4000
const READ_TIMEOUT_MS = 10000
const marker = (key: string) => `${key}:in-indexeddb`

export type SaveStatus = 'saved' | 'saving' | 'error' | 'unavailable'

let dbPromise: Promise<IDBDatabase> | undefined

function open(): Promise<IDBDatabase> {
  return (dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    let abandoned = false
    const fail = (reason: unknown) => {
      abandoned = true
      clearTimeout(timer)
      reject(reason)
    }
    const timer = setTimeout(() => fail(new Error('IndexedDB open timed out')), OPEN_TIMEOUT_MS)
    // Throws where IndexedDB is unavailable, which rejects the promise.
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onblocked = () => fail(new Error('IndexedDB open blocked'))
    req.onerror = () => fail(req.error)
    req.onsuccess = () => {
      const db = req.result
      if (abandoned) return db.close()
      clearTimeout(timer)
      db.onversionchange = () => {
        db.close()
        dbPromise = undefined
      }
      db.onclose = () => {
        dbPromise = undefined
      }
      resolve(db)
    }
  }))
}

/** Run one request and resolve once its transaction has completed. */
async function run<T>(mode: IDBTransactionMode, request: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const req = request(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(req.result)
    tx.onabort = () => reject(tx.error)
    // Commit writes straight away, so one made while the page is closing still lands.
    // Not reads: Chromium can then hang while fetching a large value.
    if (mode === 'readwrite') tx.commit?.()
  })
}

function readLocal(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : undefined
  } catch {
    return undefined
  }
}

const latestWrite = new Map<string, number>()

/**
 * Save a value; rejects if it could not be stored anywhere. IndexedDB runs
 * transactions in the order they are created, and only the newest write for a key
 * touches localStorage, so an older value never lands after a newer one.
 */
async function write(key: string, value: unknown): Promise<void> {
  const seq = (latestWrite.get(key) ?? 0) + 1
  latestWrite.set(key, seq)
  try {
    await run('readwrite', (store) => store.put(value, key))
  } catch {
    if (latestWrite.get(key) === seq) localStorage.setItem(key, JSON.stringify(value))
    return
  }
  try {
    if (latestWrite.get(key) === seq) localStorage.removeItem(key)
    localStorage.setItem(marker(key), '1')
  } catch {
    /* localStorage is blocked or full */
  }
}

function hasMarker(key: string): boolean {
  try {
    return localStorage.getItem(marker(key)) !== null
  } catch {
    return false
  }
}

/**
 * Read a valid stored value, migrating a localStorage copy to IndexedDB.
 * Rejects if there is saved data that cannot be read right now: do not save over it.
 */
export async function load<T>(key: string, isValid: (value: unknown) => value is T): Promise<T | undefined> {
  const local = readLocal(key)
  if (isValid(local)) {
    // Not awaited: startup should not depend on IndexedDB when the data is already here.
    write(key, local).catch(() => {})
    return local
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const value = await Promise.race([
      run('readonly', (store) => store.get(key)),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('IndexedDB read timed out')), READ_TIMEOUT_MS)
      }),
    ])
    return isValid(value) ? value : undefined
  } catch (error) {
    if (hasMarker(key)) throw error
    return undefined
  } finally {
    clearTimeout(timer)
  }
}

/** A debounced writer for one key, which also flushes when the page is hidden. */
export function createSaver(key: string, delay: number, onStatus: (status: SaveStatus) => void) {
  let pending: { value: unknown } | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let latest = 0

  const flush = () => {
    clearTimeout(timer)
    if (!pending) return
    const { value } = pending
    pending = undefined
    const seq = ++latest
    write(key, value).then(
      () => {
        if (seq === latest && !pending) onStatus('saved')
      },
      () => {
        if (seq === latest) onStatus('error')
      },
    )
  }

  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })

  return (value: unknown) => {
    pending = { value }
    onStatus('saving')
    clearTimeout(timer)
    timer = setTimeout(flush, delay)
  }
}
