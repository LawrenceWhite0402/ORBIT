import { publicUrl } from '../lib/publicUrl'

/**
 * 品牌标志：使用用户提供的 orbit-logo.png。
 * public/brand/orbit-logo.png 为字节级原图；
 * /orbit-logo.png 仅做去空白裁切 + 透明底缩放，不重绘、不改色。
 */
export function BrandMark({
  size = 36,
  withWordmark = false,
}: {
  size?: number
  withWordmark?: boolean
}) {
  return (
    <div className="flex items-center gap-2.5">
      <img
        src={publicUrl('orbit-logo.png')}
        alt="星环 ORBIT"
        width={size}
        height={size}
        className="shrink-0 object-contain"
        style={{ width: size, height: size }}
        draggable={false}
      />
      {withWordmark && (
        <div className="min-w-0 leading-tight">
          <div className="brand-wordmark text-[15px]">星环</div>
          <div className="brand-orbit text-[10px]">ORBIT</div>
        </div>
      )}
    </div>
  )
}
