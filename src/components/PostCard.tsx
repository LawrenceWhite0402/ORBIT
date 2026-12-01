import { ChatCircle, Heart } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { formatCount, formatRelativeTime } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'
import type { Post } from '../types'
import { Avatar } from './Avatar'
import { Photo } from './Photo'
import { useAuthGate } from './useAuthGate'

export function PostCard({
  post,
  showCommunity = false,
}: {
  post: Post
  showCommunity?: boolean
}) {
  const { getUser, getCommunity, toggleLikePost } = useOrbit()
  const gate = useAuthGate()
  const author = getUser(post.authorId)
  const community = getCommunity(post.communityId)

  return (
    <article className="animate-rise border-b border-[var(--color-stage-line)] px-4 py-4 lg:px-6">
      <div className="flex gap-3">
        <Link to={`/user/${post.authorId}`} className="shrink-0">
          <Avatar name={author?.name ?? '?'} hue={author?.avatarHue ?? 200} src={author?.avatarUrl} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <Link to={`/user/${post.authorId}`} className="text-[15px] font-semibold text-[var(--color-stage-text)]">
              {author?.name ?? '未知用户'}
            </Link>
            {post.isOfficial && (
              <span className="rounded-md border border-[#ccc] bg-[#f0f0f0] px-1.5 py-0.5 text-[11px] font-medium text-[#333]">
                官方
              </span>
            )}
            {post.pinned && (
              <span className="rounded-md border border-[#ccc] bg-white px-1.5 py-0.5 text-[11px] text-[#333]">
                置顶
              </span>
            )}
            {post.featured && (
              <span className="rounded-md bg-[#111] px-1.5 py-0.5 text-[11px] text-white">精华</span>
            )}
            <span className="text-[12px] text-[var(--color-stage-muted)]">
              {formatRelativeTime(post.createdAt)}
              {post.updatedAt ? ' · 已编辑' : ''}
            </span>
          </div>
          {showCommunity && community && (
            <Link
              to={`/community/${community.id}`}
              className="mt-0.5 inline-block text-[13px] text-[#3a3a3c] underline-offset-2 hover:underline"
            >
              {community.name}社区
            </Link>
          )}

          <Link to={`/post/${post.id}`} className="mt-2 block">
            {post.title && (
              <h3 className="text-[17px] font-semibold leading-snug text-[var(--color-stage-text)]">
                {post.title}
              </h3>
            )}
            <p className={`text-[17px] leading-[1.4] text-[#2c2c2e] ${post.title ? 'mt-1' : ''}`}>
              {post.body}
            </p>
            {post.imageUrl && (
              <Photo
                src={post.imageUrl}
                className="mt-3 max-h-80 w-full rounded-2xl border border-[var(--color-stage-line)] object-cover"
              />
            )}
          </Link>

          <div className="mt-3 flex items-center gap-1">
            <button
              type="button"
              onClick={() => gate(() => toggleLikePost(post.id))}
              className={`hit-44 inline-flex items-center gap-1.5 rounded-xl px-3 text-[13px] transition active:scale-[0.97] ${
                post.likedByMe
                  ? 'like-on bg-[#e5e5ea] font-medium'
                  : 'text-[var(--color-stage-muted)] hover:bg-[var(--color-stage-soft)]'
              }`}
              aria-pressed={post.likedByMe}
            >
              <Heart weight={post.likedByMe ? 'fill' : 'regular'} size={18} />
              {formatCount(post.likeCount)}
            </button>
            <Link
              to={`/post/${post.id}`}
              className="hit-44 inline-flex items-center gap-1.5 rounded-xl px-3 text-[13px] text-[var(--color-stage-muted)] transition hover:bg-[var(--color-stage-soft)]"
            >
              <ChatCircle size={18} />
              {formatCount(post.commentCount)}
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
