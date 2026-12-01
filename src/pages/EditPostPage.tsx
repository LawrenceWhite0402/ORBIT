import { ArrowLeft, Image as ImageIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { readImageFile } from '../lib/image'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'

export function EditPostPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getPost, me, updatePost } = useOrbit()
  const post = getPost(id)
  usePageTitle('编辑帖子')
  const [title, setTitle] = useState(post?.title ?? '')
  const [body, setBody] = useState(post?.body ?? '')
  const [imageUrl, setImageUrl] = useState(post?.imageUrl)
  const [error, setError] = useState<string | null>(null)

  if (!me) {
    return (
      <EmptyState
        icon={<ArrowLeft size={26} />}
        title="登录后才能编辑"
        description="只有作者可以改自己的帖子。"
        action={
          <Link
            to={`/login?next=${encodeURIComponent(`/post/${id}/edit`)}`}
            className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold"
          >
            去登录
          </Link>
        }
      />
    )
  }

  if (!post) {
    return (
      <EmptyState
        icon={<ArrowLeft size={26} />}
        title="帖子不存在"
        description="它可能已被处理。"
        action={
          <Link to="/" className="text-[15px] underline">
            回首页
          </Link>
        }
      />
    )
  }

  if (post.authorId !== me.id) {
    return (
      <EmptyState
        icon={<ArrowLeft size={26} />}
        title="只能编辑自己的帖子"
        description="这篇是别人写的。"
        action={
          <Link to={`/post/${post.id}`} className="text-[15px] underline">
            返回帖子
          </Link>
        }
      />
    )
  }

  const save = () => {
    if (!body.trim()) {
      setError('正文不能为空')
      return
    }
    if (post.kind === 'photo' && !imageUrl) {
      setError('照片帖需要保留或更换图片')
      return
    }
    updatePost({
      postId: post.id,
      title: post.kind === 'text' ? title : undefined,
      body,
      imageUrl,
    })
    navigate(`/post/${post.id}`)
  }

  return (
    <div className="px-4 pb-8 pt-2 lg:px-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--color-stage-muted)]"
      >
        <ArrowLeft size={16} />
        返回
      </button>
      <h1 className="mt-2 text-[28px] font-bold text-[var(--color-stage-text)]">编辑</h1>
      {post.kind === 'text' && (
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="标题（可选）"
          className="mt-4 w-full rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] outline-none focus:border-[#888]"
        />
      )}
      <textarea
        data-testid="edit-body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={6}
        className="mt-3 w-full resize-none rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] leading-7 outline-none focus:border-[#888]"
      />
      <label className="mt-3 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-[#bbb] bg-white px-4 py-6">
        <ImageIcon size={24} />
        <span className="text-[15px]">{imageUrl ? '更换图片' : '添加图片'}</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            readImageFile(file)
              .then(setImageUrl)
              .catch((err: unknown) =>
                setError(err instanceof Error ? err.message : '图片读取失败'),
              )
          }}
        />
      </label>
      {imageUrl && <img src={imageUrl} alt="" className="mt-3 max-h-64 w-full rounded-2xl object-cover" />}
      {error && <p className="mt-3 text-[15px]">{error}</p>}
      <button
        type="button"
        data-testid="edit-save"
        onClick={save}
        className="btn-stage mt-5 w-full text-[17px] font-semibold"
      >
        保存
      </button>
    </div>
  )
}
