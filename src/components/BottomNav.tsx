import {
  House,
  MagnifyingGlass,
  PlusCircle,
  Bell,
  User,
} from '@phosphor-icons/react'
import { NavLink } from 'react-router-dom'
import { useOrbit } from '../store/OrbitContext'

const items = [
  { to: '/', label: '首页', icon: House, end: true },
  { to: '/communities', label: '社区', icon: MagnifyingGlass },
  { to: '/compose', label: '发布', icon: PlusCircle },
  { to: '/messages', label: '消息', icon: Bell },
  { to: '/me', label: '我的', icon: User },
] as const

export function BottomNav() {
  const { notices } = useOrbit()
  const unread = notices.filter((n) => !n.read).length

  return (
    <nav className="shrink-0 border-t border-[var(--color-line)] bg-[rgba(11,15,25,0.92)] px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md">
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={'end' in item ? item.end : false}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] transition active:scale-[0.97] ${
                    isActive
                      ? 'text-[var(--color-orbit)]'
                      : 'text-[var(--color-mist)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative">
                      <Icon
                        size={22}
                        weight={isActive ? 'fill' : 'regular'}
                      />
                      {item.to === '/messages' && unread > 0 && (
                        <span className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-star)] px-1 text-[10px] font-bold text-[var(--color-ink)]">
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
