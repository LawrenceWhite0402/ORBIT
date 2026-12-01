import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useOrbit } from '../store/OrbitContext'

export function useAuthGate() {
  const { me } = useOrbit()
  const navigate = useNavigate()
  const location = useLocation()

  return useCallback(
    (fn: () => void) => {
      if (!me) {
        const next = `${location.pathname}${location.search}`
        navigate(`/login?next=${encodeURIComponent(next)}`)
        return
      }
      fn()
    },
    [me, navigate, location.pathname, location.search],
  )
}
