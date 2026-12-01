import { MagnifyingGlass, UsersThree, XCircle } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { coverGradient, formatCount } from '../lib/format'
import { matchCommunities, matchPosts } from '../lib/search'
import { usePageTitle } from '../lib/usePageTitle'
import { postVisible } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'

export function CommunitiesPage() {
  const orbit = useOrbit()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  usePageTitle('社区')

  const onQueryChange = (value: string) => {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  const communityResults = useMemo(
    () => matchCommunities(orbit.communities, query),
    [orbit.communities, query],
  )
  const postResults = useMemo(() => {
    const visible = orbit.posts.filter((post) =>
      postVisible(post, orbit.users, orbit.blockedByUser, orbit.sessionUserId),
    )
    return matchPosts(visible, query)
  }, [orbit.posts, orbit.users, orbit.blockedByUser, orbit.sessionUserId, query])

  const searching = Boolean(query.trim())
  const nothing = searching && communityResults.length === 0 && postResults.length === 0

  return (
    <div>
      <div className="border-b border-[var(--color-stage-line)] px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
        <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)] lg:text-[34px]">
          社区
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-[var(--color-stage-muted)]">
          按中文名、英文名或别名找明星和组合，也可以搜帖子标题与正文
        </p>
        <label className="search-stage mt-4 flex items-center gap-2 px-3.5 lg:hidden">
          <MagnifyingGlass size={18} className="shrink-0 text-[#636366]" aria-hidden />
          <input
            data-testid="community-search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="搜索林澈、Lin Che 或帖子"
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[17px] outline-none"
            autoComplete="off"
            aria-label="搜索社区或帖子"
          />
          {query ? (
            <button type="button" className="search-clear" aria-label="清除搜索" onClick={() => onQueryChange('')}>
              <XCircle size={18} weight="fill" />
            </button>
          ) : null}
        </label>
        {searching && (
          <p className="mt-3 text-[13px] text-[var(--color-stage-muted)]">
            「{query.trim()}」· {communityResults.length} 个社区 · {postResults.length} 条帖子
          </p>
        )}
      </div>

      {nothing && (
        <EmptyState
          icon={<UsersThree size={26} weight="duotone" />}
          title={`没有找到「${query.trim()}」`}
          description="没有匹配的明星、社区、帖子标题或正文。结果只来自示例数据和你自己发布的内容。"
        />
      )}

      {!searching && orbit.joinedIds.length > 0 && (
        <div className="px-4 pb-1 pt-3 lg:px-6">
          <div className="mb-2 text-[12px] font-medium text-[var(--color-stage-muted)]">已加入</div>
          <div className="flex flex-wrap gap-2">
            {orbit.joinedIds.map((id) => {
              const community = orbit.getCommunity(id)
              if (!community) return null
              return (
                <Link
                  key={id}
                  to={`/community/${id}`}
                  className="rounded-full border border-[#ccc] bg-white px-3 py-1.5 text-[13px] text-[#222]"
                >
                  {community.name}
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {searching && !nothing && (
        <h2 className="px-4 pb-1 pt-4 text-[13px] font-medium text-[var(--color-stage-muted)] lg:px-6">
          社区
        </h2>
      )}
      {searching && communityResults.length === 0 && !nothing && (
        <p className="px-4 text-[15px] text-[var(--color-stage-muted)] lg:px-6">
          没有名称或别名匹配的社区。
        </p>
      )}

      {(searching ? communityResults : orbit.communities).length > 0 && !nothing && (
        <ul className="px-4 pb-2 pt-2 lg:px-6">
          {(searching ? communityResults : orbit.communities).map((community) => {
            const joined = orbit.isJoined(community.id)
            return (
              <li key={community.id} className="mb-3 animate-rise">
                <Link
                  to={`/community/${community.id}`}
                  className="flex gap-3 rounded-2xl border border-[var(--color-stage-line)] bg-white p-3 shadow-[inset_0_1px_0_#fff] transition hover:border-[#999]"
                >
                  <div
                    className="h-16 w-16 shrink-0 rounded-xl border border-[#333]"
                    style={{ background: coverGradient(community.coverHue) }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-[15px] font-semibold text-[#111]">{community.name}</h2>
                      <span className="rounded-md border border-[#ddd] bg-[#f3f3f3] px-1.5 py-0.5 text-[11px] text-[#555]">
                        {community.kind === 'group' ? '组合' : '个人'}
                      </span>
                      {joined && (
                        <span className="rounded-md bg-[#111] px-1.5 py-0.5 text-[11px] text-white">已加入</span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[var(--color-stage-muted)]">
                      {community.tagline}
                    </p>
                    <p className="mt-1.5 text-[12px] text-[var(--color-stage-muted)]">
                      {community.aliases.slice(0, 2).join(' / ')} · {formatCount(community.memberCount)} 位成员
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {searching && !nothing && (
        <section className="border-t border-[var(--color-stage-line)] px-4 pb-6 pt-4 lg:px-6">
          <h2 className="text-[13px] font-medium text-[var(--color-stage-muted)]">帖子</h2>
          {postResults.length === 0 ? (
            <p className="mt-2 text-[15px] leading-6 text-[var(--color-stage-muted)]">
              没有标题或正文匹配的帖子。
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {postResults.map((post) => {
                const community = orbit.getCommunity(post.communityId)
                const author = orbit.getUser(post.authorId)
                return (
                  <li key={post.id}>
                    <Link
                      to={`/post/${post.id}`}
                      className="block rounded-2xl border border-[var(--color-stage-line)] bg-white p-3"
                    >
                      <div className="text-[12px] text-[var(--color-stage-muted)]">
                        {community?.name} · {author?.name}
                      </div>
                      <div className="mt-1 text-[17px] font-semibold text-[#1c1c1e]">
                        {post.title || post.body.slice(0, 42)}
                      </div>
                      {post.title && (
                        <p className="mt-1 line-clamp-2 text-[15px] leading-6 text-[#3a3a3c]">{post.body}</p>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
