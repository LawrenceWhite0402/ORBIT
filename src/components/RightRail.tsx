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
    <aside className="hidden w-[260px] shrink-0 border-l border-[var(--color-shell-line)] bg-black xl:w-[300px] lg:block">
      <div className="sticky top-0 max-h-[100dvh] space-y-8 overflow-y-auto px-5 py-6">
        {community ? (
          <section>
            <p className="text-[12px] text-[var(--color-chrome-dim)]">当前社区</p>
            <div
              className="metal-edge mt-3 overflow-hidden rounded-2xl"
              style={{ background: coverGradient(community.coverHue) }}
            >
              <div className="bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.9))] px-4 pb-4 pt-14">
                <h2 className="text-[18px] font-semibold tracking-tight text-white">
                  {community.name}
                </h2>
                <p className="mt-1 text-[12px] text-[#c8c8c8]">
                  {community.kind === 'group' ? '组合' : '个人'} ·{' '}
                  {formatCount(community.memberCount)} 成员
                </p>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-7 text-[var(--color-chrome-dim)]">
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
                className={`rounded-xl px-3 py-2 text-[13px] font-medium transition ${
                  isJoined(community.id) ? 'btn-chrome-ghost' : 'btn-chrome'
                }`}
              >
                {isJoined(community.id) ? '已加入' : '加入'}
              </button>
              <Link
                to={`/community/${community.id}`}
                className="text-center text-[12px] text-[var(--color-chrome)] underline-offset-2 hover:underline"
              >
                打开社区主页
              </Link>
            </div>
          </section>
        ) : (
          <section>
            <p className="text-[12px] text-[var(--color-chrome-dim)]">逛逛社区</p>
            <h2 className="mt-2 text-[16px] font-semibold tracking-tight text-white">
              按明星进入讨论
            </h2>
            <p className="mt-2 text-[13px] leading-7 text-[var(--color-chrome-dim)]">
              左侧常驻搜索，或从社区页按姓名查找组合与个人。
            </p>
            <Link
              to="/communities"
              className="mt-4 inline-block text-[13px] text-[var(--color-chrome)] underline-offset-2 hover:underline"
            >
              打开社区
            </Link>
          </section>
        )}

        <section>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-[var(--color-chrome)]">
              已加入
            </h3>
            <span className="text-[12px] text-[var(--color-chrome-dim)]">
              {joined.length}
            </span>
          </div>
          {joined.length === 0 ? (
            <p className="mt-3 text-[13px] leading-7 text-[var(--color-chrome-dim)]">
              加入后，首页会汇聚这些社区的更新。
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {joined.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/community/${c.id}`}
                    className="metal-edge flex items-center gap-3 rounded-xl bg-[#0c0c0c] px-2 py-2 transition hover:bg-[#141414]"
                  >
                    <div
                      className="h-9 w-9 shrink-0 rounded-lg border border-[#333]"
                      style={{ background: coverGradient(c.coverHue) }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--color-chrome)]">
                        {c.name}
                      </div>
                      <div className="text-[11px] text-[var(--color-chrome-dim)]">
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
