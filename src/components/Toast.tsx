import { useEffect } from 'react'
import { useOrbit } from '../store/OrbitContext'

export function Toast() {
  const { toast, clearToast } = useOrbit()

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => clearToast(), 2400)
    return () => window.clearTimeout(t)
  }, [toast, clearToast])

  if (!toast) return null

  return (
    <div
      role="status"
      className="animate-toast pointer-events-none fixed bottom-24 left-1/2 z-50 max-w-[min(90vw,420px)] rounded-full border border-[rgba(255,255,255,0.35)] bg-[linear-gradient(180deg,#2a2a2a,#0c0c0c)] px-4 py-2.5 text-center text-[13px] text-[#f2f2f2] shadow-[0_12px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.2)] lg:bottom-10"
    >
      {toast}
    </div>
  )
}
