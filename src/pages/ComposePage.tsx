import { Image as ImageIcon, WarningCircle } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useOrbit } from '../store/OrbitContext'

export function ComposePage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { communities, joinedIds, isJoined, join, addPost } = useOrbit()

  const initialCommunity =
    params.get('community') &&
    communities.some((c) => c.id === params.get('community'))
      ? (params.get('community') as string)
      : joinedIds[0] ?? ''
  const initialKind = params.get('kind') === 'photo' ? 'photo' : 'text'

  const [communityId, setCommunityId] = useState(initialCommunity)
  const [kind, setKind] = useState<'text' | 'photo'>(initialKind)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState<string | undefined>()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const selectable = useMemo(() => {
    const joined = communities.filter((c) => isJoined(c.id))
    if (communityId && !joined.some((c) => c.id === communityId)) {
      const extra = communities.find((c) => c.id === communityId)
      return extra ? [extra, ...joined] : joined
    }
    return joined
  }, [communities, isJoined, communityId])

  const onPickImage = (file: File | null) => {
    if (!file) {
      setImageUrl(undefined)
      return
    }
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setImageUrl(String(reader.result))
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  const ensureJoined = () => {
    if (!communityId) return false
    if (!isJoined(communityId)) join(communityId)
    return true
  }

  const submit = async () => {
    setError(null)
    if (!communityId) {
      setError('请先选择要发布到的社区。可先去社区页加入一个。')
      return
    }
    if (!body.trim() && kind === 'text') {
      setError('写点内容再发布吧')
      return
    }
    if (kind === 'photo' && !imageUrl) {
      setError('照片帖需要选择一张图片')
      return
    }
    if (kind === 'photo' && !body.trim()) {
      setError('给照片加一句说明')
      return
    }

    ensureJoined()
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 350))
    addPost({
      communityId,
      kind,
      title: title.trim() || undefined,
      body: body.trim() || (kind === 'photo' ? '分享一张照片' : ''),
      imageUrl:
        imageUrl ||
        (kind === 'photo'
          ? `https://picsum.photos/seed/orbit-upload-${Date.now()}/900/1100`
          : undefined),
    })
    setSubmitting(false)
    navigate(
      kind === 'photo'
        ? `/community/${communityId}?tab=album`
        : `/community/${communityId}?tab=discuss`,
    )
  }

  return (
    <div className="px-4 pb-8 pt-1">
      <h1 className="text-[22px] font-semibold tracking-tight">发布</h1>
      <p className="mt-1 text-[13px] text-[var(--color-mist)]">
        发图文讨论，或上传照片进入社区相册
      </p>

      <div className="mt-4 inline-flex rounded-xl bg-[var(--color-ink-3)] p-1">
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
            className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition ${
              kind === item.id
                ? 'bg-[var(--color-ink)] text-[var(--color-snow)]'
                : 'text-[var(--color-mist)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="mt-5 block text-[12px] font-medium text-[var(--color-mist)]">
        发布到社区
      </label>
      {selectable.length === 0 ? (
        <div className="mt-2 rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-ink-2)] px-4 py-4 text-[13px] text-[var(--color-mist)]">
          你还没有加入社区。
          <button
            type="button"
            className="ml-1 text-[var(--color-orbit)]"
            onClick={() => navigate('/communities')}
          >
            去搜索加入
          </button>
        </div>
      ) : (
        <select
          value={communityId}
          onChange={(e) => setCommunityId(e.target.value)}
          className="mt-2 w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] px-3 py-3 text-[14px] outline-none focus:border-[var(--color-orbit)]"
        >
          {selectable.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {!isJoined(c.id) ? '（将自动加入）' : ''}
            </option>
          ))}
        </select>
      )}

      {kind === 'text' && (
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="标题（可选）"
          className="mt-4 w-full rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] px-3 py-3 text-[14px] outline-none placeholder:text-[var(--color-mist)] focus:border-[var(--color-orbit)]"
        />
      )}

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={kind === 'photo' ? '照片说明…' : '分享你的看法、现场或应援想法…'}
        rows={6}
        className="mt-3 w-full resize-none rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] px-3 py-3 text-[14px] leading-relaxed outline-none placeholder:text-[var(--color-mist)] focus:border-[var(--color-orbit)]"
      />

      {kind === 'photo' && (
        <div className="mt-3">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--color-line)] bg-[var(--color-ink-2)] px-4 py-8 text-center transition hover:border-[rgba(126,184,255,0.45)]">
            <ImageIcon size={28} className="text-[var(--color-orbit)]" />
            <span className="text-[13px] text-[var(--color-snow)]">
              {imageUrl ? '重新选择图片' : '选择本地图片'}
            </span>
            <span className="text-[11px] text-[var(--color-mist)]">
              也支持不选图时使用占位图演示
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
            />
          </label>
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="mt-3 max-h-64 w-full rounded-2xl object-cover"
            />
          )}
          {!imageUrl && (
            <button
              type="button"
              onClick={() =>
                setImageUrl(
                  `https://picsum.photos/seed/orbit-demo-${Date.now()}/900/1100`,
                )
              }
              className="mt-3 text-[13px] text-[var(--color-orbit)]"
            >
              使用演示占位图
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[rgba(240,168,184,0.35)] bg-[rgba(240,168,184,0.08)] px-3 py-2.5 text-[13px] text-[var(--color-rose)]">
          <WarningCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={submitting}
        onClick={submit}
        className="mt-5 w-full rounded-2xl bg-[var(--color-orbit)] py-3.5 text-[15px] font-semibold text-[var(--color-ink)] transition active:scale-[0.99] disabled:opacity-60"
      >
        {submitting ? '发布中…' : kind === 'photo' ? '发布照片' : '发布图文'}
      </button>
    </div>
  )
}
