export type NavSection = 'home' | 'communities' | 'compose' | 'messages' | 'me'

/** 五栏里哪一项对应当前路径。帖子、日历、登录等页面不点亮任何一项。 */
export function navSection(pathname: string): NavSection | null {
  if (pathname === '/') return 'home'
  if (pathname === '/communities' || pathname.startsWith('/community/')) return 'communities'
  if (pathname === '/compose') return 'compose'
  if (pathname === '/messages' || pathname.startsWith('/messages/')) return 'messages'
  if (pathname === '/me') return 'me'
  return null
}
