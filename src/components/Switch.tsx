export function Switch({
  on,
  label,
  onToggle,
}: {
  on: boolean
  label: string
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-11 w-16 shrink-0 rounded-full border transition ${
        on ? 'border-[#1c1c1e] bg-[#1c1c1e]' : 'border-[#c7c7cc] bg-[#e5e5ea]'
      }`}
    >
      <span
        className={`absolute top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-white shadow transition ${
          on ? 'left-7' : 'left-1'
        }`}
      />
    </button>
  )
}
