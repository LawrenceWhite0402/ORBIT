import { Image as ImageIcon, WarningCircle } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { readImageFile } from '../lib/image'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'

export function ComposePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { communities, joinedIds, isJoined, addPost, me } = useOrbit()
  usePageTitle('发布')

  const preset =
    params.get('community') && communities.some((community) => community.id === params.get('community'))
      ? (params.get('community') as string)
      : ''
  const initialCommunity = joinedIds.includes(preset) ? preset : (joinedIds[0] ?? '')
  const initialKind = params.get('kind') === 'photo' ? 'photo' : 'text'

  const [communityId, setCommunityId] = useState(initialCommunity)
  const [kind, setKind] = useState<'text' | 'photo'>(initialKind)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState<string | undefined>()
  const [error, setError] = useState<string | null>(null)

  const selectable = useMemo(
    () => communities.filter((community) => isJoined(community.id)),
    [communities, isJoined],
  )

  if (!me) {
    const next = `/compose${params.toString() ? `?${params.toString()}` : ''}`
    return (
      <div className="px-4 py-8 lg:px-6">
        <h1 className="text-[28px] font-bold text-[var(--color-stage-text)]">发布</h1>
        <p className="mt-2 text-[17px] leading-7 text-[#2c2c2e]">
          浏览不需要登录。发图文或照片需要先进入星环。
        </p>
        <Link
          to={`/login?next=${encodeURIComponent(next)}`}
          className="btn-stage mt-5 inline-flex items-center px-5 text-[17px] font-semibold"
        >
          去登录
        </Link>
      </div>
    )
  }

  const onPickImage = (file: File | null) => {
    if (!file) return
    readImageFile(file)
      .then((url) => {
        setImageUrl(url)
        setError(null)
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : '图片读取失败'))
  }

  const submit = () => {
    setError(null)
    if (!communityId || !isJoined(communityId)) {
      setError('请先加入一个社区，再发布到那里。')
      return
    }
    if (kind === 'text' && !body.trim()) {
      setError('写点内容再发布')
      return
    }
    if (kind === 'photo' && !imageUrl) {
      setError('照片帖需要一张图片，也可以先用演示占位图')
      return
    }
    if (kind === 'photo' && !body.trim()) {
      setError('给照片加一句说明')
      return
    }
    const id = addPost({
      communityId,
      kind,
      title: title.trim() || undefined,
      body: body.trim(),
      imageUrl,
    })
    if (id) navigate(`/post/${id}`)
  }

  return (
    <div className="px-4 pb-8 pt-4 lg:px-6 lg:pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">发布</h1>
      <p className="mt-1 text-[15px] text-[var(--color-stage-muted)]">
        发图文讨论，或上传照片进入社区相册
      </p>

      <div className="mt-4 inline-flex rounded-xl border border-[#d0d0d0] bg-[#ececec] p-1">
        {(
          [
            { id: 'text', label: '图文' },
            { id: 'photo', label: '照片' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setKind(item.id)}
            className={`min-h-11 rounded-lg px-4 text-[15px] font-medium ${
              kind === item.id ? 'bg-white text-[#111] shadow-sm' : 'text-[#666]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="mt-5 block text-[13px] text-[var(--color-stage-muted)]">
        发布到社区
        {selectable.length === 0 ? (
          <div className="mt-2 rounded-2xl border border-dashed border-[#ccc] bg-white px-4 py-4 text-[15px] text-[#3a3a3c]">
            你还没有加入社区。
            <Link to="/communities" className="ml-1 text-[#111] underline">
              去搜索加入
            </Link>
          </div>
        ) : (
          <select
            value={communityId}
            onChange={(event) => setCommunityId(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] outline-none focus:border-[#888]"
          >
            {selectable.map((community) => (
              <option key={community.id} value={community.id}>
                {community.name}
              </option>
            ))}
          </select>
        )}
      </label>

      {kind === 'text' && (
        <input
          data-testid="compose-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="标题（可选）"
          className="mt-4 w-full rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] outline-none placeholder:text-[#8e8e93] focus:border-[#888]"
        />
      )}
      <textarea
        data-testid="compose-body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={kind === 'photo' ? '照片说明' : '分享你的看法、现场或应援想法'}
        rows={6}
        className="mt-3 w-full resize-none rounded-2xl border border-[#ccc] bg-white px-3 py-3 text-[17px] leading-7 outline-none placeholder:text-[#8e8e93] focus:border-[#888]"
      />

      <div className="mt-3">
        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#bbb] bg-white px-4 py-6 text-center">
          <ImageIcon size={28} />
          <span className="text-[15px]">{imageUrl ? '重新选择图片' : '选择本地图片'}</span>
          <input
            data-testid="compose-image"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => onPickImage(event.target.files?.[0] ?? null)}
          />
        </label>
        {imageUrl && <img src={imageUrl} alt="" className="mt-3 max-h-64 w-full rounded-2xl object-cover" />}
        {kind === 'photo' && !imageUrl && (
          <button
            type="button"
            className="mt-3 text-[15px] text-[#1c1c1e] underline"
            onClick={() =>
              setImageUrl(`https://picsum.photos/seed/orbit-demo-${Date.now()}/900/1100`)
            }
          >
            使用演示占位图
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#ccc] bg-[#f3f3f3] px-3 py-2.5 text-[15px]">
          <WarningCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="button"
        data-testid="compose-submit"
        onClick={submit}
        className="btn-stage mt-5 w-full text-[17px] font-semibold"
      >
        {kind === 'photo' ? '发布照片' : '发布图文'}
      </button>
    </div>
  )
}
