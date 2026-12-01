import type { AuthMethod, User } from '../types'
import { nid } from './id'

export const DEMO_CODE = '000000'

export function normalizeIdentifier(raw: string, method: AuthMethod): string {
  const trimmed = raw.trim()
  if (method === 'phone') return trimmed.replace(/\D/g, '')
  return trimmed.toLowerCase()
}

export function validateAuth(
  raw: string,
  method: AuthMethod,
  code: string,
): string | null {
  const id = normalizeIdentifier(raw, method)
  if (method === 'phone') {
    if (!/^1\d{10}$/.test(id)) return '请输入 11 位手机号'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) {
    return '请输入有效的邮箱地址'
  }
  if (code.trim() !== DEMO_CODE) {
    return '验证码不正确。请输入界面上展示的演示码 000000'
  }
  return null
}

export function createUser(identifier: string, method: AuthMethod): User {
  const suffix =
    method === 'phone'
      ? identifier.slice(-4)
      : identifier.split('@')[0]?.slice(0, 12) || 'orbit'
  const handleBody = suffix.replace(/[^\w\u4e00-\u9fa5-]/g, '') || 'orbit'
  return {
    id: nid('u'),
    name: `星环用户 ${suffix}`,
    handle: `orbit_${handleBody}`.slice(0, 24),
    avatarHue: Math.floor(Math.random() * 320),
    bio: '刚进入星环，还在找同好。',
    role: 'member',
  }
}

export function safeNext(raw: string | null): string {
  if (!raw) return '/'
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('://')) return '/'
  return raw
}

export function maskIdentifier(identifier: string, method: AuthMethod): string {
  if (method === 'phone') {
    if (identifier.length < 7) return identifier
    return `${identifier.slice(0, 3)}****${identifier.slice(-4)}`
  }
  const [name, domain] = identifier.split('@')
  if (!domain) return identifier
  return `${(name || '').slice(0, 1)}***@${domain}`
}
