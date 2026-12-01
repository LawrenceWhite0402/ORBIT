import { Bell, ChatCircle, Heart, Megaphone } from '@phosphor-icons/react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { conversationUnread, threadMessages } from '../lib/inbox'
import { formatRelativeTime } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'
import type { Notice } from '../types'

function iconFor(kind: Notice['kind']) {
  if (kind === 'like') return <Heart size={18} weight="fill" />
  if (kind === 'announce') return <Megaphone size={18} weight="fill" />
  return <ChatCircle size={18} weight="fill" />
}

export function MessagesPage() {
  const orbit = useOrbit()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'chat' ? 'chat' : 'notices'
  usePageTitle('消息')

  const setTab = (next: 'notices' | 'chat') => {
    const query = new URLSearchParams(params)
    if (next === 'chat') query.set('tab', 'chat')
    else query.delete('tab')
    setParams(query, { replace: true })
  }

  if (!orbit.me) {
    return (
      <EmptyState
        icon={<Bell size={26} weight="duotone" />}
        title="登录后查看消息"
        description="这里有互动通知、社区公告，以及成员之间的一对一私聊。"
        action={
          <Link
            to="/login?next=%2Fmessages"
            className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold"
          >
            去登录
          </Link>
        }
      />
    )
  }

  const unreadNotices = orbit.notices.filter((notice) => !notice.read).length
  const unreadChats = orbit.myConversations.filter((conversation) =>
    conversationUnread(conversation, orbit.messages, orbit.me!.id),
  ).length

  return (
    <div>
      <div className="border-b border-[var(--color-stage-line)] px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
        <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">消息</h1>
        <p className="mt-1 text-[15px] leading-6 text-[var(--color-stage-muted)]">
          互动、公告和私聊。按社区关闭通知在「我的」里。
        </p>
        <div className="mt-3 inline-flex rounded-xl border border-[#d4d4d4] bg-[#ececec] p-1">
          {(
            [
              { id: 'notices', label: `通知${unreadNotices ? ` ${unreadNotices}` : ''}` },
              { id: 'chat', label: `私聊${unreadChats ? ` ${unreadChats}` : ''}` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-11 rounded-lg px-4 text-[15px] font-medium ${
                tab === item.id ? 'bg-white text-[#111] shadow-sm' : 'text-[#666]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'notices' &&
        (orbit.notices.length === 0 ? (
          <EmptyState
            icon={<Bell size={26} />}
            title="没有通知"
            description="评论、回复、点赞和官方动态会出现在这里。已关闭的社区不会显示。"
          />
        ) : (
          <ul>
            {orbit.notices.map((notice) => {
              const inner = (
                <div className={`flex gap-3 px-4 py-3.5 lg:px-6 ${notice.read ? 'opacity-70' : ''}`}>
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#ddd] bg-white">
                    {iconFor(notice.kind)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-[15px] font-medium text-[#111]">{notice.title}</h2>
                      {!notice.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#111]" />}
                    </div>
                    <p className="mt-1 text-[15px] text-[#3a3a3c]">{notice.body}</p>
                    <p className="mt-1 text-[12px] text-[var(--color-stage-muted)]">
                      {formatRelativeTime(notice.createdAt)}
                    </p>
                  </div>
                </div>
              )
              return (
                <li key={notice.id} className="border-b border-[var(--color-stage-line)]">
                  {notice.href ? (
                    <Link
                      to={notice.href}
                      onClick={() => orbit.markNoticeRead(notice.id)}
                      className="block hover:bg-[#f7f7f7]"
                    >
                      {inner}
                    </Link>
                  ) : (
                    <button type="button" className="block w-full text-left" onClick={() => orbit.markNoticeRead(notice.id)}>
                      {inner}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        ))}

      {tab === 'chat' &&
        (orbit.myConversations.length === 0 ? (
          <EmptyState
            icon={<ChatCircle size={26} />}
            title="还没有私聊"
            description="打开一个人的资料，或从评论里的名字进入，就可以发起一对一私聊。"
          />
        ) : (
          <ul>
            {orbit.myConversations.map((conversation) => {
              const otherId = conversation.participantIds.find((id) => id !== orbit.me?.id)
              const other = otherId ? orbit.getUser(otherId) : undefined
              const latest = threadMessages(orbit.messages, conversation.id).at(-1)
              const unread = conversationUnread(conversation, orbit.messages, orbit.me!.id)
              return (
                <li key={conversation.id} className="border-b border-[var(--color-stage-line)]">
                  <Link to={`/messages/${conversation.id}`} className="flex gap-3 px-4 py-3.5 hover:bg-[#f7f7f7] lg:px-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ddd] bg-white text-[15px]">
                      {(other?.name ?? '?').slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="truncate text-[15px] font-semibold text-[#111]">
                          {other?.name ?? '用户'}
                        </h2>
                        {unread && <span className="h-2 w-2 shrink-0 rounded-full bg-[#111]" />}
                      </div>
                      <p className="mt-1 truncate text-[15px] text-[#3a3a3c]">
                        {latest?.body || (latest?.imageUrl ? '[图片]' : '开始对话')}
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        ))}
    </div>
  )
}
