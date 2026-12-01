import {
  calendarEvents,
  communities as seedCommunities,
  sampleThread,
  seedComments,
  seedPosts,
  users as seedUsers,
  welcomeNotices,
} from '../data/seed'
import { hotScore } from '../lib/sort'
import type {
  Account,
  Comment,
  Community,
  Conversation,
  DirectMessage,
  Notice,
  PersistedOrbit,
  Post,
  Report,
  User,
} from '../types'

export interface OrbitState {
  booted: boolean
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
  toast: string | null
}

export type Action =
  | { type: 'BOOT'; payload: PersistedOrbit | null }
  | { type: 'RESET' }
  | { type: 'SET_TOAST'; message: string | null }
  | { type: 'LOGIN'; userId: string }
  | { type: 'REGISTER'; user: User; account: Account }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_PROFILE'; name: string; bio: string; avatarUrl?: string }
  | { type: 'JOIN'; communityId: string }
  | { type: 'LEAVE'; communityId: string }
  | { type: 'TOGGLE_LIKE_POST'; postId: string }
  | { type: 'TOGGLE_LIKE_COMMENT'; commentId: string }
  | { type: 'ADD_POST'; post: Post }
  | {
      type: 'UPDATE_POST'
      postId: string
      title?: string
      body: string
      imageUrl?: string
    }
  | { type: 'ADD_COMMENT'; comment: Comment }
  | { type: 'MARK_NOTICE_READ'; noticeId: string }
  | { type: 'TOGGLE_MUTE'; communityId: string }
  | { type: 'TOGGLE_REMINDER'; eventId: string }
  | { type: 'TOGGLE_ADMIN' }
  | { type: 'BLOCK'; userId: string }
  | { type: 'UNBLOCK'; userId: string }
  | { type: 'REPORT'; report: Report }
  | { type: 'RESOLVE_REPORT'; reportId: string; resolution: 'hide' | 'dismiss' }
  | { type: 'TOGGLE_PIN'; postId: string }
  | { type: 'TOGGLE_FEATURE'; postId: string }
  | { type: 'OPEN_DM'; conversationId: string; otherId: string }
  | { type: 'SEND_DM'; message: DirectMessage }
  | { type: 'MARK_CONVERSATION_READ'; conversationId: string }

function clone<T>(value: T): T {
  return structuredClone(value)
}

export function createInitialState(): OrbitState {
  return {
    booted: false,
    accounts: [],
    sessionUserId: null,
    users: clone(seedUsers),
    communities: clone(seedCommunities),
    posts: clone(seedPosts),
    comments: clone(seedComments),
    joinedByUser: {},
    noticesByUser: {},
    conversations: [],
    messages: [],
    reports: [],
    blockedByUser: {},
    mutedByUser: {},
    remindersByUser: {},
    toast: null,
  }
}

function mergeById<T extends { id: string }>(seedList: T[], saved: T[]): T[] {
  const savedById = new Map(saved.map((item) => [item.id, item]))
  const seedIds = new Set(seedList.map((item) => item.id))
  const extras = saved.filter((item) => !seedIds.has(item.id))
  const mergedSeed = seedList.map((item) => savedById.get(item.id) ?? clone(item))
  return [...extras, ...mergedSeed]
}

function reheat(posts: Post[]): Post[] {
  return posts.map((post) => ({ ...post, heat: hotScore(post) }))
}

function sessionId(state: OrbitState): string | null {
  return state.sessionUserId
}

function isAdmin(state: OrbitState): boolean {
  const id = sessionId(state)
  if (!id) return false
  return Boolean(state.users.find((user) => user.id === id)?.isDemoAdmin)
}

function listFor(map: Record<string, string[]>, userId: string): string[] {
  return map[userId] ?? []
}

function pushNotice(
  state: OrbitState,
  userId: string,
  notice: Notice,
): Record<string, Notice[]> {
  if (!userId) return state.noticesByUser
  if (notice.communityId && listFor(state.mutedByUser, userId).includes(notice.communityId)) {
    return state.noticesByUser
  }
  const prev = state.noticesByUser[userId] ?? []
  return { ...state.noticesByUser, [userId]: [notice, ...prev] }
}

