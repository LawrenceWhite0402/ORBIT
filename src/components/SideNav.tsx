import {
  Bell,
  House,
  MagnifyingGlass,
  PlusCircle,
  User,
  XCircle,
} from '@phosphor-icons/react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { conversationUnread } from '../lib/inbox'
import { navSection, type NavSection } from '../lib/navSection'
import { matchCommunities, matchPosts } from '../lib/search'
import { postVisible } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'
import { BrandMark } from './BrandMark'

const items: {
  to: string
  label: string
  icon: typeof House
  id: NavSection
  emphasize?: boolean
}[] = [
  { to: '/', label: '首页', icon: House, id: 'home' },
  { to: '/communities', label: '社区', icon: MagnifyingGlass, id: 'communities' },
  { to: '/compose', label: '发布', icon: PlusCircle, id: 'compose', emphasize: true },
  { to: '/messages', label: '消息', icon: Bell, id: 'messages' },
  { to: '/me', label: '我的', icon: User, id: 'me' },
]

export function SideNav() {
  const location = useLocation()
  const orbit = useOrbit()
  const section = navSection(location.pathname)
  const onSearchPage = location.pathname === '/communities'
  const urlQuery = onSearchPage ? new URLSearchParams(location.search).get('q') ?? '' : ''
  const searchKey = onSearchPage ? `communities:${urlQuery}` : `off:${location.pathname}`
  const meId = orbit.me?.id
  const unread =
    orbit.notices.filter((notice) => !notice.read).length +
    (meId
      ? orbit.myConversations.filter((conversation) =>
          conversationUnread(conversation, orbit.messages, meId),
        ).length
      : 0)

  return (
    <aside className="glass-nav absolute bottom-0 left-0 top-0 z-20 hidden w-[252px] flex-col border-r px-4 py-5 lg:flex">
      <div className="mb-6 px-1">
        <BrandMark size={44} withWordmark />
      </div>

      <SideSearch key={searchKey} initialQuery={urlQuery} />

      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon
          const active = section === item.id
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`hit-44 flex items-center gap-3 rounded-xl px-3 text-[15px] transition-none active:scale-[0.99] ${
                active
                  ? 'nav-active font-semibold'
                  : item.emphasize
                    ? 'text-[var(--color-chrome)] hover:bg-white/5'
                    : 'text-[var(--color-chrome-dim)] hover:bg-white/5 hover:text-[var(--color-chrome)]'
              }`}
            >
              <span className="relative flex h-7 w-7 items-center justify-center">
                <Icon size={22} weight={active || item.emphasize ? 'fill' : 'regular'} />
                {item.id === 'messages' && unread > 0 && (
                  <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-black bg-[#f2f2f7] px-1 text-[11px] font-semibold text-black">
                    {unread}
                  </span>
                )}
              </span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <p className="mt-4 px-1 text-[11px] leading-relaxed text-[var(--color-chrome-dim)]">
        草稿 · 第一刀
      </p>
    </aside>
  )
}

function SideSearch({ initialQuery }: { initialQuery: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const orbit = useOrbit()
  const [query, setQuery] = useState(initialQuery)
  const [open, setOpen] = useState(false)

  const results = useMemo(() => {
    const q = query.trim()
    if (!q) return { communities: [], posts: [] }
    const visible = orbit.posts.filter((post) =>
      postVisible(post, orbit.users, orbit.blockedByUser, orbit.sessionUserId),
    )
    return {
      communities: matchCommunities(orbit.communities, q).slice(0, 4),
      posts: matchPosts(visible, q).slice(0, 3),
    }
  }, [query, orbit.posts, orbit.users, orbit.blockedByUser, orbit.sessionUserId, orbit.communities])

  const submitSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    setOpen(false)
    navigate(q ? `/communities?q=${encodeURIComponent(q)}` : '/communities')
  }

  const clearSearch = () => {
    setQuery('')
    setOpen(false)
    if (location.pathname === '/communities') navigate('/communities')
  }

  return (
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
            data-testid="side-search"
            placeholder="搜索明星或帖子"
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
        {open && query.trim() && (
          <ul className="glass-nav-strong absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-80 overflow-auto rounded-2xl border shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            {results.communities.length === 0 && results.posts.length === 0 && (
              <li className="px-3 py-3 text-[13px] leading-5 text-[var(--color-chrome-dim)]">
                没有找到与「{query.trim()}」相关的社区或帖子。结果只来自示例数据和你自己发布的内容。
              </li>
            )}
            {results.communities.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="hit-44 flex w-full items-center gap-2 px-3 text-left hover:bg-white/5"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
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
            {results.posts.map((post) => (
              <li key={post.id}>
                <button
                  type="button"
                  className="hit-44 flex w-full flex-col justify-center px-3 text-left hover:bg-white/5"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setOpen(false)
                    navigate(`/post/${post.id}`)
                  }}
                >
                  <span className="truncate text-[15px] text-[var(--color-chrome)]">
                    {post.title || post.body.slice(0, 28)}
                  </span>
                  <span className="text-[11px] text-[var(--color-chrome-dim)]">帖子</span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="submit"
                className="hit-44 w-full border-t border-[var(--color-shell-line)] px-3 text-left text-[13px] text-[var(--color-chrome)] hover:bg-white/5"
              >
                查看全部结果
              </button>
            </li>
          </ul>
        )}
    </form>
  )
}
