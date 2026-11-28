import { Planet } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { PostCard } from '../components/PostCard'
import { useOrbit } from '../store/OrbitContext'

export function HomePage() {
  const { homeFeed, joinedIds, posts } = useOrbit()
  const joinedFeed = homeFeed.filter((p) => joinedIds.includes(p.communityId))
  const recommend = homeFeed.filter((p) => !joinedIds.includes(p.communityId))

  return (
    <div>
      <div className="px-4 pb-3 pt-1 lg:px-6 lg:pt-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-[var(--color-snow)] lg:text-[26px]">
          首页
        </h1>
        <p className="mt-1 text-[13px] leading-6 text-[var(--color-mist)] lg:text-[14px]">
          已加入社区的更新会汇聚在这里
        </p>
      </div>

      {joinedIds.length === 0 ? (
        <EmptyState
          icon={<Planet size={26} weight="duotone" />}
          title="还没有加入社区"
          description="去社区页搜索明星或组合，加入后这里会出现更新。"
          action={
            <Link
              to="/communities"
              className="mt-1 rounded-xl bg-[var(--color-orbit)] px-4 py-2.5 text-[13px] font-semibold text-[var(--color-ink)] transition active:scale-[0.98]"
            >
              去搜索社区
            </Link>
          }
        />
      ) : joinedFeed.length === 0 ? (
        <EmptyState
          icon={<Planet size={26} weight="duotone" />}
          title="社区暂无新动态"
          description="可以发一条图文或照片，首页会立刻出现你的更新。"
          action={
            <Link
              to="/compose"
              className="mt-1 rounded-xl bg-[var(--color-orbit)] px-4 py-2.5 text-[13px] font-semibold text-[var(--color-ink)] transition active:scale-[0.98]"
            >
              去发布
            </Link>
          }
        />
      ) : (
        <section>
          <div className="px-4 pb-2 text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--color-mist)]">
            已加入 · {joinedFeed.length}
          </div>
          {joinedFeed.map((post) => (
            <PostCard key={post.id} post={post} showCommunity />
          ))}
        </section>
      )}

      {recommend.length > 0 && (
        <section className="mt-2 border-t border-[var(--color-line)] pt-4">
          <div className="px-4 pb-2 text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--color-mist)]">
            推荐看看
          </div>
          {recommend.slice(0, 3).map((post) => (
            <PostCard key={post.id} post={post} showCommunity />
          ))}
        </section>
      )}

      {joinedIds.length > 0 && posts.some((p) => joinedIds.includes(p.communityId)) && (
        <p className="px-4 py-6 text-center text-[12px] text-[var(--color-mist)]">
          已经到底了
        </p>
      )}
    </div>
  )
}
