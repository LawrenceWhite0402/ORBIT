import {
  House,
  MagnifyingGlass,
  Plus,
  Bell,
  User,
} from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router-dom'
import { conversationUnread } from '../lib/inbox'
import { navSection, type NavSection } from '../lib/navSection'
import { useOrbit } from '../store/OrbitContext'

const items: {
  to: string
  label: string
  icon: typeof House
  id: NavSection
  emphasize?: boolean
}[] = [
  { to: '/', label: '首页', icon: House, id: 'home' },
  { to: '/communities', label: '社区', icon: MagnifyingGlass, id: 'communities' },
  { to: '/compose', label: '发布', icon: Plus, id: 'compose', emphasize: true },
  { to: '/messages', label: '消息', icon: Bell, id: 'messages' },
  { to: '/me', label: '我的', icon: User, id: 'me' },
]

export function BottomNav() {
  const { notices, myConversations, messages, me } = useOrbit()
  const section = navSection(useLocation().pathname)
  const unread =
    notices.filter((notice) => !notice.read).length +
    (me
      ? myConversations.filter((conversation) =>
          conversationUnread(conversation, messages, me.id),
        ).length
      : 0)

  return (
    <nav
      className="glass-nav-strong absolute inset-x-0 bottom-0 z-30 border-t px-1 pt-1 lg:hidden"
      style={{ paddingBottom: 'max(0.4rem, env(safe-area-inset-bottom))' }}
      aria-label="主导航"
    >
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          const emphasize = Boolean(item.emphasize)
          const active = section === item.id
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] transition-none active:scale-[0.97] ${
                  active
                    ? 'text-white'
                    : emphasize
                      ? 'text-[var(--color-chrome)]'
                      : 'text-[var(--color-chrome-dim)]'
                }`}
              >
                <span
                  className={`relative flex items-center justify-center ${
                    emphasize
                      ? 'btn-circle -mt-2'
                      : `h-7 w-7 rounded-full ${active ? 'nav-active' : ''}`
                  }`}
                >
                  <Icon
                    size={emphasize ? 18 : 22}
                    weight={active || emphasize ? 'fill' : 'regular'}
                    className={emphasize ? 'relative z-[1] text-[#c8c8ce]' : undefined}
                  />
                  {item.id === 'messages' && unread > 0 && (
                    <span className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-black bg-[#f2f2f7] px-1 text-[11px] font-semibold text-black">
                      {unread}
                    </span>
                  )}
                </span>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
