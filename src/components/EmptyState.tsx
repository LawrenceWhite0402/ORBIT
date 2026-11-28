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
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-ink-3)] text-[var(--color-orbit)]">
        {icon}
      </div>
      <div>
        <h3 className="text-[15px] font-semibold text-[var(--color-snow)]">{title}</h3>
        <p className="mt-1.5 max-w-[260px] text-[13px] leading-relaxed text-[var(--color-mist)]">
          {description}
        </p>
      </div>
      {action}
    </div>
  )
}