function ensureWelcome(state: OrbitState, userId: string): OrbitState {
  let next = state
  if (!Object.prototype.hasOwnProperty.call(next.noticesByUser, userId)) {
    next = {
      ...next,
      noticesByUser: { ...next.noticesByUser, [userId]: welcomeNotices() },
    }
  }
  const hasChat = next.conversations.some(
    (conversation) =>
      conversation.participantIds.includes(userId) &&
      conversation.participantIds.includes('u-1'),
  )
  if (!hasChat) {
    const sample = sampleThread(userId)
    next = {
      ...next,
      conversations: [sample.conversation, ...next.conversations],
      messages: [...next.messages, ...sample.messages],
    }
  }
  if (!next.joinedByUser[userId]) {
    next = { ...next, joinedByUser: { ...next.joinedByUser, [userId]: [] } }
  }
  return next
}

function bumpMembers(list: Community[], communityId: string, delta: number): Community[] {
  return list.map((community) =>
    community.id === communityId
      ? { ...community, memberCount: Math.max(0, community.memberCount + delta) }
      : community,
  )
}

export function serialize(state: OrbitState): PersistedOrbit {
  return {
    version: 1,
    accounts: state.accounts,
    sessionUserId: state.sessionUserId,
    users: state.users,
    communities: state.communities,
    posts: state.posts,
    comments: state.comments,
    joinedByUser: state.joinedByUser,
    noticesByUser: state.noticesByUser,
    conversations: state.conversations,
    messages: state.messages,
    reports: state.reports,
    blockedByUser: state.blockedByUser,
    mutedByUser: state.mutedByUser,
    remindersByUser: state.remindersByUser,
  }
}

export function knownEventIds(): Set<string> {
  return new Set(calendarEvents.map((event) => event.id))
}

