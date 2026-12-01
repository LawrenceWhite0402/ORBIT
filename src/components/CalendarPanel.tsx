import { CalendarBlank } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  eventDayKey,
  eventStatusLabel,
  eventTypeLabel,
  formatDayLabel,
  formatEventWhen,
} from '../lib/format'
import { useOrbit } from '../store/OrbitContext'
import type { EventType } from '../types'
import { EmptyState } from './EmptyState'

function calendarDayKey(year: string, month: string, date: string): string {
  if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(date)) return ''
  const y = Number(year)
  const m = Number(month)
  const d = Number(date)
  if (m < 1 || m > 12 || d < 1 || d > 31) return ''
  const parsed = new Date(y, m - 1, d)
  if (parsed.getFullYear() !== y || parsed.getMonth() !== m - 1 || parsed.getDate() !== d) return ''
  return `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

const kinds: { id: 'all' | EventType; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'birthday', label: '生日' },
  { id: 'concert', label: '演唱会' },
  { id: 'fanmeet', label: '见面会' },
  { id: 'other', label: '其他' },
]

export function CalendarPanel({
  communityId,
  titled = false,
}: {
  communityId?: string
  titled?: boolean
}) {
  const { events, communities, joinedIds, me, reminderIds, getCommunity } = useOrbit()
  const [year, setYear] = useState('')
  const [month, setMonth] = useState('')
  const [date, setDate] = useState('')
  const day = calendarDayKey(year, month, date)
  const dateComplete = year !== '' && month !== '' && date !== ''
  const [star, setStar] = useState('')
  const [kind, setKind] = useState<(typeof kinds)[number]['id']>('all')

  const joinedCommunities = communities.filter((community) => joinedIds.includes(community.id))

  const filtered = useMemo(() => {
    let list = events
    if (communityId) list = list.filter((event) => event.communityId === communityId)
    else list = list.filter((event) => joinedIds.includes(event.communityId))
    if (!communityId && star) list = list.filter((event) => event.communityId === star)
    if (kind !== 'all') list = list.filter((event) => event.type === kind)
    if (dateComplete) {
      list = list.filter((event) => day !== '' && eventDayKey(event.startAt) === day)
    }
    return [...list].sort((a, b) => a.startAt.localeCompare(b.startAt))
  }, [events, communityId, joinedIds, star, kind, day, dateComplete])

  const groups = useMemo(() => {
    const map = new Map<string, typeof filtered>()
    for (const event of filtered) {
      const key = eventDayKey(event.startAt)
      map.set(key, [...(map.get(key) ?? []), event])
    }
    return [...map.entries()]
  }, [filtered])

  if (!communityId && !me) {
    return (
      <EmptyState
        icon={<CalendarBlank size={26} weight="duotone" />}
        title="登录后查看汇总日历"
        description="汇总日历只收录你已加入的虚构明星。社区里的活动日历不用登录也能看。"
        action={
          <Link to="/login?next=%2Fcalendar" className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold">
            去登录
          </Link>
        }
      />
    )
  }

  if (!communityId && joinedIds.length === 0) {
    return (
      <EmptyState
        icon={<CalendarBlank size={26} weight="duotone" />}
        title="还没有可汇总的明星"
        description="加入社区后，这里会列出他们的生日、演出和见面会。"
        action={
          <Link to="/communities" className="btn-stage inline-block px-5 py-2.5 text-[15px] font-semibold">
            去加入社区
          </Link>
        }
      />
    )
  }

  const reminded = events.filter(
    (event) =>
      reminderIds.includes(event.id) &&
      (communityId ? event.communityId === communityId : joinedIds.includes(event.communityId)),
  )

  return (
    <div className="px-4 pb-8 pt-4 lg:px-6">
      {titled && (
        <>
          <h1 className="text-[28px] font-bold tracking-tight text-[var(--color-stage-text)] lg:text-[34px]">
            关键事件
          </h1>
          <p className="mt-1 text-[15px] leading-6 text-[var(--color-stage-muted)]">
            已加入明星的生日、演唱会和见面会。不含购票。
          </p>
        </>
      )}

      <div className={`${titled ? 'mt-4' : ''} space-y-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-[var(--color-stage-muted)]">日期</span>
          <span
            data-testid="calendar-date"
            className="inline-flex flex-wrap items-center gap-1 text-[15px] text-[#1c1c1e]"
          >
            <input
              aria-label="年"
              inputMode="numeric"
              placeholder="年"
              maxLength={4}
              value={year}
              onChange={(event) => setYear(event.target.value.replace(/\D/g, '').slice(0, 4))}
              className="min-h-11 w-[4.5rem] rounded-xl border border-[#ccc] bg-white px-2 text-center text-[15px] text-[#1c1c1e] outline-none placeholder:text-[#8e8e93]"
            />
            <span>年</span>
            <input
              aria-label="月"
              inputMode="numeric"
              placeholder="月"
              maxLength={2}
              value={month}
              onChange={(event) => setMonth(event.target.value.replace(/\D/g, '').slice(0, 2))}
              className="min-h-11 w-12 rounded-xl border border-[#ccc] bg-white px-2 text-center text-[15px] text-[#1c1c1e] outline-none placeholder:text-[#8e8e93]"
            />
            <span>月</span>
            <input
              aria-label="日"
              inputMode="numeric"
              placeholder="日"
              maxLength={2}
              value={date}
              onChange={(event) => setDate(event.target.value.replace(/\D/g, '').slice(0, 2))}
              className="min-h-11 w-12 rounded-xl border border-[#ccc] bg-white px-2 text-center text-[15px] text-[#1c1c1e] outline-none placeholder:text-[#8e8e93]"
            />
            <span>日</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setYear('')
              setMonth('')
              setDate('')
            }}
            className="min-h-11 rounded-xl px-3 text-[13px] text-[#1c1c1e] underline"
          >
            不限日期
          </button>
        </div>

        {!communityId && (
          <label className="block text-[13px] text-[var(--color-stage-muted)]">
            明星
            <select
              value={star}
              onChange={(event) => setStar(event.target.value)}
              className="mt-1 block min-h-11 w-full rounded-xl border border-[#ccc] bg-white px-3 text-[15px] text-[#1c1c1e]"
            >
              <option value="">全部已加入</option>
              {joinedCommunities.map((community) => (
                <option key={community.id} value={community.id}>
                  {community.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex flex-wrap gap-2" role="group" aria-label="事件类型">
          {kinds.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setKind(item.id)}
              className={`min-h-11 rounded-full border px-3 text-[13px] ${
                kind === item.id
                  ? 'border-[#111] bg-[#111] text-white'
                  : 'border-[#ccc] bg-white text-[#1c1c1e]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-[15px] leading-6 text-[var(--color-stage-muted)]">
          这个筛选下没有活动。换个日期、明星或类型，或点「不限日期」。
        </p>
      ) : (
        <div className="mt-5 space-y-5">
          {groups.map(([key, items]) => (
            <section key={key}>
              <h2 className="text-[13px] font-medium text-[var(--color-stage-muted)]">
                {formatDayLabel(key)}
              </h2>
              <ul className="mt-2 space-y-2">
                {items.map((event) => {
                  const community = getCommunity(event.communityId)
                  return (
                    <li key={event.id}>
                      <Link
                        to={`/event/${event.id}`}
                        className="block rounded-2xl border border-[var(--color-stage-line)] bg-white p-3 shadow-[inset_0_1px_0_#fff]"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--color-stage-muted)]">
                          <span>{eventTypeLabel(event.type)}</span>
                          {community && <span>{community.name}</span>}
                          {event.status !== 'confirmed' && (
                            <span className="rounded-md bg-[#111] px-1.5 py-0.5 text-[11px] text-white">
                              {eventStatusLabel(event.status)}
                            </span>
                          )}
                          {reminderIds.includes(event.id) && <span>已设提醒</span>}
                        </div>
                        <div className="mt-1 text-[17px] font-semibold text-[#1c1c1e]">
                          {event.title}
                        </div>
                        <p className="mt-1 text-[13px] text-[var(--color-stage-muted)]">
                          {formatEventWhen(event.startAt)} · {event.location}
                        </p>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {reminded.length > 0 && (
        <p className="mt-6 text-[13px] leading-6 text-[var(--color-stage-muted)]">
          已打开 {reminded.length} 条应用内提醒。提醒只留在星环里，不会写入系统日历。
        </p>
      )}
      <p className="mt-3 text-[12px] leading-5 text-[var(--color-stage-muted)]">
        这些都是虚构活动。日历不含购票与核销。
      </p>
    </div>
  )
}
