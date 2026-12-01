import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { BrandMark } from './BrandMark'
import { RightRail } from './RightRail'
import { SideNav } from './SideNav'
import { Toast } from './Toast'

function useMainColumnClass() {
  const location = useLocation()
  const [params] = useSearchParams()
  const onCommunity = location.pathname.startsWith('/community/')
  const tab = params.get('tab')
  const wide =
    (onCommunity && (tab === 'album' || tab === 'calendar')) ||
    location.pathname === '/calendar'
  return wide ? 'w-full max-w-[56rem]' : 'w-full max-w-[42rem]'
}

export function AppShell() {
  const mainWidth = useMainColumnClass()

  return (
    <div className="relative h-[100dvh] overflow-hidden bg-[var(--color-shell)] text-[var(--color-chrome)]">
      {/* 宽屏浮层导航：内容可从侧栏下方透出（Materials） */}
      <SideNav />
      <RightRail />

      <div className="relative flex h-full min-w-0 flex-col lg:pl-[252px] lg:pr-[260px] xl:pr-[300px]">
        {/* 窄屏顶栏毛玻璃，浮在内容之上 */}
        <header className="glass-nav-strong absolute inset-x-0 top-0 z-30 flex items-center justify-between border-b px-4 py-2 lg:hidden">
          <BrandMark size={36} withWordmark />
          <div className="metal-edge rounded-full px-3 py-1.5 text-[11px] text-[var(--color-chrome-dim)]">
            草稿 · 第一刀
          </div>
        </header>

        <main className="scroll-y relative min-h-0 flex-1 bg-transparent pt-[calc(3.5rem+env(safe-area-inset-top))] pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pt-0 lg:pb-0">
          <div
            className={`mx-auto px-3 pb-6 pt-3 sm:px-4 lg:px-8 lg:pb-12 lg:pt-8 ${mainWidth}`}
          >
            <div className="stage-surface min-h-[calc(100dvh-8rem)] overflow-hidden rounded-[1.25rem] lg:min-h-[calc(100dvh-4rem)]">
              <Outlet />
            </div>
          </div>
        </main>

        <BottomNav />
      </div>

      <Toast />
    </div>
  )
}
