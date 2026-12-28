/**
 * Client-side security utilities for the prototype Owner CMS.
 *
 * IMPORTANT FOR GOING LIVE:
 * Browser-side hashing + lockout protects casual inspection and keeps raw
 * passwords out of IndexedDB / JSON backups. Before going live publicly,
 * move login verification & database writes to a real backend
 * (e.g. Supabase Auth with bcrypt + HTTP-only cookies + Row-Level Security).
 */

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function generateSalt(byteLength = 16): string {
  const arr = new Uint8Array(byteLength)
  crypto.getRandomValues(arr)
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function hashPasswordWithSalt(password: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const useSalt = salt || generateSalt()
  const hash = await sha256Hex(`${useSalt}:${password}`)
  return { hash, salt: useSalt }
}

export async function verifyPasswordHash(password: string, hash: string, salt: string): Promise<boolean> {
  const computed = await sha256Hex(`${salt}:${password}`)
  // Constant-time-style comparison
  if (computed.length !== hash.length) return false
  let diff = 0
  for (let i = 0; i < computed.length; i++) {
    diff |= computed.charCodeAt(i) ^ hash.charCodeAt(i)
  }
  return diff === 0
}

export function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0
  if (pw.length >= 8) score += 1
  if (pw.length >= 12) score += 1
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1
  if (/\d/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' }
  if (score <= 2) return { score, label: 'Fair', color: 'bg-ambercta-600' }
  if (score <= 3) return { score, label: 'Good', color: 'bg-tealbio-600' }
  return { score, label: 'Strong', color: 'bg-indigoacc-600' }
}

/**
 * Validates external URLs and prevents javascript:/data:text/html XSS vectors.
 */
export function safeHref(url?: string): string {
  if (!url) return '#'
  const trimmed = url.trim()
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return trimmed
  }
  return '#'
}

export function safeImageSrc(src?: string): string {
  if (!src) return ''
  const trimmed = src.trim()
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('data:image/jpeg;base64,') ||
    trimmed.startsWith('data:image/png;base64,') ||
    trimmed.startsWith('data:image/webp;base64,') ||
    trimmed.startsWith('data:image/gif;base64,')
  ) {
    return trimmed
  }
  return ''
}

// Precomputed salted SHA-256 hash for initial onboarding (no plaintext password stored).
export const INITIAL_ADMIN_SALT = '9f4a7c2b1e8d6034a5f1c8e2d7b3a901'
export const INITIAL_ADMIN_HASH = '86dfca66183a674a127dcde10180d90838ea80a989f4dfae4b8320474eb8c8d8'
