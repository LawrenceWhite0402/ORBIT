import type { EventStatus, EventType } from '../types'

export function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(n >= 100000 ? 0 : 1)}万`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return '刚刚'
  if (m < 60) return `${m} 分钟前`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} 小时前`
  const d = Math.floor(h / 24)
  if (d < 7) return `${d} 天前`
  return new Date(iso).toLocaleDateString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
  })
}

export function formatEventWhen(iso: string): string {
  return new Date(iso).toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function eventDayKey(iso: string): string {
  return iso.slice(0, 10)
}

export function formatDayLabel(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  if (!y || !m || !d) return day
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })
}

export function eventTypeLabel(type: EventType): string {
  switch (type) {
    case 'birthday':
      return '生日'
    case 'concert':
      return '演唱会'
    case 'fanmeet':
      return '见面会'
    default:
      return '其他'
  }
}

export function eventStatusLabel(status: EventStatus): string {
  switch (status) {
    case 'tentative':
      return '待定'
    case 'changed':
      return '有变更'
    default:
      return '已确定'
  }
}

/** 黑白灰头像：按 hue 映射到灰度轴，避免彩色 */
export function avatarGradient(hue: number): string {
  const a = 28 + (hue % 40)
  const b = 52 + ((hue * 3) % 28)
  return `linear-gradient(145deg, hsl(0 0% ${b}%), hsl(0 0% ${a}%))`
}

/** 社区封面：金属灰渐变，不染色照片区 */
export function coverGradient(hue: number): string {
  const shift = hue % 30
  return `linear-gradient(135deg, #1a1a1a 0%, #2e2e2e ${30 + shift / 2}%, #0c0c0c 100%)`
}
