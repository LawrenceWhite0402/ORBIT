import type { Post, SortMode } from '../types'

export function sortPosts(posts: Post[], mode: SortMode): Post[] {
  const list = [...posts]
  if (mode === 'latest') {
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }
  return list.sort((a, b) => {
    if (b.heat !== a.heat) return b.heat - a.heat
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}

export function computeHeat(post: Pick<Post, 'likeCount' | 'commentCount' | 'createdAt'>): number {
  const ageHours = Math.max(
    1,
    (Date.now() - new Date(post.createdAt).getTime()) / 3600000,
  )
  return Math.round(
    (post.likeCount * 3 + post.commentCount * 5 + 20) / Math.pow(ageHours + 2, 0.55),
  )
}
