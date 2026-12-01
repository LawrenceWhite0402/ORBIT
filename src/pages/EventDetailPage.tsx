import { ArrowLeft, CalendarBlank } from '@phosphor-icons/react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { Switch } from '../components/Switch'
import { useAuthGate } from '../components/useAuthGate'
import { eventStatusLabel, eventTypeLabel, formatEventWhen } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import { useOrbit } from '../store/OrbitContext'

export function EventDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { getEvent, getCommunity, reminderIds, toggleReminder } = useOrbit()
  const gate = useAuthGate()
  const event = getEvent(id)
  usePageTitle(event?.title ?? '活动')

  if (!event) {
    return (
      <EmptyState
        icon={<CalendarBlank size={26} />}
        title="没有这条活动"
        description="它不在当前的虚构日程里。"
        action={
          <Link to="/calendar" className="text-[15px] text-[#1c1c1e] underline">
            回汇总日历
          </Link>
        }
      />
    )
  }

  const community = getCommunity(event.communityId)
  const reminded = reminderIds.includes(event.id)
  const rows = [
    ['日期', formatEventWhen(event.startAt)],
    ['地点', event.location],
    ['来源', event.source],
    ['状态', eventStatusLabel(event.status)],
    ['类型', eventTypeLabel(event.type)],
  ]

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
      <p className="mt-3 text-[13px] text-[var(--color-stage-muted)]">
        {community?.name} · {eventTypeLabel(event.type)}
      </p>
      <h1 className="mt-1 text-[28px] font-bold tracking-tight text-[var(--color-stage-text)]">
        {event.title}
      </h1>
      {event.status !== 'confirmed' && (
        <span className="mt-3 inline-flex rounded-md bg-[#111] px-2 py-1 text-[12px] text-white">
          {eventStatusLabel(event.status)}
        </span>
      )}
      <dl className="mt-5 overflow-hidden rounded-2xl border border-[var(--color-stage-line)] bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="flex gap-3 border-b border-[var(--color-stage-line)] px-4 py-3 last:border-b-0">
            <dt className="w-14 shrink-0 text-[13px] text-[var(--color-stage-muted)]">{label}</dt>
            <dd className="text-[17px] text-[#1c1c1e]">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[17px] leading-7 text-[#1c1c1e]">{event.note}</p>
      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--color-stage-line)] bg-white px-4 py-3">
        <div>
          <div className="text-[15px] font-medium text-[#1c1c1e]">应用内提醒</div>
          <p className="mt-1 text-[13px] leading-5 text-[var(--color-stage-muted)]">
            只保存在星环里，不会写入系统日历，也不会申请日历权限。
          </p>
        </div>
        <Switch
          on={reminded}
          label={reminded ? '关闭提醒' : '打开提醒'}
          onToggle={() => gate(() => toggleReminder(event.id))}
        />
      </div>
      {community && (
        <Link
          to={`/community/${community.id}?tab=calendar`}
          className="mt-4 inline-flex min-h-11 items-center text-[15px] text-[#1c1c1e] underline"
        >
          打开{community.name}的活动日历
        </Link>
      )}
    </div>
  )
}
