import { ArrowLeft, Heart } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../components/Avatar'
import { EmptyState } from '../components/EmptyState'
import { Photo } from '../components/Photo'
import { ReportDialog } from '../components/ReportDialog'
import { useAuthGate } from '../components/useAuthGate'
import { formatCount, formatRelativeTime } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import { isBlockedPair } from '../lib/visibility'
import { useOrbit } from '../store/OrbitContext'

export function PostDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const orbit = useOrbit()
  const gate = useAuthGate()
  const post = orbit.getPost(id)
  const [body, setBody] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [reporting, setReporting] = useState(false)
  usePageTitle(post?.title || '帖子')

  const thread = useMemo(
    () =>
      orbit.comments
        .filter((comment) => comment.postId === id)
        .filter((comment) => {
          if (!orbit.me) return true
          return !isBlockedPair(orbit.blockedByUser, orbit.me.id, comment.authorId)
        })
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [orbit.comments, orbit.me, orbit.blockedByUser, id],
  )

  if (!post) {
    return (
      <EmptyState
        icon={<Heart size={26} />}
        title="帖子不存在"
        description="它可能已被删除，或链接已失效。"
        action={
          <Link to="/" className="text-[15px] underline">
            回首页
          </Link>
        }
      />
    )
  }

  const hiddenFromViewer = post.hidden && !orbit.me?.isDemoAdmin
  if (hiddenFromViewer) {
    return (
      <EmptyState
        icon={<Heart size={26} />}
        title="这条内容已处理"
        description="举报通过后，它不再出现在信息流里。"
        action={
          <Link to="/" className="text-[15px] underline">
            回首页
          </Link>
        }
      />
    )
  }

  const author = orbit.getUser(post.authorId)
  const community = orbit.getCommunity(post.communityId)
  const replyTarget = replyTo ? orbit.comments.find((comment) => comment.id === replyTo) : null
  const roots = thread.filter((comment) => !comment.parentId)
  const mine = orbit.me?.id === post.authorId

  const submit = () => {
    if (!body.trim()) return
    gate(() => {
      orbit.addComment({ postId: post.id, body: body.trim(), parentId: replyTo })
      setBody('')
      setReplyTo(null)
    })
  }

  return (
    <div className="pb-28">
      <div className="px-3 pb-2 pt-2 lg:px-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--color-stage-muted)]"
        >
          <ArrowLeft size={16} />
          返回
        </button>
      </div>

      <article className="px-4 lg:px-6">
        {post.hidden && (
          <p className="mb-3 rounded-xl bg-[#111] px-3 py-2 text-[13px] text-white">
            这条内容已被隐藏，仅演示管理员还能看到。
          </p>
        )}
        <div className="flex gap-3">
          <Link to={`/user/${post.authorId}`}>
            <Avatar name={author?.name ?? '?'} hue={author?.avatarHue ?? 200} src={author?.avatarUrl} size={42} />
          </Link>
          <div>
            <Link to={`/user/${post.authorId}`} className="text-[15px] font-semibold text-[var(--color-stage-text)]">
              {author?.name}
            </Link>
            <div className="text-[12px] text-[var(--color-stage-muted)]">
              {community && (
                <Link to={`/community/${community.id}`} className="underline">
                  {community.name}
                </Link>
              )}{' '}
              · {formatRelativeTime(post.createdAt)}
              {post.updatedAt ? ' · 已编辑' : ''}
            </div>
          </div>
        </div>
        {post.title && (
          <h1 className="mt-4 text-[22px] font-semibold leading-snug text-[var(--color-stage-text)]">
            {post.title}
          </h1>
        )}
        <p className="mt-3 whitespace-pre-wrap text-[17px] leading-[1.45] text-[#222]">{post.body}</p>
        {post.imageUrl && (
          <Photo
            src={post.imageUrl}
            loading="eager"
            className="mt-4 max-h-[420px] w-full rounded-2xl border border-[var(--color-stage-line)] object-cover"
          />
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-[var(--color-stage-line)] py-2">
          <button
            type="button"
            onClick={() => gate(() => orbit.toggleLikePost(post.id))}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[15px] ${
              post.likedByMe ? 'like-on bg-[#ececec] font-medium' : 'text-[var(--color-stage-muted)]'
            }`}
          >
            <Heart weight={post.likedByMe ? 'fill' : 'regular'} size={18} />
            {formatCount(post.likeCount)} 赞
          </button>
          <span className="text-[13px] text-[var(--color-stage-muted)]">{formatCount(post.commentCount)} 评论</span>
          {mine && (
            <Link to={`/post/${post.id}/edit`} className="min-h-11 text-[15px] text-[#1c1c1e] underline">
              编辑
            </Link>
          )}
          {!mine && (
            <>
              <button type="button" className="min-h-11 text-[15px] underline" onClick={() => gate(() => setReporting(true))}>
                举报
              </button>
              <button
                type="button"
                className="min-h-11 text-[15px] underline"
                onClick={() => gate(() => orbit.blockUser(post.authorId))}
              >
                屏蔽作者
              </button>
            </>
          )}
          {orbit.me?.isDemoAdmin && (
            <>
              <button type="button" className="min-h-11 text-[15px] underline" onClick={() => orbit.togglePin(post.id)}>
                {post.pinned ? '取消置顶' : '置顶'}
              </button>
              <button type="button" className="min-h-11 text-[15px] underline" onClick={() => orbit.toggleFeature(post.id)}>
                {post.featured ? '取消加精' : '加精'}
              </button>
            </>
          )}
        </div>
      </article>

      <section className="mt-2 px-4 lg:px-6">
        <h2 className="mb-3 text-[17px] font-semibold">评论</h2>
        {roots.length === 0 && <p className="mb-4 text-[15px] text-[var(--color-stage-muted)]">还没有评论。</p>}
        <ul className="space-y-4">
          {roots.map((comment) => {
            const user = orbit.getUser(comment.authorId)
            const replies = thread.filter((reply) => reply.parentId === comment.id)
            return (
              <li key={comment.id}>
                <div className="flex gap-2.5">
                  <Link to={`/user/${comment.authorId}`}>
                    <Avatar name={user?.name ?? '?'} hue={user?.avatarHue ?? 180} src={user?.avatarUrl} size={32} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/user/${comment.authorId}`} className="text-[15px] font-semibold">
                      {user?.name}
                    </Link>
                    <span className="ml-2 text-[12px] text-[var(--color-stage-muted)]">
                      {formatRelativeTime(comment.createdAt)}
                    </span>
                    <p className="mt-1 whitespace-pre-wrap text-[17px] leading-6 text-[#2a2a2a]">{comment.body}</p>
                    <div className="mt-1 flex gap-3">
                      <button
                        type="button"
                        className="min-h-11 text-[13px] text-[var(--color-stage-muted)]"
                        onClick={() => gate(() => orbit.toggleLikeComment(comment.id))}
                      >
                        {comment.likedByMe ? '已赞' : '赞'} {comment.likeCount || ''}
                      </button>
                      <button
                        type="button"
                        className="min-h-11 text-[13px] underline"
                        onClick={() => gate(() => setReplyTo(comment.id))}
                      >
                        回复
                      </button>
                    </div>
                    {replies.length > 0 && (
                      <ul className="mt-3 space-y-3 border-l border-[var(--color-stage-line)] pl-3">
                        {replies.map((reply) => {
                          const replyUser = orbit.getUser(reply.authorId)
                          return (
                            <li key={reply.id}>
                              <Link to={`/user/${reply.authorId}`} className="text-[15px] font-semibold">
                                {replyUser?.name}
                              </Link>
                              <p className="mt-1 text-[15px] leading-6 text-[#2a2a2a]">{reply.body}</p>
                              <button
                                type="button"
                                className="min-h-11 text-[13px] text-[var(--color-stage-muted)]"
                                onClick={() => gate(() => orbit.toggleLikeComment(reply.id))}
                              >
                                {reply.likedByMe ? '已赞' : '赞'} {reply.likeCount || ''}
                              </button>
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

      <div className="sticky bottom-0 border-t border-[var(--color-stage-line)] bg-[#f3f3f3] px-3 py-2">
        {orbit.me ? (
          <>
            {replyTarget && (
              <div className="mb-1 flex items-center justify-between text-[13px] text-[var(--color-stage-muted)]">
                <span>回复 {orbit.getUser(replyTarget.authorId)?.name}</span>
                <button type="button" onClick={() => setReplyTo(null)}>
                  取消
                </button>
              </div>
            )}
            <div className="flex gap-2">
              <input
                data-testid="comment-input"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder={replyTo ? '写回复' : '写评论'}
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#ccc] bg-white px-3 text-[17px] outline-none focus:border-[#888]"
                onKeyDown={(event) => {
                  if (event.key === 'Enter') submit()
                }}
              />
              <button type="button" data-testid="comment-submit" onClick={submit} className="btn-stage px-4 text-[15px] font-semibold">
                发送
              </button>
            </div>
          </>
        ) : (
          <Link
            to={`/login?next=${encodeURIComponent(`/post/${post.id}`)}`}
            className="inline-flex min-h-11 items-center text-[15px] text-[#1c1c1e] underline"
          >
            登录后可以评论、回复和点赞
          </Link>
        )}
      </div>

      {reporting && (
        <ReportDialog
          title="举报这条帖子"
          onClose={() => setReporting(false)}
          onSubmit={(reason) => {
            orbit.report({ targetType: 'post', targetId: post.id, reason })
            setReporting(false)
          }}
        />
      )}
    </div>
  )
}
