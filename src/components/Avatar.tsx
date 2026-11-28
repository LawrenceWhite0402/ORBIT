import { avatarGradient } from '../lib/format'

export function Avatar({
  name,
  hue,
  size = 36,
}: {
  name: string
  hue: number
  size?: number
}) {
  const initial = name.slice(0, 1)
  return (
    <div
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-[#bbb] text-white font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: avatarGradient(hue),
      }}
      aria-hidden
    >
      {initial}
    </div>
  )
}
