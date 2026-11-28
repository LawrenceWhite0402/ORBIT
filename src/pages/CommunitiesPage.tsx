import { MagnifyingGlass, UsersThree } from '@phosphor-icons/react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { coverGradient, formatCount } from '../lib/format'
import { useOrbit } from '../store/OrbitContext'

export function CommunitiesPage() {
  const { searchCommunities, isJoined, joinedIds } = useOrbit()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') ?? '')
  const results = useMemo(() => searchCommunities(query), [query, searchCommunities])

  useEffect(() => {
    setQuery(params.get('q') ?? '')
  }, [params])

  const onQueryChange = (value: string) => {
    setQuery(value)
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  return (
    <div>
      <div className="px-4 pb-3 pt-1 lg:px-6 lg:pt-5">
        <h1 className="text-[22px] font-semibold tracking-tight lg:text-[26px]">社区</h1>
        <p className="mt-1 text-[13px] leading-6 text-[var(--color-mist)] lg:text-[14px]">
          按明星或组合名称搜索并进入
        </p>
        <label className="mt-4 flex items-center gap-2 rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] px-3 py-2.5 focus-within:border-[var(--color-orbit)] lg:hidden">
          <MagnifyingGlass size={18} className="text-[var(--color-mist)]" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="搜索林澈、北辰七号…"
            className="w-full bg-transparent text-[14px] text-[var(--color-snow)] outline-none placeholder:text-[var(--color-mist)]"
            autoComplete="off"
          />
        </label>
        {query.trim() && (
          <p className="mt-3 hidden text-[13px] text-[var(--color-mist)] lg:block">
            搜索「{query.trim()}」· {results.length} 个社区
          </p>
        )}
      </div>

      {joinedIds.length > 0 && !query.trim() && (
        <div className="px-4 pb-3">
          <div className="mb-2 text-[12px] font-medium text-[var(--color-mist)]">
            已加入
          </div>
          <div className="flex flex-wrap gap-2">
            {joinedIds.map((id) => {
              const c = results.find((x) => x.id === id) ?? searchCommunities('').find((x) => x.id === id)
              if (!c) return null
              return (
                <Link
                  key={id}
                  to={`/community/${id}`}
                  className="rounded-full border border-[var(--color-line)] bg-[var(--color-ink-3)] px-3 py-1.5 text-[12px] text-[var(--color-snow)]"
                >
                  {c.name}
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {results.length === 0 ? (
        <EmptyState
          icon={<UsersThree size={26} weight="duotone" />}
          title="没有找到社区"
          description="换个关键词试试，例如「林澈」或「北辰」。"
        />
      ) : (
        <ul className="px-4 pb-6">
          {results.map((c) => {
            const joined = isJoined(c.id)
            return (
              <li key={c.id} className="mb-3 animate-rise">
                <Link
                  to={`/community/${c.id}`}
                  className="flex gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-2)] p-3 transition hover:border-[rgba(126,184,255,0.35)] active:scale-[0.995]"
                >
                  <div
                    className="h-16 w-16 shrink-0 rounded-xl"
                    style={{ background: coverGradient(c.coverHue) }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-[15px] font-semibold">{c.name}</h2>
                      <span className="rounded-md bg-[var(--color-ink-3)] px-1.5 py-0.5 text-[10px] text-[var(--color-mist)]">
                        {c.kind === 'group' ? '组合' : '个人'}
                      </span>
                      {joined && (
                        <span className="rounded-md bg-[rgba(126,184,255,0.15)] px-1.5 py-0.5 text-[10px] text-[var(--color-orbit)]">
                          已加入
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--color-mist)]">
                      {c.tagline}
                    </p>
                    <p className="mt-1.5 text-[11px] text-[var(--color-mist)]">
                      {formatCount(c.memberCount)} 位成员
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
