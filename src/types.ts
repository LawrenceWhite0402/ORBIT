export type SortMode = 'latest' | 'hot'

export type CommunityTab = 'discuss' | 'album' | 'official'

export interface User {
  id: string
  name: string
  handle: string
  avatarHue: number
  bio: string
}

export interface Community {
  id: string
  name: string
  aliases: string[]
  kind: 'solo' | 'group'
  tagline: string
  coverHue: number
  memberCount: number
  officialNote: string
}

export interface Comment {
  id: string
  postId: string
  authorId: string
  parentId: string | null
  body: string
  createdAt: string
  likeCount: number
  likedByMe: boolean
}

export interface Post {
  id: string
  communityId: string
  authorId: string
  kind: 'text' | 'photo'
  title?: string
  body: string
  imageUrl?: string
  createdAt: string
  likeCount: number
  likedByMe: boolean
  commentCount: number
  isOfficial?: boolean
  heat: number
}

export interface Notice {
  id: string
  kind: 'like' | 'comment' | 'reply' | 'announce'
  title: string
  body: string
  createdAt: string
  read: boolean
  href?: string
}
