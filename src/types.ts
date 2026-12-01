export type SortMode = 'latest' | 'hot'

export type CommunityTab = 'discuss' | 'album' | 'official' | 'calendar'

export type AuthMethod = 'phone' | 'email'

export type EventType = 'birthday' | 'concert' | 'fanmeet' | 'other'

export type EventStatus = 'confirmed' | 'tentative' | 'changed'

export type ReportStatus = 'open' | 'hidden' | 'dismissed'

export interface Account {
  id: string
  userId: string
  method: AuthMethod
  identifier: string
  createdAt: string
}

export interface User {
  id: string
  name: string
  handle: string
  avatarHue: number
  avatarUrl?: string
  bio: string
  role?: 'member' | 'official'
  isDemoAdmin?: boolean
  hidden?: boolean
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
  updatedAt?: string
  likeCount: number
  likedByMe: boolean
  commentCount: number
  isOfficial?: boolean
  pinned?: boolean
  featured?: boolean
  hidden?: boolean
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
  communityId?: string
}

export interface Conversation {
  id: string
  participantIds: string[]
  updatedAt: string
  lastReadAt: Record<string, string>
}

export interface DirectMessage {
  id: string
  conversationId: string
  authorId: string
  body: string
  imageUrl?: string
  createdAt: string
}

export interface CalendarEvent {
  id: string
  communityId: string
  title: string
  type: EventType
  startAt: string
  location: string
  source: string
  status: EventStatus
  note: string
}

export interface Report {
  id: string
  targetType: 'post' | 'user'
  targetId: string
  reporterId: string
  reason: string
  createdAt: string
  status: ReportStatus
}

export interface PersistedOrbit {
  version: 1
  accounts: Account[]
  sessionUserId: string | null
  users: User[]
  communities: Community[]
  posts: Post[]
  comments: Comment[]
  joinedByUser: Record<string, string[]>
  noticesByUser: Record<string, Notice[]>
  conversations: Conversation[]
  messages: DirectMessage[]
  reports: Report[]
  blockedByUser: Record<string, string[]>
  mutedByUser: Record<string, string[]>
  remindersByUser: Record<string, string[]>
}
