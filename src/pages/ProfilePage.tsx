import { GearSix, SignOut } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { coverGradient, formatCount } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'

export function ProfilePage() {
  const { me, communities, joinedIds, posts } = useOrbit()
  const mine = posts.filter((p) => p.authorId === me.id)
  const joined = communities.filter((c) => joinedIds.includes(c.id))

  return (
    <div className="px-4 pb-8 pt-1">
      <h1 className="text-[22px] font-semibold tracking-tight">我的</h1>

      <div className="mt-4 flex items-center gap-3 rounded-3xl border border-[var(--color-line)] bg-[var(--color-ink-2)] p-4">
        <Avatar name={me.name} hue={me.avatarHue} size={56} />
        <div>
          <div className="text-[17px] font-semibold">{me.name}</div>
          <div className="text-[12px] text-[var(--color-mist)]">@{me.handle}</div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#c9d3e7]">{me.bio}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: '已加入', value: joinedIds.length },
          { label: '我的帖子', value: mine.length },
          { label: '草稿版本', value: '一刀' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] px-3 py-3 text-center"
          >
            <div className="text-[16px] font-semibold">{stat.value}</div>
            <div className="mt-0.5 text-[11px] text-[var(--color-mist)]">{stat.label}</div>
          </div>
        ))}
      </div>

      <section className="mt-6">
        <h2 className="text-[14px] font-semibold">已加入的社区</h2>
        {joined.length === 0 ? (
          <p className="mt-3 text-[13px] text-[var(--color-mist)]">
            还没有加入社区。
            <Link to="/communities" className="ml-1 text-[var(--color-orbit)]">
              去搜索
            </Link>
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {joined.map((c) => (
              <li key={c.id}>
                <Link
                  to={`/community/${c.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] p-3"
                >
                  <div
                    className="h-11 w-11 rounded-xl"
                    style={{ background: coverGradient(c.coverHue) }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-medium">{c.name}</div>
                    <div className="text-[11px] text-[var(--color-mist)]">
                      {formatCount(c.memberCount)} 成员
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6">
        <h2 className="text-[14px] font-semibold">设置</h2>
        <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)]">
          <button
            type="button"
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[14px] text-[var(--color-mist)]"
            disabled
          >
            <GearSix size={18} />
            通知偏好（占位）
          </button>
          <div className="h-px bg-[var(--color-line)]" />
          <button
            type="button"
            className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[14px] text-[var(--color-mist)]"
            disabled
          >
            <SignOut size={18} />
            退出登录（本刀无真实账号）
          </button>
        </div>
      </section>
    </div>
  )
}
