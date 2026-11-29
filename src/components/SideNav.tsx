import {
  Bell,
  House,
  MagnifyingGlass,
  PlusCircle,
  User,
  XCircle,
} from '@phosphor-icons/react'
import { useMemo, useState, type FormEvent } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useOrbit } from '../store/OrbitContext'
import { BrandMark } from './BrandMark'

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

  const clearSearch = () => {
    setQuery('')
    setOpen(false)
  }

  return (
    <aside className="glass-nav absolute bottom-0 left-0 top-0 z-20 hidden w-[252px] flex-col border-r px-4 py-5 lg:flex">
      <div className="mb-6 px-1">
        <BrandMark size={44} withWordmark />
      </div>

      <form onSubmit={submitSearch} className="relative mb-5">
        <label className="search-shell flex items-center gap-2 px-3.5">
          <MagnifyingGlass
            size={17}
            className="shrink-0 text-[var(--color-chrome-dim)]"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 160)}
            placeholder="搜索明星或组合"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-[var(--color-chrome)] outline-none placeholder:text-[var(--color-chrome-placeholder)]"
            autoComplete="off"
            aria-label="搜索社区"
          />
          {query ? (
            <button
              type="button"
              className="search-clear"
              aria-label="清除搜索"
              onMouseDown={(e) => e.preventDefault()}
              onClick={clearSearch}
            >
              <XCircle size={18} weight="fill" />
            </button>
          ) : null}
        </label>
        {open && results.length > 0 && (
          <ul className="glass-nav-strong absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            {results.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="hit-44 flex w-full items-center gap-2 px-3 text-left hover:bg-white/5"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQuery(c.name)
                    setOpen(false)
                    navigate(`/community/${c.id}`)
                  }}
                >
                  <span className="text-[15px] font-medium text-[var(--color-chrome)]">
                    {c.name}
                  </span>
                  <span className="text-[11px] text-[var(--color-chrome-dim)]">
                    {c.kind === 'group' ? '组合' : '个人'}
                  </span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="submit"
                className="hit-44 w-full border-t border-[var(--color-shell-line)] px-3 text-left text-[13px] text-[var(--color-chrome)] hover:bg-white/5"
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
                return `hit-44 flex items-center gap-3 rounded-xl px-3 text-[15px] transition active:scale-[0.99] ${
                  active
                    ? 'nav-active font-semibold'
                    : emphasize
                      ? 'text-[var(--color-chrome)] hover:bg-white/5'
                      : 'text-[var(--color-chrome-dim)] hover:bg-white/5 hover:text-[var(--color-chrome)]'
                }`
              }}
            >
              {({ isActive }) => {
                const active =
                  isActive ||
                  (item.to === '/communities' && onCommunitySurface)
                return (
                  <>
                    <span className="relative flex h-7 w-7 items-center justify-center">
                      <Icon
                        size={22}
                        weight={active || emphasize ? 'fill' : 'regular'}
                      />
                      {item.to === '/messages' && unread > 0 && (
                        <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-black bg-[#f2f2f7] px-1 text-[11px] font-semibold text-black">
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

      <p className="mt-4 px-1 text-[11px] leading-relaxed text-[var(--color-chrome-dim)]">
        草稿 · 第一刀
      </p>
    </aside>
  )
}
