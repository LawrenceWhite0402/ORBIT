import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { calendarEvents } from '../data/seed'
import { createUser, normalizeIdentifier, validateAuth } from '../lib/auth'
import { bumpDbEpoch, dbEpoch, idbGet, idbSetIfEpoch, STATE_KEY } from '../lib/db'
import { nid } from '../lib/id'
import { publicUrl } from '../lib/publicUrl'
import { isBlockedPair } from '../lib/visibility'
import type {
  Account,
  AuthMethod,
  CalendarEvent,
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
import { createInitialState, reducer, serialize, type OrbitState } from './reducer'

interface OrbitContextValue extends OrbitState {
  me: User | null
  account: Account | null
  events: CalendarEvent[]
  notices: Notice[]
  joinedIds: string[]
  blockedIds: string[]
  mutedIds: string[]
  reminderIds: string[]
  myConversations: Conversation[]
  isJoined: (communityId: string) => boolean
  getUser: (id: string) => User | undefined
  getCommunity: (id: string) => Community | undefined
  getPost: (id: string) => Post | undefined
  getEvent: (id: string) => CalendarEvent | undefined
  login: (
    identifier: string,
    method: AuthMethod,
    code: string,
  ) => { ok: true } | { ok: false; error: string }
  logout: () => void
  updateProfile: (patch: { name: string; bio: string; avatarUrl?: string }) => void
  join: (communityId: string) => void
  leave: (communityId: string) => void
  toggleLikePost: (postId: string) => void
  toggleLikeComment: (commentId: string) => void
  addPost: (input: {
    communityId: string
    kind: 'text' | 'photo'
    title?: string
    body: string
    imageUrl?: string
  }) => string | null
  updatePost: (input: {
    postId: string
    title?: string
    body: string
    imageUrl?: string
  }) => void
  addComment: (input: { postId: string; body: string; parentId?: string | null }) => void
  markNoticeRead: (noticeId: string) => void
  toggleMute: (communityId: string) => void
  toggleReminder: (eventId: string) => void
  toggleAdmin: () => void
  blockUser: (userId: string) => void
  unblockUser: (userId: string) => void
  report: (input: { targetType: 'post' | 'user'; targetId: string; reason: string }) => void
  resolveReport: (reportId: string, resolution: 'hide' | 'dismiss') => void
  togglePin: (postId: string) => void
  toggleFeature: (postId: string) => void
  openDirectMessage: (otherUserId: string) => string | null
  sendDirectMessage: (conversationId: string, body: string, imageUrl?: string) => void
  markConversationRead: (conversationId: string) => void
  resetDemo: () => void
  clearToast: () => void
}

const OrbitContext = createContext<OrbitContextValue | null>(null)

function mine<T>(map: Record<string, T>, userId: string | null): T | undefined {
  if (!userId) return undefined
  return map[userId]
}

export function OrbitProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState)

  useEffect(() => {
    let cancel = false
    idbGet<PersistedOrbit>(STATE_KEY)
      .then((saved) => {
        if (cancel) return
        dispatch({ type: 'BOOT', payload: saved ?? null })
      })
      .catch(() => {
        if (!cancel) dispatch({ type: 'BOOT', payload: null })
      })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    if (!state.booted) return
    const ep = dbEpoch()
    const snapshot = serialize(state)
    const write = () => {
      void idbSetIfEpoch(STATE_KEY, snapshot, ep).catch(() => {})
    }
    const timer = window.setTimeout(write, 80)
    window.addEventListener('pagehide', write)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', write)
    }
  }, [state])

  const value = useMemo<OrbitContextValue>(() => {
    const me = state.users.find((user) => user.id === state.sessionUserId) ?? null
    const account =
      state.accounts.find((item) => item.userId === state.sessionUserId) ?? null
    const joinedIds = mine(state.joinedByUser, state.sessionUserId) ?? []
    const blockedIds = mine(state.blockedByUser, state.sessionUserId) ?? []
    const mutedIds = mine(state.mutedByUser, state.sessionUserId) ?? []
    const reminderIds = mine(state.remindersByUser, state.sessionUserId) ?? []
    const notices = (mine(state.noticesByUser, state.sessionUserId) ?? []).filter(
      (notice) => !notice.communityId || !mutedIds.includes(notice.communityId),
    )
    const myConversations = state.sessionUserId
      ? state.conversations
          .filter((conversation) =>
            conversation.participantIds.includes(state.sessionUserId as string),
          )
          .sort(
            (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          )
      : []

    return {
      ...state,
      me,
      account,
      events: calendarEvents,
      notices,
      joinedIds,
      blockedIds,
      mutedIds,
      reminderIds,
      myConversations,
      isJoined: (communityId) => joinedIds.includes(communityId),
      getUser: (id) => state.users.find((user) => user.id === id),
      getCommunity: (id) => state.communities.find((community) => community.id === id),
      getPost: (id) => state.posts.find((post) => post.id === id),
      getEvent: (id) => calendarEvents.find((event) => event.id === id),
      login: (identifier, method, code) => {
        const error = validateAuth(identifier, method, code)
        if (error) return { ok: false, error }
        const normalized = normalizeIdentifier(identifier, method)
        const existing = state.accounts.find(
          (item) => item.method === method && item.identifier === normalized,
        )
        if (existing) {
          dispatch({ type: 'LOGIN', userId: existing.userId })
          return { ok: true }
        }
        const user = createUser(normalized, method)
        const created: Account = {
          id: nid('acct'),
          userId: user.id,
          method,
          identifier: normalized,
          createdAt: new Date().toISOString(),
        }
        dispatch({ type: 'REGISTER', user, account: created })
        return { ok: true }
      },
      logout: () => dispatch({ type: 'LOGOUT' }),
      updateProfile: (patch) => dispatch({ type: 'UPDATE_PROFILE', ...patch }),
      join: (communityId) => dispatch({ type: 'JOIN', communityId }),
      leave: (communityId) => dispatch({ type: 'LEAVE', communityId }),
      toggleLikePost: (postId) => dispatch({ type: 'TOGGLE_LIKE_POST', postId }),
      toggleLikeComment: (commentId) =>
        dispatch({ type: 'TOGGLE_LIKE_COMMENT', commentId }),
      addPost: (input) => {
        if (!state.sessionUserId) return null
        const createdAt = new Date().toISOString()
        const post: Post = {
          id: nid('p'),
          communityId: input.communityId,
          authorId: state.sessionUserId,
          kind: input.kind,
          title: input.title?.trim() || undefined,
          body: input.body.trim(),
          imageUrl: input.imageUrl,
          createdAt,
          likeCount: 0,
          likedByMe: false,
          commentCount: 0,
          heat: 0,
        }
        dispatch({ type: 'ADD_POST', post })
        return post.id
      },
      updatePost: (input) => dispatch({ type: 'UPDATE_POST', ...input }),
      addComment: (input) => {
        if (!state.sessionUserId) return
        const comment: Comment = {
          id: nid('cm'),
          postId: input.postId,
          authorId: state.sessionUserId,
          parentId: input.parentId ?? null,
          body: input.body.trim(),
          createdAt: new Date().toISOString(),
          likeCount: 0,
          likedByMe: false,
        }
        dispatch({ type: 'ADD_COMMENT', comment })
      },
      markNoticeRead: (noticeId) => dispatch({ type: 'MARK_NOTICE_READ', noticeId }),
      toggleMute: (communityId) => dispatch({ type: 'TOGGLE_MUTE', communityId }),
      toggleReminder: (eventId) => dispatch({ type: 'TOGGLE_REMINDER', eventId }),
      toggleAdmin: () => dispatch({ type: 'TOGGLE_ADMIN' }),
      blockUser: (userId) => dispatch({ type: 'BLOCK', userId }),
      unblockUser: (userId) => dispatch({ type: 'UNBLOCK', userId }),
      report: (input) => {
        if (!state.sessionUserId) return
        const report: Report = {
          id: nid('rp'),
          targetType: input.targetType,
          targetId: input.targetId,
          reporterId: state.sessionUserId,
          reason: input.reason,
          createdAt: new Date().toISOString(),
          status: 'open',
        }
        dispatch({ type: 'REPORT', report })
      },
      resolveReport: (reportId, resolution) =>
        dispatch({ type: 'RESOLVE_REPORT', reportId, resolution }),
      togglePin: (postId) => dispatch({ type: 'TOGGLE_PIN', postId }),
      toggleFeature: (postId) => dispatch({ type: 'TOGGLE_FEATURE', postId }),
      openDirectMessage: (otherUserId) => {
        const meId = state.sessionUserId
        if (!meId) return null
        if (otherUserId === meId) {
          dispatch({ type: 'SET_TOAST', message: '不能和自己私聊' })
          return null
        }
        if (isBlockedPair(state.blockedByUser, meId, otherUserId)) {
          dispatch({ type: 'SET_TOAST', message: '你和对方已屏蔽，无法私聊' })
          return null
        }
        const existing = state.conversations.find(
          (conversation) =>
            conversation.participantIds.length === 2 &&
            conversation.participantIds.includes(meId) &&
            conversation.participantIds.includes(otherUserId),
        )
        if (existing) return existing.id
        const conversationId = nid('cv')
        dispatch({ type: 'OPEN_DM', conversationId, otherId: otherUserId })
        return conversationId
      },
      sendDirectMessage: (conversationId, body, imageUrl) => {
        if (!state.sessionUserId) return
        const text = body.trim()
        if (!text && !imageUrl) return
        const message: DirectMessage = {
          id: nid('dm'),
          conversationId,
          authorId: state.sessionUserId,
          body: text,
          imageUrl,
          createdAt: new Date().toISOString(),
        }
        dispatch({ type: 'SEND_DM', message })
      },
      markConversationRead: (conversationId) =>
        dispatch({ type: 'MARK_CONVERSATION_READ', conversationId }),
      resetDemo: () => {
        bumpDbEpoch()
        dispatch({ type: 'RESET' })
      },
      clearToast: () => dispatch({ type: 'SET_TOAST', message: null }),
    }
  }, [state])

  if (!state.booted) {
    return (
      <div className="grid h-[100dvh] place-items-center bg-[#0a0a0a]">
        <img src={publicUrl('orbit-logo.png')} alt="星环" width={72} height={72} />
      </div>
    )
  }

  return <OrbitContext.Provider value={value}>{children}</OrbitContext.Provider>
}

export function useOrbit() {
  const ctx = useContext(OrbitContext)
  if (!ctx) throw new Error('useOrbit 必须在 OrbitProvider 内使用')
  return ctx
}
