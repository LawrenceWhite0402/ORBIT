import type { Post, SortMode } from '../types'

export function hotScore(post: Pick<Post, 'likeCount' | 'commentCount'>): number {
  return post.likeCount + post.commentCount * 2
}

export function withHeat<T extends Pick<Post, 'likeCount' | 'commentCount'>>(post: T): T & { heat: number } {
  return { ...post, heat: hotScore(post) }
}

export function sortPosts(posts: Post[], mode: SortMode): Post[] {
  const list = [...posts]
  list.sort((a, b) => {
    const pin = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))
    if (pin !== 0) return pin
    if (mode === 'hot') {
      const heat = hotScore(b) - hotScore(a)
      if (heat !== 0) return heat
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
  return list
}
