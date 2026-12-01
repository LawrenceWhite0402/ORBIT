import { ArrowLeft, Image as ImageIcon, Megaphone } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CalendarPanel } from '../components/CalendarPanel'
import { EmptyState } from '../components/EmptyState'
import { JoinButton } from '../components/JoinButton'
import { Photo } from '../components/Photo'
import { PostCard } from '../components/PostCard'
import { SortTabs } from '../components/SortTabs'
import { coverGradient, formatCount } from '../lib/format'
import { sortPosts } from '../lib/sort'
import { usePageTitle } from '../lib/usePageTitle'
import { postVisible } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'
import type { CommunityTab, SortMode } from '../types'

export function CommunityPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { getCommunity, posts, users, blockedByUser, sessionUserId } = useOrbit()
  const community = getCommunity(id)
  const [sort, setSort] = useState<SortMode>('latest')
  usePageTitle(community?.name ?? '社区')

  const rawTab = params.get('tab')
  const tab: CommunityTab =
    rawTab === 'album' || rawTab === 'official' || rawTab === 'calendar' || rawTab === 'discuss'
      ? rawTab
      : 'discuss'
  const setTab = (next: CommunityTab) => {
    const query = new URLSearchParams(params)
    query.set('tab', next)
    setParams(query, { replace: true })
  }

  const visible = useMemo(
    () =>
      posts.filter(
        (post) =>
          post.communityId === id &&
          postVisible(post, users, blockedByUser, sessionUserId),
      ),
    [posts, id, users, blockedByUser, sessionUserId],
  )
  const discussion = useMemo(
    () => sortPosts(visible.filter((post) => !post.isOfficial), sort),
    [visible, sort],
  )
  const album = useMemo(
    () =>
      sortPosts(
        visible.filter((post) => !post.isOfficial && post.kind === 'photo' && post.imageUrl),
        sort,
      ),
    [visible, sort],
  )
  const official = useMemo(
    () => sortPosts(visible.filter((post) => post.isOfficial), 'latest'),
    [visible],
  )

  if (!community) {
    return (
      <EmptyState
        icon={<Megaphone size={26} />}
        title="社区不存在"
        description="返回社区页重新搜索。"
        action={
          <Link to="/communities" className="text-[15px] text-[#222] underline">
            回到社区
          </Link>
        }
      />
    )
  }

  const tabs: { id: CommunityTab; label: string }[] = [
    { id: 'discuss', label: '讨论' },
    { id: 'album', label: '相册' },
    { id: 'official', label: '官方动态' },
    { id: 'calendar', label: '活动日历' },
  ]

  return (
    <div>
      <div className="px-3 pb-2 pt-2 lg:px-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-[15px] text-[var(--color-stage-muted)] hover:bg-[var(--color-stage-soft)]"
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
              <h1 className="text-[24px] font-semibold tracking-tight text-white">{community.name}</h1>
              <p className="mt-1 text-[12px] text-[#cfcfcf]">
                {community.kind === 'group' ? '组合社区' : '个人社区'} · {formatCount(community.memberCount)} 成员
              </p>
            </div>
            <JoinButton communityId={community.id} />
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-[#e4e4e4]">{community.tagline}</p>
          <Link to={`/community/${community.id}/rules`} className="mt-2 inline-flex min-h-11 items-center text-[13px] text-white underline">
            社区规范
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1 border-b border-[var(--color-stage-line)] px-4 lg:px-6">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`-mb-px min-h-11 border-b-2 px-3 text-[15px] font-medium ${
              tab === item.id ? 'border-[#111] text-[#111]' : 'border-transparent text-[var(--color-stage-muted)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {(tab === 'discuss' || tab === 'album') && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 lg:px-6">
          <div>
            <SortTabs value={sort} onChange={setSort} />
            <p className="mt-1 text-[11px] text-[var(--color-stage-muted)]">热门 = 赞 + 评论 × 2，置顶优先</p>
          </div>
          <Link
            to={`/compose?community=${community.id}&kind=${tab === 'album' ? 'photo' : 'text'}`}
            className="min-h-11 text-[15px] font-medium text-[#222] underline"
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
            description="成为第一个发言的人。"
            action={
              <Link to={`/compose?community=${community.id}`} className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold">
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
                className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold"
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
                className="overflow-hidden rounded-2xl border border-[var(--color-stage-line)] bg-white"
              >
                <Photo src={post.imageUrl} className="aspect-[3/4] w-full object-cover" />
                <div className="line-clamp-2 px-2.5 py-2 text-[13px] text-[var(--color-stage-muted)]">{post.body}</div>
              </Link>
            ))}
          </div>
        ))}

      {tab === 'official' &&
        (official.length === 0 ? (
          <EmptyState
            icon={<Megaphone size={26} weight="duotone" />}
            title="这条时间线上还没有官方公告"
            description="官方账号发布后，可以在这里点开阅读。"
          />
        ) : (
          official.map((post) => <PostCard key={post.id} post={post} />)
        ))}

      {tab === 'calendar' && <CalendarPanel communityId={community.id} />}
    </div>
  )
}
