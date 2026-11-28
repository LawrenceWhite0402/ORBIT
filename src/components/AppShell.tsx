import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { Toast } from './Toast'

export function AppShell() {
  return (
    <div className="flex min-h-[100dvh] items-stretch justify-center px-0 py-0 md:px-6 md:py-8">
      <div className="relative flex w-full max-w-[430px] flex-col overflow-hidden bg-[var(--color-ink)] shadow-[0_0_0_1px_rgba(42,52,72,0.9),0_30px_80px_rgba(0,0,0,0.45)] md:min-h-[760px] md:max-h-[900px] md:rounded-[28px]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-40 opacity-70"
        >
          <div className="animate-ring absolute left-1/2 top-6 h-28 w-28 -translate-x-1/2 rounded-full border border-[rgba(126,184,255,0.25)]" />
          <div className="absolute left-1/2 top-[52px] h-10 w-10 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,184,109,0.55),transparent_70%)]" />
        </div>

        <header className="relative z-10 flex items-center justify-between px-4 pb-2 pt-[max(0.85rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-2.5">
            <img src="/orbit.svg" alt="" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="text-[15px] font-semibold tracking-wide text-[var(--color-snow)]">
                星环
              </div>
              <div className="text-[11px] tracking-[0.14em] text-[var(--color-mist)]">
                ORBIT
              </div>
            </div>
          </div>
          <div className="rounded-full border border-[var(--color-line)] bg-[var(--color-ink-2)] px-2.5 py-1 text-[11px] text-[var(--color-mist)]">
            草稿 · 第一刀
          </div>
        </header>

        <main className="relative z-10 flex min-h-0 flex-1 flex-col">
          <div className="scroll-y min-h-0 flex-1">
            <Outlet />
          </div>
        </main>

        <BottomNav />
        <Toast />
      </div>
    </div>
  )
}
