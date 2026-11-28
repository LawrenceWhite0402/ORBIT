import {
  Bell,
  House,
  MagnifyingGlass,
  PlusCircle,
  User,
} from '@phosphor-icons/react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useOrbit } from '../store/OrbitContext'

const items = [
  { to: '/', label: '首页', icon: House, end: true },
  { to: '/communities', label: '社区', icon: MagnifyingGlass },
  { to: '/compose', label: '发布', icon: PlusCircle, emphasize: true },
  { to: '/messages', label: '消息', icon: Bell },
  { to: '/me', label: '我的', icon: User },
] as const

export function SideNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const { searchCommunities, notices } = useOrbit()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const unread = notices.filter((n) => !n.read).length
  const onCommunitySurface =
    location.pathname.startsWith('/community/') ||
    location.pathname.startsWith('/communities')

  const results = useMemo(() => {
    const q = query.trim()
    if (!q) return []
    return searchCommunities(q).slice(0, 6)
  }, [query, searchCommunities])

  const submitSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    setOpen(false)
    navigate(q ? `/communities?q=${encodeURIComponent(q)}` : '/communities')
  }

  return (
    <aside className="hidden lg:flex w-[248px] shrink-0 flex-col border-r border-[var(--color-line)] bg-[rgba(11,15,25,0.72)] px-4 py-5 backdrop-blur-md">
      <Link to="/" className="mb-6 flex items-center gap-2.5 px-1">
        <img src="/orbit.svg" alt="" className="h-9 w-9 rounded-xl" />
        <div>
          <div className="text-[16px] font-semibold tracking-wide">星环</div>
          <div className="text-[11px] tracking-[0.14em] text-[var(--color-mist)]">
            ORBIT
          </div>
        </div>
      </Link>

      <form onSubmit={submitSearch} className="relative mb-5">
        <label className="flex items-center gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-2)] px-3 py-2.5 focus-within:border-[var(--color-orbit)]">
          <MagnifyingGlass size={16} className="text-[var(--color-mist)]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 160)}
            placeholder="搜索明星或组合"
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-[var(--color-mist)]"
            autoComplete="off"
          />
        </label>
        {open && results.length > 0 && (
          <ul className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-2)] shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
            {results.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-[var(--color-ink-3)]"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQuery(c.name)
                    setOpen(false)
                    navigate(`/community/${c.id}`)
                  }}
                >
                  <span className="text-[13px] font-medium text-[var(--color-snow)]">
                    {c.name}
                  </span>
                  <span className="text-[11px] text-[var(--color-mist)]">
                    {c.kind === 'group' ? '组合' : '个人'}
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="submit"
                className="w-full border-t border-[var(--color-line)] px-3 py-2.5 text-left text-[12px] text-[var(--color-orbit)] hover:bg-[var(--color-ink-3)]"
              >
                在社区页查看全部结果
              </button>
            </li>
          </ul>
        )}
      </form>

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon
          const emphasize = 'emphasize' in item && item.emphasize
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={'end' in item ? item.end : false}
              className={({ isActive }) => {
                const active =
                  isActive ||
                  (item.to === '/communities' && onCommunitySurface)
                return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition active:scale-[0.99] ${
                  active
                    ? 'bg-[var(--color-ink-3)] font-medium text-[var(--color-orbit)]'
                    : emphasize
                      ? 'text-[var(--color-snow)] hover:bg-[var(--color-ink-3)]'
                      : 'text-[var(--color-mist)] hover:bg-[var(--color-ink-3)] hover:text-[var(--color-snow)]'
                }`
              }}
            >
              {({ isActive }) => {
                const active =
                  isActive ||
                  (item.to === '/communities' && onCommunitySurface)
                return (
                  <>
                    <span className="relative">
                      <Icon
                        size={20}
                        weight={active || emphasize ? 'fill' : 'regular'}
                        className={
                          emphasize && !active
                            ? 'text-[var(--color-orbit)]'
                            : undefined
                        }
                      />
                      {item.to === '/messages' && unread > 0 && (
                        <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-star)] px-1 text-[10px] font-bold text-[var(--color-ink)]">
                          {unread}
                        </span>
                      )}
                    </span>
                    {item.label}
                  </>
                )
              }}
            </NavLink>
          )
        })}
      </nav>

      <p className="mt-4 px-1 text-[11px] leading-relaxed text-[var(--color-mist)]">
        草稿 · 第一刀
      </p>
    </aside>
  )
}
