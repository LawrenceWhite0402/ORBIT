import { avatarGradient } from '../lib/format'

export function Avatar({
  name,
  hue,
  size = 36,
  src,
}: {
  name: string
  hue: number
  size?: number
  src?: string
}) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className="inline-flex shrink-0 rounded-full border border-[#bbb] object-cover"
        style={{ width: size, height: size }}
      />
    )
  }
  const initial = name.slice(0, 1) || '?'
  return (
    <div
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-[#bbb] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, size * 0.38),
        background: avatarGradient(hue),
      }}
      aria-hidden
    >
      {initial}
    </div>
  )
}
