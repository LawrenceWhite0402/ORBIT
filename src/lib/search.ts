import type { Community, Post } from '../types'

export function matchCommunities(list: Community[], raw: string): Community[] {
  const query = raw.trim().toLowerCase()
  if (!query) return list
  return list.filter((community) => {
    const bag = [community.name, community.tagline, ...community.aliases]
      .join(' ')
      .toLowerCase()
    return bag.includes(query)
  })
}

export function matchPosts(list: Post[], raw: string): Post[] {
  const query = raw.trim().toLowerCase()
  if (!query) return []
  return list.filter((post) =>
    `${post.title ?? ''} ${post.body}`.toLowerCase().includes(query),
  )
}
