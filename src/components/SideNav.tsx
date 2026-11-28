import {
  Bell,
  House,
  MagnifyingGlass,
  PlusCircle,
  User,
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

  return (
    <aside className="hidden w-[252px] shrink-0 flex-col border-r border-[var(--color-shell-line)] bg-black px-4 py-5 lg:flex">
      <div className="mb-6 px-1">
        <BrandMark size={44} withWordmark />
      </div>

      <form onSubmit={submitSearch} className="relative mb-5">
        <label className="metal-edge flex items-center gap-2 rounded-xl bg-[linear-gradient(180deg,#151515,#0a0a0a)] px-3 py-2.5 focus-within:border-[rgba(235,235,240,0.55)]">
          <MagnifyingGlass size={16} className="text-[var(--color-chrome-dim)]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 160)}
            placeholder="搜索明星或组合"
            className="w-full bg-transparent text-[13px] text-[var(--color-chrome)] outline-none placeholder:text-[var(--color-chrome-dim)]"
            autoComplete="off"
          />
        </label>
        {open && results.length > 0 && (
          <ul className="metal-edge absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl bg-[#0c0c0c] shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
            {results.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-[#171717]"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQuery(c.name)
                    setOpen(false)
                    navigate(`/community/${c.id}`)
                  }}
                >
                  <span className="text-[13px] font-medium text-[var(--color-chrome)]">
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
                className="w-full border-t border-[var(--color-shell-line)] px-3 py-2.5 text-left text-[12px] text-[var(--color-chrome)] hover:bg-[#171717]"
              >
                在社区页查看全部结果
              </button>
            </li>
          </ul>
        )}
      </form>

      <nav className="flex flex-1 flex-col gap-1.5">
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
                    ? 'nav-metal-active font-medium'
                    : emphasize
                      ? 'metal-edge text-[var(--color-chrome)] hover:bg-[#121212]'
                      : 'text-[var(--color-chrome-dim)] hover:bg-[#121212] hover:text-[var(--color-chrome)]'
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
                      />
                      {item.to === '/messages' && unread > 0 && (
                        <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-black bg-[linear-gradient(180deg,#fff,#bdbdc4)] px-1 text-[10px] font-bold text-black">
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
