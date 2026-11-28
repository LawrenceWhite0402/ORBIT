import { Link, useLocation } from 'react-router-dom'
import { coverGradient, formatCount } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'

export function RightRail() {
  const location = useLocation()
  const {
    getCommunity,
    getPost,
    communities,
    joinedIds,
    isJoined,
    join,
    leave,
  } = useOrbit()

  const communityMatch = location.pathname.match(/^\/community\/([^/]+)/)
  const postMatch = location.pathname.match(/^\/post\/([^/]+)/)
  const post = postMatch ? getPost(postMatch[1]) : undefined
  const communityId = communityMatch?.[1] || post?.communityId
  const community = communityId ? getCommunity(communityId) : undefined
  const joined = communities.filter((c) => joinedIds.includes(c.id))

  return (
    <aside className="hidden lg:block w-[260px] shrink-0 border-l border-[var(--color-line)] bg-[rgba(11,15,25,0.35)] xl:w-[300px]">
      <div className="sticky top-0 max-h-[100dvh] space-y-8 overflow-y-auto px-5 py-6">
        {community ? (
          <section>
            <p className="text-[12px] text-[var(--color-mist)]">当前社区</p>
            <div
              className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-line)]"
              style={{ background: coverGradient(community.coverHue) }}
            >
              <div className="bg-[linear-gradient(180deg,transparent,rgba(11,15,25,0.9))] px-4 pb-4 pt-14">
                <h2 className="text-[18px] font-semibold tracking-tight">
                  {community.name}
                </h2>
                <p className="mt-1 text-[12px] text-[#c9d3e7]">
                  {community.kind === 'group' ? '组合' : '个人'} ·{' '}
                  {formatCount(community.memberCount)} 成员
                </p>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-7 text-[#cfd7e8]">
              {community.tagline}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  isJoined(community.id)
                    ? leave(community.id)
                    : join(community.id)
                }
                className={`rounded-xl px-3 py-2 text-[13px] font-medium transition active:scale-[0.99] ${
                  isJoined(community.id)
                    ? 'border border-[var(--color-line)] text-[var(--color-snow)]'
                    : 'bg-[var(--color-orbit)] text-[var(--color-ink)]'
                }`}
              >
                {isJoined(community.id) ? '已加入 · 点击退出' : '加入社区'}
              </button>
              <Link
                to={`/community/${community.id}`}
                className="text-center text-[12px] text-[var(--color-orbit)]"
              >
                打开社区主页
              </Link>
            </div>
          </section>
        ) : (
          <section>
            <p className="text-[12px] text-[var(--color-mist)]">逛逛社区</p>
            <h2 className="mt-2 text-[16px] font-semibold tracking-tight">
              按明星进入讨论
            </h2>
            <p className="mt-2 text-[13px] leading-7 text-[var(--color-mist)]">
              左侧常驻搜索，或从社区页按姓名查找组合与个人。
            </p>
            <Link
              to="/communities"
              className="mt-4 inline-block text-[13px] text-[var(--color-orbit)]"
            >
              打开社区
            </Link>
          </section>
        )}

        <section>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[14px] font-semibold">已加入</h3>
            <span className="text-[12px] text-[var(--color-mist)]">
              {joined.length}
            </span>
          </div>
          {joined.length === 0 ? (
            <p className="mt-3 text-[13px] leading-7 text-[var(--color-mist)]">
              加入后，首页会汇聚这些社区的更新。
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {joined.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/community/${c.id}`}
                    className="flex items-center gap-3 rounded-xl px-1 py-1 transition hover:bg-[rgba(255,255,255,0.03)]"
                  >
                    <div
                      className="h-9 w-9 shrink-0 rounded-lg"
                      style={{ background: coverGradient(c.coverHue) }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium">
                        {c.name}
                      </div>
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
      </div>
    </aside>
  )
}
