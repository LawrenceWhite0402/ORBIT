import { ChatCircle, Heart } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { formatCount, formatRelativeTime } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'
import type { Post } from '../types'
import { Avatar } from './Avatar'

export function PostCard({
  post,
  showCommunity = false,
}: {
  post: Post
  showCommunity?: boolean
}) {
  const { getUser, getCommunity, toggleLikePost } = useOrbit()
  const author = getUser(post.authorId)
  const community = getCommunity(post.communityId)

  return (
    <article className="border-b border-[var(--color-stage-line)] px-4 py-4 animate-rise lg:px-6">
      <div className="flex gap-3">
        <Avatar name={author?.name ?? '?'} hue={author?.avatarHue ?? 200} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[14px] font-semibold text-[var(--color-stage-text)]">
              {author?.name ?? '未知用户'}
            </span>
            {post.isOfficial && (
              <span className="rounded-md border border-[#ccc] bg-[#f0f0f0] px-1.5 py-0.5 text-[11px] font-medium text-[#333]">
                官方
              </span>
            )}
            <span className="text-[12px] text-[var(--color-stage-muted)]">
              {formatRelativeTime(post.createdAt)}
            </span>
          </div>
          {showCommunity && community && (
            <Link
              to={`/community/${community.id}`}
              className="mt-0.5 inline-block text-[12px] text-[#333] underline-offset-2 hover:underline"
            >
              {community.name}社区
            </Link>
          )}

          <Link to={`/post/${post.id}`} className="mt-2 block">
            {post.title && (
              <h3 className="text-[15px] font-semibold leading-snug text-[var(--color-stage-text)]">
                {post.title}
              </h3>
            )}
            <p
              className={`text-[14px] leading-7 text-[#2a2a2a] lg:text-[15px] ${
                post.title ? 'mt-1' : ''
              }`}
            >
              {post.body}
            </p>
            {post.imageUrl && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-stage-line)] bg-[var(--color-stage-soft)]">
                <img
                  src={post.imageUrl}
                  alt=""
                  className="max-h-80 w-full object-cover"
                  loading="lazy"
                />
              </div>
            )}
          </Link>

          <div className="mt-3 flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleLikePost(post.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] transition active:scale-[0.97] ${
                post.likedByMe
                  ? 'like-on bg-[#ececec] font-medium'
                  : 'text-[var(--color-stage-muted)] hover:bg-[var(--color-stage-soft)]'
              }`}
              aria-pressed={post.likedByMe}
            >
              <Heart weight={post.likedByMe ? 'fill' : 'regular'} size={18} />
              {formatCount(post.likeCount)}
            </button>
            <Link
              to={`/post/${post.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-[var(--color-stage-muted)] transition hover:bg-[var(--color-stage-soft)] active:scale-[0.97]"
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
