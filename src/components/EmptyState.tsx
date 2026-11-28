import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-8 py-16 text-center animate-rise">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d0d0d0] bg-white text-[#222] shadow-[inset_0_1px_0_#fff]">
        {icon}
      </div>
      <div>
        <h3 className="text-[15px] font-semibold text-[var(--color-stage-text)]">
          {title}
        </h3>
        <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-[var(--color-stage-muted)]">
          {description}
        </p>
      </div>
      {action}
    </div>
  )
}