export function reducer(state: OrbitState, action: Action): OrbitState {
  switch (action.type) {
    case 'BOOT': {
      if (!action.payload || action.payload.version !== 1) {
        return { ...createInitialState(), booted: true }
      }
      const saved = action.payload
      const sessionOk =
        saved.sessionUserId &&
        saved.accounts.some((account) => account.userId === saved.sessionUserId)
      return {
        booted: true,
        accounts: saved.accounts,
        sessionUserId: sessionOk ? saved.sessionUserId : null,
        users: mergeById(seedUsers, saved.users),
        communities: mergeById(seedCommunities, saved.communities),
        posts: reheat(mergeById(seedPosts, saved.posts)),
        comments: mergeById(seedComments, saved.comments),
        joinedByUser: saved.joinedByUser ?? {},
        noticesByUser: saved.noticesByUser ?? {},
        conversations: saved.conversations ?? [],
        messages: saved.messages ?? [],
        reports: saved.reports ?? [],
        blockedByUser: saved.blockedByUser ?? {},
        mutedByUser: saved.mutedByUser ?? {},
        remindersByUser: saved.remindersByUser ?? {},
        toast: null,
      }
    }
    case 'RESET':
      return { ...createInitialState(), booted: true, toast: '已重置演示数据' }
    case 'SET_TOAST':
      return { ...state, toast: action.message }
    case 'LOGIN': {
      const exists = state.accounts.some((account) => account.userId === action.userId)
      if (!exists) return state
      return { ...ensureWelcome(state, action.userId), sessionUserId: action.userId, toast: '已登录' }
    }
    case 'REGISTER': {
      const next = ensureWelcome(
        {
          ...state,
          users: [...state.users, action.user],
          accounts: [...state.accounts, action.account],
          sessionUserId: action.user.id,
        },
        action.user.id,
      )
      return { ...next, toast: '已进入星环' }
    }
    case 'LOGOUT':
      return { ...state, sessionUserId: null, toast: '已退出' }
    case 'UPDATE_PROFILE': {
      const me = sessionId(state)
      if (!me) return state
      const name = action.name.trim()
      if (!name) return { ...state, toast: '名字不能为空' }
      if (name.length > 24) return { ...state, toast: '名字请少于 24 个字' }
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === me
            ? {
                ...user,
                name,
                bio: action.bio.trim().slice(0, 80),
                avatarUrl: action.avatarUrl || undefined,
              }
            : user,
        ),
        toast: '资料已更新',
      }
    }
    case 'JOIN': {
      const me = sessionId(state)
      if (!me) return state
      const joined = listFor(state.joinedByUser, me)
      if (joined.includes(action.communityId)) return state
      const community = state.communities.find((item) => item.id === action.communityId)
      if (!community) return state
      const notice: Notice = {
        id: `n-join-${Date.now()}`,
        kind: 'announce',
        title: `已加入 ${community.name}`,
        body: '首页会开始汇聚这个社区的更新。',
        createdAt: new Date().toISOString(),
        read: false,
        href: `/community/${community.id}`,
        communityId: community.id,
      }
      return {
        ...state,
        joinedByUser: { ...state.joinedByUser, [me]: [action.communityId, ...joined] },
        communities: bumpMembers(state.communities, action.communityId, 1),
        noticesByUser: pushNotice(
          { ...state, joinedByUser: { ...state.joinedByUser, [me]: joined } },
          me,
          notice,
        ),
        toast: `已加入「${community.name}」`,
      }
    }
    case 'LEAVE': {
      const me = sessionId(state)
      if (!me) return state
      const joined = listFor(state.joinedByUser, me)
      if (!joined.includes(action.communityId)) return state
      const community = state.communities.find((item) => item.id === action.communityId)
      return {
        ...state,
        joinedByUser: {
          ...state.joinedByUser,
          [me]: joined.filter((id) => id !== action.communityId),
        },
        communities: bumpMembers(state.communities, action.communityId, -1),
        toast: community ? `已退出「${community.name}」` : '已退出社区',
      }
    }
    case 'TOGGLE_LIKE_POST': {
      const me = sessionId(state)
      if (!me) return state
      let notice: Notice | null = null
      const posts = state.posts.map((post) => {
        if (post.id !== action.postId) return post
        const likedByMe = !post.likedByMe
        const likeCount = Math.max(0, post.likeCount + (likedByMe ? 1 : -1))
        if (likedByMe && post.authorId !== me) {
          notice = {
            id: `n-like-${post.id}-${Date.now()}`,
            kind: 'like',
            title: '有人赞了你的帖子',
            body: post.title || post.body.slice(0, 42),
            createdAt: new Date().toISOString(),
            read: false,
            href: `/post/${post.id}`,
            communityId: post.communityId,
          }
        }
        return { ...post, likedByMe, likeCount, heat: likeCount + post.commentCount * 2 }
      })
      const target = state.posts.find((post) => post.id === action.postId)
      return {
        ...state,
        posts,
        noticesByUser:
          notice && target
            ? pushNotice(state, target.authorId, notice)
            : state.noticesByUser,
      }
    }
    case 'TOGGLE_LIKE_COMMENT': {
      const me = sessionId(state)
      if (!me) return state
      return {
        ...state,
        comments: state.comments.map((comment) => {
          if (comment.id !== action.commentId) return comment
          const likedByMe = !comment.likedByMe
          return {
            ...comment,
            likedByMe,
            likeCount: Math.max(0, comment.likeCount + (likedByMe ? 1 : -1)),
          }
        }),
      }
    }
    case 'ADD_POST': {
      const me = sessionId(state)
      if (!me || action.post.authorId !== me) return state
      if (!state.communities.some((community) => community.id === action.post.communityId)) {
        return state
      }
      return {
        ...state,
        posts: [action.post, ...state.posts],
        toast: action.post.kind === 'photo' ? '照片已发布' : '帖子已发布',
      }
    }
    case 'UPDATE_POST': {
      const me = sessionId(state)
      if (!me) return state
      const current = state.posts.find((post) => post.id === action.postId)
      if (!current || current.authorId !== me) return state
      return {
        ...state,
        posts: state.posts.map((post) => {
          if (post.id !== action.postId) return post
          return {
            ...post,
            title: action.title?.trim() || undefined,
            body: action.body.trim(),
            imageUrl: action.imageUrl || undefined,
            updatedAt: new Date().toISOString(),
          }
        }),
        toast: '已保存编辑',
      }
    }
    case 'ADD_COMMENT': {
      const me = sessionId(state)
      if (!me || action.comment.authorId !== me) return state
      const post = state.posts.find((item) => item.id === action.comment.postId)
      if (!post) return state
      let notices = state.noticesByUser
      const preview = action.comment.body.slice(0, 42)
      if (post.authorId !== me) {
        notices = pushNotice({ ...state, noticesByUser: notices }, post.authorId, {
          id: `n-c-${action.comment.id}`,
          kind: action.comment.parentId ? 'reply' : 'comment',
          title: action.comment.parentId ? '有人回复了你的帖子' : '有人评论了你的帖子',
          body: preview,
          createdAt: action.comment.createdAt,
          read: false,
          href: `/post/${post.id}`,
          communityId: post.communityId,
        })
      }
      if (action.comment.parentId) {
        const parent = state.comments.find((comment) => comment.id === action.comment.parentId)
        if (parent && parent.authorId !== me && parent.authorId !== post.authorId) {
          notices = pushNotice({ ...state, noticesByUser: notices }, parent.authorId, {
            id: `n-r-${action.comment.id}`,
            kind: 'reply',
            title: '有人回复了你的评论',
            body: preview,
            createdAt: action.comment.createdAt,
            read: false,
            href: `/post/${post.id}`,
            communityId: post.communityId,
          })
        }
      }
      return {
        ...state,
        comments: [...state.comments, action.comment],
        posts: state.posts.map((item) => {
          if (item.id !== post.id) return item
          const commentCount = item.commentCount + 1
          return { ...item, commentCount, heat: item.likeCount + commentCount * 2 }
        }),
        noticesByUser: notices,
        toast: action.comment.parentId ? '已回复' : '已评论',
      }
    }
    case 'MARK_NOTICE_READ': {
      const me = sessionId(state)
      if (!me) return state
      const list = state.noticesByUser[me] ?? []
      return {
        ...state,
        noticesByUser: {
          ...state.noticesByUser,
          [me]: list.map((notice) =>
            notice.id === action.noticeId ? { ...notice, read: true } : notice,
          ),
        },
      }
    }
    case 'TOGGLE_MUTE': {
      const me = sessionId(state)
      if (!me) return state
      const current = listFor(state.mutedByUser, me)
      const next = current.includes(action.communityId)
        ? current.filter((id) => id !== action.communityId)
        : [...current, action.communityId]
      return { ...state, mutedByUser: { ...state.mutedByUser, [me]: next } }
    }
    case 'TOGGLE_REMINDER': {
      const me = sessionId(state)
      if (!me) return state
      if (!knownEventIds().has(action.eventId)) return state
      const current = listFor(state.remindersByUser, me)
      const next = current.includes(action.eventId)
        ? current.filter((id) => id !== action.eventId)
        : [...current, action.eventId]
      return {
        ...state,
        remindersByUser: { ...state.remindersByUser, [me]: next },
        toast: next.includes(action.eventId) ? '已打开应用内提醒' : '已关闭应用内提醒',
      }
    }
    case 'TOGGLE_ADMIN': {
      const me = sessionId(state)
      if (!me) return state
      const turningOn = !state.users.find((user) => user.id === me)?.isDemoAdmin
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === me ? { ...user, isDemoAdmin: turningOn } : user,
        ),
        toast: turningOn ? '已打开演示管理员' : '已关闭演示管理员',
      }
    }
    case 'BLOCK': {
      const me = sessionId(state)
      if (!me || action.userId === me) return state
      const current = listFor(state.blockedByUser, me)
      if (current.includes(action.userId)) return state
      return {
        ...state,
        blockedByUser: { ...state.blockedByUser, [me]: [...current, action.userId] },
        toast: '已屏蔽该用户',
      }
    }
    case 'UNBLOCK': {
      const me = sessionId(state)
      if (!me) return state
      return {
        ...state,
        blockedByUser: {
          ...state.blockedByUser,
          [me]: listFor(state.blockedByUser, me).filter((id) => id !== action.userId),
        },
        toast: '已取消屏蔽',
      }
    }
    case 'REPORT': {
      const me = sessionId(state)
      if (!me || action.report.reporterId !== me) return state
      return {
        ...state,
        reports: [action.report, ...state.reports],
        toast: '已提交举报',
      }
    }
    case 'RESOLVE_REPORT': {
      if (!isAdmin(state)) return state
      const report = state.reports.find((item) => item.id === action.reportId)
      if (!report || report.status !== 'open') return state
      if (action.resolution === 'dismiss') {
        return {
          ...state,
          reports: state.reports.map((item) =>
            item.id === report.id ? { ...item, status: 'dismissed' } : item,
          ),
          toast: '已驳回举报',
        }
      }
      return {
        ...state,
        reports: state.reports.map((item) =>
          item.id === report.id ? { ...item, status: 'hidden' } : item,
        ),
        posts:
          report.targetType === 'post'
            ? state.posts.map((post) =>
                post.id === report.targetId ? { ...post, hidden: true } : post,
              )
            : state.posts,
        users:
          report.targetType === 'user'
            ? state.users.map((user) =>
                user.id === report.targetId ? { ...user, hidden: true } : user,
              )
            : state.users,
        toast: '已隐藏被举报的内容',
      }
    }
    case 'TOGGLE_PIN': {
      if (!isAdmin(state)) return state
      let pinned = false
      const posts = state.posts.map((post) => {
        if (post.id !== action.postId) return post
        pinned = !post.pinned
        return { ...post, pinned }
      })
      return { ...state, posts, toast: pinned ? '已置顶' : '已取消置顶' }
    }
    case 'TOGGLE_FEATURE': {
      if (!isAdmin(state)) return state
      let featured = false
      const posts = state.posts.map((post) => {
        if (post.id !== action.postId) return post
        featured = !post.featured
        return { ...post, featured }
      })
      return { ...state, posts, toast: featured ? '已加精' : '已取消加精' }
    }
    case 'OPEN_DM': {
      const me = sessionId(state)
      if (!me || action.otherId === me) return state
      const exists = state.conversations.some((conversation) => conversation.id === action.conversationId)
      if (exists) return state
      const conversation: Conversation = {
        id: action.conversationId,
        participantIds: [me, action.otherId],
        updatedAt: new Date().toISOString(),
        lastReadAt: {},
      }
      return { ...state, conversations: [conversation, ...state.conversations] }
    }
    case 'SEND_DM': {
      const me = sessionId(state)
      if (!me || action.message.authorId !== me) return state
      const conversation = state.conversations.find(
        (item) => item.id === action.message.conversationId,
      )
      if (!conversation || !conversation.participantIds.includes(me)) return state
      return {
        ...state,
        messages: [...state.messages, action.message],
        conversations: state.conversations.map((item) =>
          item.id === conversation.id
            ? { ...item, updatedAt: action.message.createdAt }
            : item,
        ),
      }
    }
    case 'MARK_CONVERSATION_READ': {
      const me = sessionId(state)
      if (!me) return state
      const stamp = new Date().toISOString()
      return {
        ...state,
        conversations: state.conversations.map((conversation) =>
          conversation.id === action.conversationId
            ? { ...conversation, lastReadAt: { ...conversation.lastReadAt, [me]: stamp } }
            : conversation,
        ),
      }
    }
    default:
      return state
  }
}
