import { ArrowLeft, ChatCircle } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { ReportDialog } from '../components/ReportDialog'
import { useAuthGate } from '../components/useAuthGate'
import { formatRelativeTime } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import { postVisible } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'

export function UserPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const orbit = useOrbit()
  const gate = useAuthGate()
  const [reporting, setReporting] = useState(false)
  const user = orbit.getUser(id)
  usePageTitle(user?.name ?? '用户')

  if (!user) {
    return (
      <EmptyState
        icon={<ChatCircle size={26} />}
        title="没有这个用户"
        description="可能是链接失效了。"
        action={
          <Link to="/" className="text-[15px] underline">
            回首页
          </Link>
        }
      />
    )
  }

  const blocked = orbit.blockedIds.includes(user.id)
  const posts = orbit.posts.filter(
    (post) =>
      post.authorId === user.id &&
      postVisible(post, orbit.users, orbit.blockedByUser, orbit.sessionUserId),
  )
  const self = orbit.me?.id === user.id

  return (
    <div className="px-4 pb-8 pt-2 lg:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--color-stage-muted)]"
      >
        <ArrowLeft size={16} />
        返回
      </button>
      <div className="mt-2 flex items-center gap-3">
        <Avatar name={user.name} hue={user.avatarHue} src={user.avatarUrl} size={64} />
        <div>
          <h1 className="text-[22px] font-semibold text-[#1c1c1e]">{user.name}</h1>
          <p className="text-[13px] text-[var(--color-stage-muted)]">@{user.handle}</p>
          {user.role === 'official' && (
            <span className="mt-1 inline-flex rounded-md border border-[#ccc] bg-[#f0f0f0] px-1.5 py-0.5 text-[11px]">
              官方账号
            </span>
          )}
        </div>
      </div>
      {user.bio && <p className="mt-3 text-[17px] leading-7 text-[#2c2c2e]">{user.bio}</p>}
      {user.hidden && (
        <p className="mt-3 text-[15px] text-[var(--color-stage-muted)]">
          这个用户的内容已被演示管理员隐藏。
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {self ? (
          <Link to="/me" className="btn-stage inline-flex items-center px-4 text-[15px] font-semibold">
            编辑资料
          </Link>
        ) : (
          <>
            <button
              type="button"
              className="btn-stage inline-flex items-center gap-2 px-4 text-[15px] font-semibold"
              onClick={() =>
                gate(() => {
                  const conversationId = orbit.openDirectMessage(user.id)
                  if (conversationId) navigate(`/messages/${conversationId}`)
                })
              }
            >
              <ChatCircle size={18} />
              私聊
            </button>
            <button
              type="button"
              className="btn-stage-ghost px-4 text-[15px]"
              onClick={() =>
                gate(() => (blocked ? orbit.unblockUser(user.id) : orbit.blockUser(user.id)))
              }
            >
              {blocked ? '取消屏蔽' : '屏蔽'}
            </button>
            <button
              type="button"
              className="btn-stage-ghost px-4 text-[15px]"
              onClick={() => gate(() => setReporting(true))}
            >
              举报
            </button>
          </>
        )}
      </div>
      <p className="mt-3 text-[12px] leading-5 text-[var(--color-stage-muted)]">
        私聊是成员之间的一对一对话，不是付费艺人私信，也不是群聊。
      </p>

      <h2 className="mt-6 text-[17px] font-semibold text-[#1c1c1e]">帖子</h2>
      {blocked ? (
        <p className="mt-2 text-[15px] text-[var(--color-stage-muted)]">你已屏蔽对方，帖子已从你的信息流里拿掉。</p>
      ) : posts.length === 0 ? (
        <p className="mt-2 text-[15px] text-[var(--color-stage-muted)]">还没有可见的帖子。</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                to={`/post/${post.id}`}
                className="block rounded-2xl border border-[var(--color-stage-line)] bg-white px-3 py-3"
              >
                <div className="text-[15px] font-medium text-[#1c1c1e]">
                  {post.title || post.body.slice(0, 42)}
                </div>
                <div className="mt-1 text-[12px] text-[var(--color-stage-muted)]">
                  {formatRelativeTime(post.createdAt)}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {reporting && (
        <ReportDialog
          title={`举报 ${user.name}`}
          onClose={() => setReporting(false)}
          onSubmit={(reason) => {
            orbit.report({ targetType: 'user', targetId: user.id, reason })
            setReporting(false)
          }}
        />
      )}
    </div>
  )
}
