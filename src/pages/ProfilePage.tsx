import { CalendarBlank, GearSix, SignOut } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { Switch } from '../components/Switch'
import { coverGradient, formatCount, formatRelativeTime } from '../lib/format'
import { maskIdentifier } from '../lib/auth'
import { readImageFile } from '../lib/image'
import { usePageTitle } from '../lib/usePageTitle'
import { postVisible } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'

export function ProfilePage() {
  const { me } = useOrbit()
  usePageTitle('我的')
  if (!me) return <LoggedOut />
  return (
    <LoggedIn
      key={`${me.id}|${me.name}|${me.bio}|${me.avatarUrl?.length ?? 0}`}
    />
  )
}

function LoggedOut() {
  return (
    <div className="px-4 pb-8 pt-4 lg:px-6 lg:pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">我的</h1>
      <p className="mt-2 text-[17px] leading-7 text-[#2c2c2e]">
        登录后可以改头像和名字、加入社区、收私聊，并打开活动提醒。现在仍可浏览首页和社区。
      </p>
      <Link
        to="/login?next=%2Fme"
        className="btn-stage mt-5 inline-flex items-center px-5 text-[17px] font-semibold"
      >
        登录 / 注册
      </Link>
    </div>
  )
}

function LoggedIn() {
  const orbit = useOrbit()
  const me = orbit.me
  const [name, setName] = useState(me?.name ?? '')
  const [bio, setBio] = useState(me?.bio ?? '')
  const [avatarUrl, setAvatarUrl] = useState(me?.avatarUrl)
  const [error, setError] = useState<string | null>(null)
  const [resetArmed, setResetArmed] = useState(false)

  if (!me) return null

  const mine = orbit.posts.filter(
    (post) =>
      post.authorId === me.id &&
      postVisible(post, orbit.users, orbit.blockedByUser, me.id),
  )
  const joined = orbit.communities.filter((community) => orbit.joinedIds.includes(community.id))
  const openReports = orbit.reports.filter((report) => report.status === 'open')
  const blockedUsers = orbit.users.filter((user) => orbit.blockedIds.includes(user.id))

  return (
    <div className="px-4 pb-10 pt-4 lg:px-6 lg:pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">我的</h1>
      {orbit.account && (
        <p className="mt-1 text-[13px] text-[var(--color-stage-muted)]">
          {orbit.account.method === 'phone' ? '手机号' : '邮箱'}{' '}
          {maskIdentifier(orbit.account.identifier, orbit.account.method)}
        </p>
      )}

      <div className="mt-4 rounded-3xl border border-[var(--color-stage-line)] bg-white p-4 shadow-[inset_0_1px_0_#fff]">
        <div className="flex items-center gap-3">
          <Avatar name={name || me.name} hue={me.avatarHue} src={avatarUrl} size={64} />
          <div className="min-w-0">
            <div className="truncate text-[17px] font-semibold text-[#111]">{name || me.name}</div>
            <div className="text-[12px] text-[var(--color-stage-muted)]">@{me.handle}</div>
          </div>
        </div>
        <label className="mt-4 block text-[13px] text-[var(--color-stage-muted)]">
          名字
          <input
            data-testid="profile-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={24}
            className="mt-1 w-full rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] text-[#1c1c1e] outline-none focus:border-[#888]"
          />
        </label>
        <label className="mt-3 block text-[13px] text-[var(--color-stage-muted)]">
          简介
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={2}
            maxLength={80}
            className="mt-1 w-full resize-none rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] text-[#1c1c1e] outline-none focus:border-[#888]"
          />
        </label>
        <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center text-[15px] text-[#1c1c1e] underline">
          选择头像
          <input
            data-testid="profile-avatar"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              readImageFile(file)
                .then((url) => {
                  setAvatarUrl(url)
                  setError(null)
                })
                .catch((err: unknown) =>
                  setError(err instanceof Error ? err.message : '图片读取失败'),
                )
            }}
          />
        </label>
        {avatarUrl && (
          <button
            type="button"
            className="ml-4 text-[13px] text-[var(--color-stage-muted)] underline"
            onClick={() => setAvatarUrl(undefined)}
          >
            移除头像
          </button>
        )}
        {error && <p className="mt-2 text-[13px] text-[#1c1c1e]">{error}</p>}
        <button
          type="button"
          data-testid="profile-save"
          className="btn-stage mt-4 w-full text-[17px] font-semibold"
          onClick={() => orbit.updateProfile({ name, bio, avatarUrl })}
        >
          保存资料
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: '已加入', value: String(orbit.joinedIds.length) },
          { label: '我的帖子', value: String(mine.length) },
          { label: '提醒', value: String(orbit.reminderIds.length) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--color-stage-line)] bg-white px-3 py-3 text-center"
          >
            <div className="text-[17px] font-semibold text-[#111]">{stat.value}</div>
            <div className="mt-0.5 text-[11px] text-[var(--color-stage-muted)]">{stat.label}</div>
          </div>
        ))}
      </div>

      <Link
        to="/calendar"
        className="mt-4 flex min-h-11 items-center gap-2 rounded-2xl border border-[var(--color-stage-line)] bg-white px-4 text-[15px] text-[#1c1c1e]"
      >
        <CalendarBlank size={18} />
        已加入明星的活动日历
      </Link>

      <section className="mt-6">
        <h2 className="text-[17px] font-semibold text-[#111]">已加入的社区</h2>
        {joined.length === 0 ? (
          <p className="mt-2 text-[15px] text-[var(--color-stage-muted)]">
            还没有加入。
            <Link to="/communities" className="ml-1 text-[#111] underline">
              去搜索
            </Link>
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {joined.map((community) => (
              <li key={community.id}>
                <Link
                  to={`/community/${community.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--color-stage-line)] bg-white p-3"
                >
                  <div
                    className="h-11 w-11 rounded-xl border border-[#333]"
                    style={{ background: coverGradient(community.coverHue) }}
                  />
                  <div>
                    <div className="text-[15px] font-medium">{community.name}</div>
                    <div className="text-[12px] text-[var(--color-stage-muted)]">
                      {formatCount(community.memberCount)} 成员
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="text-[17px] font-semibold text-[#111]">我的帖子</h2>
        {mine.length === 0 ? (
          <p className="mt-2 text-[15px] text-[var(--color-stage-muted)]">还没有发布。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {mine.slice(0, 12).map((post) => (
              <li key={post.id}>
                <Link to={`/post/${post.id}`} className="block rounded-2xl border border-[#ddd] bg-white px-3 py-3">
                  <div className="text-[15px] font-medium">{post.title || post.body.slice(0, 36)}</div>
                  <div className="mt-1 text-[12px] text-[var(--color-stage-muted)]">
                    {formatRelativeTime(post.updatedAt || post.createdAt)}
                    {post.updatedAt ? ' · 已编辑' : ''}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold text-[#111]">
          <GearSix size={18} />
          按社区接收通知
        </h2>
        <p className="mt-1 text-[13px] leading-6 text-[var(--color-stage-muted)]">
          关闭后，这个社区的点赞、评论和公告不再出现在消息里。
        </p>
        <ul className="mt-3 space-y-2">
          {orbit.communities.map((community) => {
            const on = !orbit.mutedIds.includes(community.id)
            return (
              <li
                key={community.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ddd] bg-white px-3 py-2"
              >
                <span className="text-[15px]">{community.name}</span>
                <Switch
                  on={on}
                  label={`${community.name}通知`}
                  onToggle={() => orbit.toggleMute(community.id)}
                />
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-[17px] font-semibold text-[#111]">已屏蔽</h2>
        {blockedUsers.length === 0 ? (
          <p className="mt-2 text-[15px] text-[var(--color-stage-muted)]">还没有屏蔽任何人。</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {blockedUsers.map((user) => (
              <li key={user.id} className="flex items-center justify-between rounded-2xl border border-[#ddd] bg-white px-3 py-2">
                <span className="text-[15px]">{user.name}</span>
                <button type="button" className="min-h-11 text-[13px] underline" onClick={() => orbit.unblockUser(user.id)}>
                  取消屏蔽
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-[#111]">演示管理员</h2>
            <p className="mt-1 text-[13px] leading-6 text-[var(--color-stage-muted)]">
              打开后可以在帖子里置顶、加精，并处理举报。这不是完整后台。
            </p>
          </div>
          <Switch on={Boolean(me.isDemoAdmin)} label="演示管理员" onToggle={orbit.toggleAdmin} />
        </div>
        {me.isDemoAdmin && (
          <div className="mt-3">
            {openReports.length === 0 ? (
              <p className="text-[15px] text-[var(--color-stage-muted)]">没有待处理的举报。</p>
            ) : (
              <ul className="space-y-2">
                {openReports.map((report) => {
                  const post = report.targetType === 'post' ? orbit.getPost(report.targetId) : undefined
                  const user = report.targetType === 'user' ? orbit.getUser(report.targetId) : undefined
                  const label = post?.title || post?.body.slice(0, 24) || user?.name || report.targetId
                  return (
                    <li key={report.id} className="rounded-2xl border border-[#ddd] bg-white p-3">
                      <div className="text-[15px] font-medium">{label}</div>
                      <p className="mt-1 text-[13px] text-[var(--color-stage-muted)]">
                        {report.reason} · {report.targetType === 'post' ? '帖子' : '用户'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {post && (
                          <Link to={`/post/${post.id}`} className="min-h-11 text-[13px] underline">
                            查看
                          </Link>
                        )}
                        <button type="button" className="min-h-11 text-[13px] underline" onClick={() => orbit.resolveReport(report.id, 'hide')}>
                          隐藏
                        </button>
                        <button type="button" className="min-h-11 text-[13px] underline" onClick={() => orbit.resolveReport(report.id, 'dismiss')}>
                          驳回
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-[var(--color-stage-line)] bg-white">
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-[15px]"
          onClick={() => {
            if (!resetArmed) {
              setResetArmed(true)
              return
            }
            orbit.resetDemo()
          }}
        >
          {resetArmed ? '再次点击，确认重置演示数据' : '重置演示数据'}
        </button>
        <div className="h-px bg-[var(--color-stage-line)]" />
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-[15px]"
          onClick={orbit.logout}
        >
          <SignOut size={18} />
          退出登录
        </button>
      </section>
      <p className="mt-3 text-[12px] leading-5 text-[var(--color-stage-muted)]">
        登录状态、帖子、评论、资料、私聊和加入状态保存在这台浏览器的 IndexedDB。重置会清空它们并退出。
      </p>
    </div>
  )
}
