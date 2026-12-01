import type { Post, User } from '../types'

export function isBlockedPair(
  blockedByUser: Record<string, string[]>,
  a: string,
  b: string,
): boolean {
  if (!a || !b || a === b) return false
  return Boolean(blockedByUser[a]?.includes(b) || blockedByUser[b]?.includes(a))
}

export function postVisible(
  post: Post,
  users: User[],
  blockedByUser: Record<string, string[]>,
  viewerId: string | null,
): boolean {
  if (post.hidden) return false
  const author = users.find((user) => user.id === post.authorId)
  if (author?.hidden) return false
  if (viewerId && isBlockedPair(blockedByUser, viewerId, post.authorId)) return false
  return true
}
