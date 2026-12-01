import { ArrowLeft, Image as ImageIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Photo } from '../components/Photo'
import { threadMessages } from '../lib/inbox'
import { readImageFile } from '../lib/image'
import { formatRelativeTime } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'

export function ChatPage() {
  const { conversationId = '' } = useParams()
  const navigate = useNavigate()
  const {
    me,
    myConversations,
    messages,
    getUser,
    sendDirectMessage,
    markConversationRead,
  } = useOrbit()
  const [body, setBody] = useState('')
  const [imageUrl, setImageUrl] = useState<string | undefined>()
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const markRef = useRef(markConversationRead)

  useEffect(() => {
    markRef.current = markConversationRead
  }, [markConversationRead])

  const conversation = myConversations.find((item) => item.id === conversationId)
  const otherId = conversation?.participantIds.find((id) => id !== me?.id)
  const other = otherId ? getUser(otherId) : undefined
  const thread = threadMessages(messages, conversationId)
  usePageTitle(other ? `与${other.name}私聊` : '私聊')

  useEffect(() => {
    if (!conversationId) return
    markRef.current(conversationId)
  }, [conversationId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [thread.length])

  if (!me) {
    return (
      <EmptyState
        icon={<ArrowLeft size={26} />}
        title="登录后才能私聊"
        description="这是成员之间的一对一对话。"
        action={
          <Link
            to={`/login?next=${encodeURIComponent(`/messages/${conversationId}`)}`}
            className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold"
          >
            去登录
          </Link>
        }
      />
    )
  }

  if (!conversation || !other) {
    return (
      <EmptyState
        icon={<ArrowLeft size={26} />}
        title="没有这段对话"
        description="从资料页或评论里的用户名可以发起私聊。"
        action={
          <Link to="/messages?tab=chat" className="text-[15px] underline">
            回消息
          </Link>
        }
      />
    )
  }

  const send = () => {
    if (!body.trim() && !imageUrl) return
    sendDirectMessage(conversation.id, body, imageUrl)
    setBody('')
    setImageUrl(undefined)
    setError(null)
  }

  return (
    <div className="flex min-h-[70dvh] flex-col">
      <div className="border-b border-[var(--color-stage-line)] px-3 py-2 lg:px-4">
        <button
          type="button"
          onClick={() => navigate('/messages?tab=chat')}
          className="inline-flex min-h-11 items-center gap-1 text-[15px] text-[var(--color-stage-muted)]"
        >
          <ArrowLeft size={16} />
          消息
        </button>
        <div className="flex items-center justify-between gap-3 pb-2">
          <h1 className="text-[20px] font-semibold text-[#1c1c1e]">{other.name}</h1>
          <Link to={`/user/${other.id}`} className="text-[13px] text-[#1c1c1e] underline">
            资料
          </Link>
        </div>
        <p className="pb-2 text-[12px] leading-5 text-[var(--color-stage-muted)]">
          成员私聊。不是付费艺人信箱，也没有群聊。
        </p>
      </div>

      <div className="flex-1 space-y-3 px-4 py-4">
        {thread.map((message) => {
          const mine = message.authorId === me.id
          return (
            <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                  mine
                    ? 'bg-[#1c1c1e] text-white'
                    : 'border border-[#ddd] bg-white text-[#1c1c1e]'
                }`}
              >
                {message.body && (
                  <p className="whitespace-pre-wrap break-words text-[17px] leading-6">
                    {message.body}
                  </p>
                )}
                {message.imageUrl && (
                  <Photo
                    src={message.imageUrl}
                    alt=""
                    className="mt-2 max-h-56 w-full rounded-xl object-cover"
                  />
                )}
                <p className={`mt-1 text-[11px] ${mine ? 'text-white/70' : 'text-[#8e8e93]'}`}>
                  {formatRelativeTime(message.createdAt)}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <div className="sticky bottom-0 border-t border-[var(--color-stage-line)] bg-[#f3f3f3] px-3 py-2">
        {imageUrl && (
          <Photo src={imageUrl} alt="" className="mb-2 h-20 w-20 rounded-xl object-cover" />
        )}
        {error && <p className="mb-1 text-[13px] text-[#1c1c1e]">{error}</p>}
        <div className="flex items-end gap-2">
          <label className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#ccc] bg-white">
            <ImageIcon size={18} />
            <span className="sr-only">发送图片</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (!file) return
                readImageFile(file)
                  .then((url) => {
                    setImageUrl(url)
                    setError(null)
                  })
                  .catch((err: unknown) =>
                    setError(err instanceof Error ? err.message : '图片读取失败'),
                  )
              }}
            />
          </label>
          <textarea
            data-testid="chat-input"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={2}
            placeholder="发一条消息"
            className="min-w-0 flex-1 resize-none rounded-2xl border border-[#ccc] bg-white px-3 py-2 text-[17px] outline-none focus:border-[#888]"
          />
          <button
            type="button"
            data-testid="chat-submit"
            onClick={send}
            className="btn-stage px-4 text-[15px] font-semibold"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  )
}
