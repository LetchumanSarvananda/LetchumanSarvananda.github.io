import { SiteData } from '../types/portfolio'

const DB_NAME = 'sarvananda_kinetic_cms_db'
const DB_VERSION = 1
const STORE = 'kv'
const DATA_KEY = 'site_data_v1'
const LS_FALLBACK = 'sarvananda_kinetic_cms_fallback_v1'

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unavailable'))
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function loadSiteDataFromDB(): Promise<SiteData | null> {
  try {
    const db = await openDB()
    return await new Promise<SiteData | null>((resolve) => {
      const tx = db.transaction(STORE, 'readonly')
      const req = tx.objectStore(STORE).get(DATA_KEY)
      req.onsuccess = () => resolve((req.result as SiteData) ?? null)
      req.onerror = () => resolve(null)
    })
  } catch {
    try {
      const raw = localStorage.getItem(LS_FALLBACK)
      return raw ? (JSON.parse(raw) as SiteData) : null
    } catch {
      return null
    }
  }
}

export async function saveSiteDataToDB(data: SiteData): Promise<void> {
  try {
    const db = await openDB()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite')
      const req = tx.objectStore(STORE).put(data, DATA_KEY)
      req.onsuccess = () => resolve()
      req.onerror = () => reject(req.error)
    })
  } catch {
    try {
      localStorage.setItem(LS_FALLBACK, JSON.stringify(data))
    } catch {
      // ignore quota error
    }
  }
}

export async function clearSiteDataInDB(): Promise<void> {
  try {
    const db = await openDB()
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, 'readwrite')
      const req = tx.objectStore(STORE).delete(DATA_KEY)
      req.onsuccess = () => resolve()
      req.onerror = () => resolve()
    })
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(LS_FALLBACK)
  } catch {
    // ignore
  }
}

export function compressImageFile(
  file: File,
  options: { maxDim?: number; quality?: number; keepTransparency?: boolean } = {}
): Promise<string> {
  const { maxDim = 1200, quality = 0.85, keepTransparency = false } = options
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Invalid image file'))
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        const isTransparentType = file.type === 'image/png' || file.type === 'image/webp'
        if (keepTransparency && isTransparentType) {
          resolve(canvas.toDataURL('image/webp', 0.9))
        } else if (isTransparentType && file.size < 450_000) {
          resolve(canvas.toDataURL('image/png'))
        } else {
          resolve(canvas.toDataURL('image/jpeg', quality))
        }
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
