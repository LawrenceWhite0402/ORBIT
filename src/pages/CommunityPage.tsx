import { ArrowLeft, Image as ImageIcon, Megaphone } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { PostCard } from '../components/PostCard'
import { SortTabs } from '../components/SortTabs'
import { coverGradient, formatCount } from '../lib/format'
import { sortPosts } from '../lib/sort'
import { useOrbit } from '../store/OrbitContext'
import type { CommunityTab, SortMode } from '../types'

export function CommunityPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { getCommunity, posts, isJoined, join, leave } = useOrbit()
  const community = getCommunity(id)
  const [sort, setSort] = useState<SortMode>('latest')

  const tab = (params.get('tab') as CommunityTab) || 'discuss'
  const setTab = (next: CommunityTab) => {
    const p = new URLSearchParams(params)
    p.set('tab', next)
    setParams(p, { replace: true })
  }

  const communityPosts = useMemo(
    () => posts.filter((p) => p.communityId === id && !p.isOfficial),
    [posts, id],
  )
  const discussion = useMemo(
    () => sortPosts(communityPosts, sort),
    [communityPosts, sort],
  )
  const album = useMemo(
    () =>
      sortPosts(
        communityPosts.filter((p) => p.kind === 'photo' && p.imageUrl),
        sort,
      ),
    [communityPosts, sort],
  )
  const official = useMemo(
    () =>
      sortPosts(
        posts.filter((p) => p.communityId === id && p.isOfficial),
        'latest',
      ),
    [posts, id],
  )

  if (!community) {
    return (
      <EmptyState
        icon={<Megaphone size={26} />}
        title="社区不存在"
        description="返回社区页重新搜索。"
        action={
          <Link to="/communities" className="text-[13px] text-[#222] underline">
            回到社区
          </Link>
        }
      />
    )
  }

  const joined = isJoined(community.id)
  const tabs: { id: CommunityTab; label: string }[] = [
    { id: 'discuss', label: '讨论' },
    { id: 'album', label: '相册' },
    { id: 'official', label: '官方动态' },
  ]

  return (
    <div>
      <div className="px-3 pb-2 pt-2 lg:px-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[13px] text-[var(--color-stage-muted)] hover:bg-[var(--color-stage-soft)]"
        >
          <ArrowLeft size={16} />
          返回
        </button>
      </div>

      <div
        className="mx-4 overflow-hidden rounded-3xl border border-[#222] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] lg:mx-6"
        style={{ background: coverGradient(community.coverHue) }}
      >
        <div className="bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.88))] px-4 pb-4 pt-16">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h1 className="text-[24px] font-semibold tracking-tight text-white">
                {community.name}
              </h1>
              <p className="mt-1 text-[12px] text-[#cfcfcf]">
                {community.kind === 'group' ? '组合社区' : '个人社区'} ·{' '}
                {formatCount(community.memberCount)} 成员
              </p>
            </div>
            <button
              type="button"
              onClick={() => (joined ? leave(community.id) : join(community.id))}
              className={`shrink-0 rounded-xl px-4 py-2 text-[13px] font-semibold transition ${
                joined ? 'btn-chrome-ghost' : 'btn-chrome'
              }`}
            >
              {joined ? '已加入' : '加入'}
            </button>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-[#e4e4e4]">
            {community.tagline}
          </p>
        </div>
      </div>

      <div className="mt-4 flex gap-1 border-b border-[var(--color-stage-line)] px-4 lg:px-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-[13px] font-medium transition ${
              tab === t.id
                ? 'border-[#111] text-[#111]'
                : 'border-transparent text-[var(--color-stage-muted)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'discuss' || tab === 'album') && (
        <div className="flex items-center justify-between px-4 py-3 lg:px-6">
          <SortTabs value={sort} onChange={setSort} />
          <Link
            to={`/compose?community=${community.id}&kind=${tab === 'album' ? 'photo' : 'text'}`}
            className="text-[13px] font-medium text-[#222] underline-offset-2 hover:underline"
          >
            {tab === 'album' ? '传照片' : '发帖'}
          </Link>
        </div>
      )}

      {tab === 'discuss' &&
        (discussion.length === 0 ? (
          <EmptyState
            icon={<Megaphone size={26} weight="duotone" />}
            title="还没有讨论"
            description="成为第一个发言的人，聊聊最新舞台或专辑。"
            action={
              <Link
                to={`/compose?community=${community.id}`}
                className="btn-stage rounded-xl px-4 py-2.5 text-[13px] font-semibold"
              >
                发图文
              </Link>
            }
          />
        ) : (
          discussion.map((post) => <PostCard key={post.id} post={post} />)
        ))}

      {tab === 'album' &&
        (album.length === 0 ? (
          <EmptyState
            icon={<ImageIcon size={26} weight="duotone" />}
            title="相册还是空的"
            description="上传一张照片，它会出现在这里，也会进入讨论流。"
            action={
              <Link
                to={`/compose?community=${community.id}&kind=photo`}
                className="btn-stage rounded-xl px-4 py-2.5 text-[13px] font-semibold"
              >
                上传照片
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-2 px-4 pb-6 md:gap-3 lg:grid-cols-3 lg:px-6">
            {album.map((post) => (
              <Link
                key={post.id}
                to={`/post/${post.id}`}
                className="group overflow-hidden rounded-2xl border border-[var(--color-stage-line)] bg-white animate-rise shadow-[inset_0_1px_0_#fff]"
              >
                <img
                  src={post.imageUrl}
                  alt=""
                  className="aspect-[3/4] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <div className="px-2.5 py-2 text-[12px] text-[var(--color-stage-muted)] line-clamp-2">
                  {post.body}
                </div>
              </Link>
            ))}
          </div>
        ))}

      {tab === 'official' &&
        (official.length === 0 ? (
          <EmptyState
            icon={<Megaphone size={26} weight="duotone" />}
            title="暂无官方动态"
            description="官方账号发布后会显示在这里。"
          />
        ) : (
          official.map((post) => <PostCard key={post.id} post={post} />)
        ))}
    </div>
  )
}
