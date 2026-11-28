import type { SortMode } from '../types'

export function SortTabs({
  value,
  onChange,
}: {
  value: SortMode
  onChange: (v: SortMode) => void
}) {
  const tabs: { id: SortMode; label: string }[] = [
    { id: 'latest', label: '最新' },
    { id: 'hot', label: '热门' },
  ]
  return (
    <div className="inline-flex rounded-xl bg-[var(--color-ink-3)] p-1">
      {tabs.map((tab) => {
        const active = value === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition active:scale-[0.98] ${
              active
                ? 'bg-[var(--color-ink)] text-[var(--color-snow)] shadow-[0_1px_0_rgba(255,255,255,0.06)]'
                : 'text-[var(--color-mist)] hover:text-[var(--color-snow)]'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
