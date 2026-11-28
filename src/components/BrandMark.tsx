/** 品牌标志：附件金属 logo PNG 原样使用，不做重绘/滤镜/特效。 */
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
        src="/orbit-logo.png"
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
