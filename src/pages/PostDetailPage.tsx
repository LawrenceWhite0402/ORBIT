import { ArrowLeft, Heart } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { formatCount, formatRelativeTime } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'

export function PostDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const {
    getPost,
    getUser,
    getCommunity,
    comments,
    toggleLikePost,
    toggleLikeComment,
    addComment,
  } = useOrbit()
  const post = getPost(id)
  const [body, setBody] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)

  const thread = useMemo(
    () =>
      comments
        .filter((c) => c.postId === id)
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        ),
    [comments, id],
  )

  const roots = thread.filter((c) => !c.parentId)

  if (!post) {
    return (
      <EmptyState
        icon={<Heart size={26} />}
        title="帖子不存在"
        description="它可能已被删除，或链接已失效。"
        action={
          <Link to="/" className="text-[13px] text-[#222] underline">
            回首页
          </Link>
        }
      />
    )
  }

  const author = getUser(post.authorId)
  const community = getCommunity(post.communityId)
  const replyTarget = replyTo ? comments.find((c) => c.id === replyTo) : null

  const submit = () => {
    if (!body.trim()) return
    addComment({ postId: post.id, body: body.trim(), parentId: replyTo })
    setBody('')
    setReplyTo(null)
  }

  return (
    <div className="pb-28">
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

      <article className="px-4 lg:px-6">
        <div className="flex gap-3">
          <Avatar name={author?.name ?? '?'} hue={author?.avatarHue ?? 200} size={42} />
          <div>
            <div className="text-[15px] font-semibold text-[var(--color-stage-text)]">
              {author?.name}
            </div>
            <div className="text-[12px] text-[var(--color-stage-muted)]">
              {community?.name} · {formatRelativeTime(post.createdAt)}
            </div>
          </div>
        </div>
        {post.title && (
          <h1 className="mt-4 text-[20px] font-semibold leading-snug text-[var(--color-stage-text)]">
            {post.title}
          </h1>
        )}
        <p className="mt-3 text-[15px] leading-7 text-[#222]">{post.body}</p>
        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt=""
            className="mt-4 max-h-[420px] w-full rounded-2xl border border-[var(--color-stage-line)] object-cover"
          />
        )}
        <div className="mt-4 flex items-center gap-3 border-y border-[var(--color-stage-line)] py-3">
          <button
            type="button"
            onClick={() => toggleLikePost(post.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[13px] ${
              post.likedByMe
                ? 'like-on bg-[#ececec] font-medium'
                : 'text-[var(--color-stage-muted)]'
            }`}
          >
            <Heart weight={post.likedByMe ? 'fill' : 'regular'} size={18} />
            {formatCount(post.likeCount)} 赞
          </button>
          <span className="text-[13px] text-[var(--color-stage-muted)]">
            {formatCount(post.commentCount)} 评论
          </span>
        </div>
      </article>

      <section className="mt-2 px-4 lg:px-6">
        <h2 className="mb-3 text-[14px] font-semibold text-[var(--color-stage-text)]">
          评论
        </h2>
        {roots.length === 0 && (
          <p className="mb-4 text-[13px] text-[var(--color-stage-muted)]">
            还没有评论，来抢沙发。
          </p>
        )}
        <ul className="space-y-4">
          {roots.map((c) => {
            const u = getUser(c.authorId)
            const replies = thread.filter((r) => r.parentId === c.id)
            return (
              <li key={c.id} className="animate-rise">
                <div className="flex gap-2.5">
                  <Avatar name={u?.name ?? '?'} hue={u?.avatarHue ?? 180} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold">{u?.name}</span>
                      <span className="text-[11px] text-[var(--color-stage-muted)]">
                        {formatRelativeTime(c.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[14px] leading-relaxed text-[#2a2a2a]">
                      {c.body}
                    </p>
                    <div className="mt-1.5 flex gap-3">
                      <button
                        type="button"
                        onClick={() => toggleLikeComment(c.id)}
                        className={`text-[12px] ${
                          c.likedByMe
                            ? 'like-on font-medium'
                            : 'text-[var(--color-stage-muted)]'
                        }`}
                      >
                        {c.likedByMe ? '已赞' : '赞'} {c.likeCount || ''}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyTo(c.id)}
                        className="text-[12px] text-[var(--color-stage-muted)]"
                      >
                        回复
                      </button>
                    </div>
                    {replies.length > 0 && (
                      <ul className="mt-3 space-y-3 border-l border-[var(--color-stage-line)] pl-3">
                        {replies.map((r) => {
                          const ru = getUser(r.authorId)
                          return (
                            <li key={r.id}>
                              <div className="flex gap-2">
                                <Avatar
                                  name={ru?.name ?? '?'}
                                  hue={ru?.avatarHue ?? 180}
                                  size={26}
                                />
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[12px] font-semibold">
                                      {ru?.name}
                                    </span>
                                    <span className="text-[11px] text-[var(--color-stage-muted)]">
                                      {formatRelativeTime(r.createdAt)}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[13px] text-[#2a2a2a]">
                                    {r.body}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => toggleLikeComment(r.id)}
                                    className={`mt-1 text-[11px] ${
                                      r.likedByMe
                                        ? 'like-on font-medium'
                                        : 'text-[var(--color-stage-muted)]'
                                    }`}
                                  >
                                    {r.likedByMe ? '已赞' : '赞'} {r.likeCount || ''}
                                  </button>
                                </div>
                              </div>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="sticky bottom-0 border-t border-[var(--color-stage-line)] bg-[rgba(243,243,243,0.96)] px-3 py-2 backdrop-blur-md">
        {replyTarget && (
          <div className="mb-1.5 flex items-center justify-between text-[12px] text-[var(--color-stage-muted)]">
            <span>回复 {getUser(replyTarget.authorId)?.name}</span>
            <button type="button" onClick={() => setReplyTo(null)}>
              取消
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={replyTo ? '写回复…' : '写评论…'}
            className="min-w-0 flex-1 rounded-xl border border-[#ccc] bg-white px-3 py-2.5 text-[14px] outline-none focus:border-[#888]"
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit()
            }}
          />
          <button
            type="button"
            onClick={submit}
            className="btn-stage rounded-xl px-3.5 text-[13px] font-semibold"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  )
}
