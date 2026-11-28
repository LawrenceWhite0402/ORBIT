import { Bell, ChatCircle, Heart, Megaphone } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { formatRelativeTime } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'
import type { Notice } from '../types'

function iconFor(kind: Notice['kind']) {
  switch (kind) {
    case 'like':
      return <Heart size={18} weight="fill" className="text-[var(--color-rose)]" />
    case 'comment':
    case 'reply':
      return <ChatCircle size={18} weight="fill" className="text-[var(--color-orbit)]" />
    default:
      return <Megaphone size={18} weight="fill" className="text-[var(--color-star)]" />
  }
}

export function MessagesPage() {
  const { notices, markNoticeRead } = useOrbit()

  if (notices.length === 0) {
    return (
      <EmptyState
        icon={<Bell size={26} weight="duotone" />}
        title="还没有消息"
        description="点赞、评论和社区公告会出现在这里。"
      />
    )
  }

  return (
    <div>
      <div className="px-4 pb-3 pt-1">
        <h1 className="text-[22px] font-semibold tracking-tight">消息</h1>
        <p className="mt-1 text-[13px] text-[var(--color-mist)]">
          互动与公告（本刀为可点击占位）
        </p>
      </div>
      <ul>
        {notices.map((n) => {
          const inner = (
            <div
              className={`flex gap-3 border-b border-[var(--color-line)] px-4 py-3.5 ${
                n.read ? 'opacity-75' : ''
              }`}
            >
              <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-ink-3)]">
                {iconFor(n.kind)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-[14px] font-medium leading-snug">{n.title}</h2>
                  {!n.read && (
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--color-orbit)]" />
                  )}
                </div>
                <p className="mt-1 text-[13px] text-[var(--color-mist)]">{n.body}</p>
                <p className="mt-1.5 text-[11px] text-[var(--color-mist)]">
                  {formatRelativeTime(n.createdAt)}
                </p>
              </div>
            </div>
          )
          if (n.href) {
            return (
              <li key={n.id}>
                <Link
                  to={n.href}
                  onClick={() => markNoticeRead(n.id)}
                  className="block hover:bg-[rgba(255,255,255,0.02)]"
                >
                  {inner}
                </Link>
              </li>
            )
          }
          return (
            <li key={n.id} onClick={() => markNoticeRead(n.id)}>
              {inner}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
