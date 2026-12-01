import { useEffect, useState } from 'react'
import { useOrbit } from '../store/OrbitContext'
import { useAuthGate } from './useAuthGate'

export function JoinButton({
  communityId,
  className = '',
}: {
  communityId: string
  className?: string
}) {
  const { isJoined, join, leave } = useOrbit()
  const gate = useAuthGate()
  const joined = isJoined(communityId)
  const [armedId, setArmedId] = useState<string | null>(null)
  const armed = joined && armedId === communityId

  useEffect(() => {
    if (!armed) return
    const timer = window.setTimeout(() => setArmedId(null), 5000)
    return () => window.clearTimeout(timer)
  }, [armed])

  return (
    <button
      type="button"
      data-testid="join-community"
      onClick={() =>
        gate(() => {
          if (!joined) {
            join(communityId)
            return
          }
          if (!armed) {
            setArmedId(communityId)
            return
          }
          leave(communityId)
        })
      }
      className={`whitespace-nowrap px-4 text-[15px] font-semibold ${
        joined ? 'btn-chrome-ghost' : 'btn-chrome'
      } ${className}`}
    >
      {!joined ? '加入' : armed ? '退出社区' : '已加入'}
    </button>
  )
}
