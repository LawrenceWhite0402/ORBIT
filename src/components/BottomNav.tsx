import {
  House,
  MagnifyingGlass,
  Plus,
  Bell,
  User,
} from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'
import { useOrbit } from '../store/OrbitContext'

const items = [
  { to: '/', label: '首页', icon: House, end: true },
  { to: '/communities', label: '社区', icon: MagnifyingGlass },
  { to: '/compose', label: '发布', icon: Plus, emphasize: true },
  { to: '/messages', label: '消息', icon: Bell },
  { to: '/me', label: '我的', icon: User },
] as const

export function BottomNav() {
  const { notices } = useOrbit()
  const unread = notices.filter((n) => !n.read).length

  return (
    <nav className="shrink-0 border-t border-[var(--color-shell-line)] bg-[linear-gradient(180deg,#111,#000)] px-1 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1 lg:hidden">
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
                  `relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] transition active:scale-[0.97] ${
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
                          ? 'btn-circle h-11 w-11 -mt-1'
                          : `h-7 w-7 rounded-full ${isActive ? 'nav-active' : ''}`
                      }`}
                    >
                      <Icon
                        size={emphasize ? 18 : 21}
                        weight={isActive || emphasize ? 'fill' : 'regular'}
                        className={emphasize ? 'relative z-[1] text-[#c8c8ce]' : undefined}
                      />
                      {item.to === '/messages' && unread > 0 && (
                        <span className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-black bg-[linear-gradient(180deg,#fff,#bdbdc4)] px-1 text-[10px] font-bold text-black">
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
