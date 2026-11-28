import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { RightRail } from './RightRail'
import { SideNav } from './SideNav'
import { Toast } from './Toast'

function useMainColumnClass() {
  const location = useLocation()
  const [params] = useSearchParams()
  const onCommunity = location.pathname.startsWith('/community/')
  const album = onCommunity && params.get('tab') === 'album'
  // 中文阅读主列偏窄；相册主列更宽
  return album
    ? 'w-full max-w-[56rem]'
    : 'w-full max-w-[42rem]'
}

export function AppShell() {
  const mainWidth = useMainColumnClass()

  return (
    <div className="relative flex min-h-[100dvh] bg-transparent">
      <SideNav />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[var(--color-line)] px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5">
            <img src="/orbit.svg" alt="" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="text-[15px] font-semibold tracking-wide">星环</div>
              <div className="text-[11px] tracking-[0.14em] text-[var(--color-mist)]">
                ORBIT
              </div>
            </div>
          </div>
          <div className="rounded-full border border-[var(--color-line)] bg-[var(--color-ink-2)] px-2.5 py-1 text-[11px] text-[var(--color-mist)]">
            草稿 · 第一刀
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <main className="scroll-y relative min-w-0 flex-1">
            <div className={`mx-auto min-h-full px-0 pb-2 pt-1 sm:px-2 lg:px-6 lg:py-6 ${mainWidth}`}>
              <div className="min-h-full lg:rounded-2xl lg:border lg:border-[var(--color-line)] lg:bg-[rgba(11,15,25,0.55)] lg:shadow-[0_20px_60px_rgba(0,0,0,0.18)]">
                <Outlet />
              </div>
            </div>
          </main>
          <RightRail />
        </div>

        <BottomNav />
      </div>

      <Toast />
    </div>
  )
}
