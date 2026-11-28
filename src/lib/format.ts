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

export function avatarGradient(hue: number): string {
  return `linear-gradient(145deg, hsl(${hue} 62% 58%), hsl(${(hue + 40) % 360} 48% 36%))`
}

export function coverGradient(hue: number): string {
  return `linear-gradient(135deg, hsl(${hue} 42% 28%) 0%, hsl(${(hue + 48) % 360} 55% 18%) 48%, hsl(${(hue + 120) % 360} 35% 12%) 100%)`
}
