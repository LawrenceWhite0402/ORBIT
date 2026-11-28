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
    <article className="border-b border-[var(--color-line)] px-4 py-4 animate-rise">
      <div className="flex gap-3">
        <Avatar name={author?.name ?? '?'} hue={author?.avatarHue ?? 200} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[14px] font-semibold text-[var(--color-snow)]">
              {author?.name ?? '未知用户'}
            </span>
            {post.isOfficial && (
              <span className="rounded-md bg-[rgba(232,184,109,0.15)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-star)]">
                官方
              </span>
            )}
            <span className="text-[12px] text-[var(--color-mist)]">
              {formatRelativeTime(post.createdAt)}
            </span>
          </div>
          {showCommunity && community && (
            <Link
              to={`/community/${community.id}`}
              className="mt-0.5 inline-block text-[12px] text-[var(--color-orbit)]"
            >
              {community.name}社区
            </Link>
          )}

          <Link to={`/post/${post.id}`} className="mt-2 block">
            {post.title && (
              <h3 className="text-[15px] font-semibold leading-snug text-[var(--color-snow)]">
                {post.title}
              </h3>
            )}
            <p
              className={`text-[14px] leading-7 text-[#d5dceb] lg:text-[15px] ${
                post.title ? 'mt-1' : ''
              }`}
            >
              {post.body}
            </p>
            {post.imageUrl && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-3)]">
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
                  ? 'text-[var(--color-rose)]'
                  : 'text-[var(--color-mist)] hover:bg-[var(--color-ink-3)]'
              }`}
              aria-pressed={post.likedByMe}
            >
              <Heart weight={post.likedByMe ? 'fill' : 'regular'} size={18} />
              {formatCount(post.likeCount)}
            </button>
            <Link
              to={`/post/${post.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] text-[var(--color-mist)] transition hover:bg-[var(--color-ink-3)] active:scale-[0.97]"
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
