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
    <div className="inline-flex rounded-xl border border-[#d4d4d4] bg-[#ececec] p-1 shadow-[inset_0_1px_0_#fff]">
      {tabs.map((tab) => {
        const active = value === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition active:scale-[0.98] ${
              active
                ? 'bg-[linear-gradient(180deg,#fff,#e8e8e8)] text-[#111] shadow-[0_1px_0_rgba(0,0,0,0.08),inset_0_1px_0_#fff]'
                : 'text-[#666] hover:text-[#111]'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
