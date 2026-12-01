import { Planet } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { PostCard } from '../components/PostCard'
import { usePageTitle } from '../lib/usePageTitle'
import { sortPosts } from '../lib/sort'
import { postVisible } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'

export function HomePage() {
  const orbit = useOrbit()
  usePageTitle('首页')
  const visible = orbit.posts.filter(
    (post) =>
      !post.isOfficial &&
      postVisible(post, orbit.users, orbit.blockedByUser, orbit.sessionUserId),
  )
  const joinedFeed = sortPosts(
    visible.filter((post) => orbit.joinedIds.includes(post.communityId)),
    'latest',
  )
  const recommend = sortPosts(
    visible.filter((post) => !orbit.joinedIds.includes(post.communityId)),
    'latest',
  ).slice(0, 3)
  const guestFeed = sortPosts(visible, 'latest')

  return (
    <div>
      <div className="border-b border-[var(--color-stage-line)] px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
        <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)] lg:text-[34px]">
          首页
        </h1>
        <p className="mt-1 text-[15px] leading-6 text-[var(--color-stage-muted)]">
          {orbit.me ? '已加入社区的更新会汇聚在这里' : '未登录也可以浏览公开讨论'}
        </p>
        {orbit.me && (
          <Link to="/calendar" className="mt-2 inline-flex min-h-11 items-center text-[15px] text-[#1c1c1e] underline">
            已加入明星的活动日历
          </Link>
        )}
      </div>

      {!orbit.me ? (
        <section>
          <div className="px-4 pb-2 pt-3 text-[12px] text-[var(--color-stage-muted)] lg:px-6">
            公开信息流 · {guestFeed.length} 条
          </div>
          {guestFeed.map((post) => (
            <PostCard key={post.id} post={post} showCommunity />
          ))}
          <p className="px-4 py-6 text-center text-[13px] text-[var(--color-stage-muted)]">
            登录并加入社区后，这里会改成你的更新。
            <Link to="/login?next=%2F" className="ml-1 text-[#1c1c1e] underline">
              去登录
            </Link>
          </p>
        </section>
      ) : orbit.joinedIds.length === 0 ? (
        <div className="px-4 py-4 lg:px-6">
          <p className="text-[17px] leading-7 text-[#1c1c1e]">还没有加入社区。</p>
          <p className="mt-1 text-[15px] leading-6 text-[var(--color-stage-muted)]">
            下面是公开推荐。搜索并加入后，这里会换成那些社区的更新。
          </p>
          <Link to="/communities" className="btn-stage mt-3 inline-block px-5 py-2.5 text-[15px] font-semibold">
            去搜索社区
          </Link>
        </div>
      ) : joinedFeed.length === 0 ? (
        <EmptyState
          icon={<Planet size={26} weight="duotone" />}
          title="社区暂无新动态"
          description="可以发一条图文或照片，首页会立刻出现你的更新。"
          action={
            <Link to="/compose" className="btn-stage mt-1 inline-block px-5 py-2.5 text-[15px] font-semibold">
              去发布
            </Link>
          }
        />
      ) : (
        <section>
          <div className="px-4 pb-2 pt-3 text-[12px] font-medium tracking-[0.06em] text-[var(--color-stage-muted)] lg:px-6">
            来自已加入 · {joinedFeed.length} 条
          </div>
          {joinedFeed.map((post) => (
            <PostCard key={post.id} post={post} showCommunity />
          ))}
        </section>
      )}

      {orbit.me && recommend.length > 0 && (
        <section className="mt-1 border-t border-[var(--color-stage-line)] pt-3">
          <div className="px-4 pb-2 text-[12px] font-medium tracking-[0.06em] text-[var(--color-stage-muted)] lg:px-6">
            推荐看看
          </div>
          {recommend.map((post) => (
            <PostCard key={post.id} post={post} showCommunity />
          ))}
        </section>
      )}
    </div>
  )
}
