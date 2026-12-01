import type { PersistedOrbit } from '../types'

const DB_NAME = 'orbit-xinghuan'
const STORE = 'kv'

export const STATE_KEY = 'state'

let epoch = 0
let queue: Promise<void> = Promise.resolve()

function enqueue(task: () => Promise<void>): Promise<void> {
  const run = queue.then(task, task)
  queue = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

export function bumpDbEpoch(): number {
  epoch += 1
  return epoch
}

export function dbEpoch(): number {
  return epoch
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE)
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('无法打开本地数据库'))
  })
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly')
      const req = tx.objectStore(STORE).get(key)
      req.onsuccess = () => resolve(req.result as T | undefined)
      req.onerror = () => reject(req.error ?? new Error('读取失败'))
    })
  } finally {
    db.close()
  }
}

export function idbSetIfEpoch(
  key: string,
  value: PersistedOrbit,
  ep: number,
): Promise<void> {
  return enqueue(async () => {
    if (ep !== epoch) return
    const db = await openDb()
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite')
        tx.objectStore(STORE).put(value, key)
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error ?? new Error('写入失败'))
      })
    } finally {
      db.close()
    }
  })
}
