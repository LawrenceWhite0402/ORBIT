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
  const album = onCommunity && params.get('tab') === 'album'
  return album ? 'w-full max-w-[56rem]' : 'w-full max-w-[42rem]'
}

export function AppShell() {
  const mainWidth = useMainColumnClass()

  return (
    <div className="relative flex h-[100dvh] overflow-hidden bg-black text-[var(--color-chrome)]">
      <SideNav />

      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-black">
        <header className="metal-edge flex shrink-0 items-center justify-between border-b border-[var(--color-shell-line)] bg-[linear-gradient(180deg,#111,#000)] px-4 py-3 lg:hidden">
          <BrandMark size={36} withWordmark />
          <div className="metal-edge rounded-full px-2.5 py-1 text-[11px] text-[var(--color-chrome-dim)]">
            草稿 · 第一刀
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <main className="scroll-y relative min-w-0 flex-1 bg-black">
            <div className={`px-3 pb-4 pt-3 sm:px-4 lg:px-8 lg:pb-10 lg:pt-7 ${mainWidth}`}>
              <div className="stage-surface min-h-full overflow-hidden rounded-2xl">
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
