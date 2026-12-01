import {
  House,
  MagnifyingGlass,
  Plus,
  Bell,
  User,
} from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'
import { conversationUnread } from '../lib/inbox'
import { useOrbit } from '../store/OrbitContext'

const items = [
  { to: '/', label: '首页', icon: House, end: true },
  { to: '/communities', label: '社区', icon: MagnifyingGlass },
  { to: '/compose', label: '发布', icon: Plus, emphasize: true },
  { to: '/messages', label: '消息', icon: Bell },
  { to: '/me', label: '我的', icon: User },
] as const

export function BottomNav() {
  const { notices, myConversations, messages, me } = useOrbit()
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
          const emphasize = 'emphasize' in item && item.emphasize
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={'end' in item ? item.end : false}
                className={({ isActive }) =>
                  `relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] transition active:scale-[0.97] ${
                    isActive
                      ? 'text-white'
                      : emphasize
                        ? 'text-[var(--color-chrome)]'
                        : 'text-[var(--color-chrome-dim)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`relative flex items-center justify-center ${
                        emphasize
                          ? 'btn-circle -mt-2'
                          : `h-7 w-7 rounded-full ${isActive ? 'nav-active' : ''}`
                      }`}
                    >
                      <Icon
                        size={emphasize ? 18 : 22}
                        weight={isActive || emphasize ? 'fill' : 'regular'}
                        className={
                          emphasize ? 'relative z-[1] text-[#c8c8ce]' : undefined
                        }
                      />
                      {item.to === '/messages' && unread > 0 && (
                        <span className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-black bg-[#f2f2f7] px-1 text-[11px] font-semibold text-black">
                          {unread}
                        </span>
                      )}
                    </span>
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
