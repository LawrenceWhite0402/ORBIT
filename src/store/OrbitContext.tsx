import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import {
  communities,
  currentUser,
  seedComments,
  seedJoinedIds,
  seedNotices,
  seedPosts,
  users,
} from '../data/seed'
import { computeHeat } from '../lib/sort'
import type { Comment, Community, Notice, Post, User } from '../types'

interface OrbitState {
  users: User[]
  communities: Community[]
  posts: Post[]
  comments: Comment[]
  joinedIds: string[]
  notices: Notice[]
  toast: string | null
}

type Action =
  | { type: 'JOIN'; communityId: string }
  | { type: 'LEAVE'; communityId: string }
  | { type: 'TOGGLE_LIKE_POST'; postId: string }
  | { type: 'TOGGLE_LIKE_COMMENT'; commentId: string }
  | {
      type: 'ADD_POST'
      payload: {
        communityId: string
        kind: 'text' | 'photo'
        title?: string
        body: string
        imageUrl?: string
      }
    }
  | {
      type: 'ADD_COMMENT'
      payload: { postId: string; body: string; parentId?: string | null }
    }
  | { type: 'MARK_NOTICE_READ'; noticeId: string }
  | { type: 'SET_TOAST'; message: string | null }

function bumpCommunityMembers(
  list: Community[],
  communityId: string,
  delta: number,
): Community[] {
  return list.map((c) =>
    c.id === communityId
      ? { ...c, memberCount: Math.max(0, c.memberCount + delta) }
      : c,
  )
}

function reducer(state: OrbitState, action: Action): OrbitState {
  switch (action.type) {
    case 'JOIN': {
      if (state.joinedIds.includes(action.communityId)) return state
      const community = state.communities.find((c) => c.id === action.communityId)
      return {
        ...state,
        joinedIds: [action.communityId, ...state.joinedIds],
        communities: bumpCommunityMembers(state.communities, action.communityId, 1),
        toast: community ? `已加入「${community.name}」社区` : '已加入社区',
        notices: [
          {
            id: `n-${Date.now()}`,
            kind: 'announce',
            title: `已加入 ${community?.name ?? '社区'}`,
            body: '首页将开始汇聚该社区更新',
            createdAt: new Date().toISOString(),
            read: false,
            href: `/community/${action.communityId}`,
          },
          ...state.notices,
        ],
      }
    }
    case 'LEAVE': {
      if (!state.joinedIds.includes(action.communityId)) return state
      const community = state.communities.find((c) => c.id === action.communityId)
      return {
        ...state,
        joinedIds: state.joinedIds.filter((id) => id !== action.communityId),
        communities: bumpCommunityMembers(state.communities, action.communityId, -1),
        toast: community ? `已退出「${community.name}」社区` : '已退出社区',
      }
    }
    case 'TOGGLE_LIKE_POST': {
      return {
        ...state,
        posts: state.posts.map((p) => {
          if (p.id !== action.postId) return p
          const likedByMe = !p.likedByMe
          const likeCount = p.likeCount + (likedByMe ? 1 : -1)
          const next = { ...p, likedByMe, likeCount }
          return { ...next, heat: computeHeat(next) }
        }),
      }
    }
    case 'TOGGLE_LIKE_COMMENT': {
      return {
        ...state,
        comments: state.comments.map((c) => {
          if (c.id !== action.commentId) return c
          const likedByMe = !c.likedByMe
          return {
            ...c,
            likedByMe,
            likeCount: c.likeCount + (likedByMe ? 1 : -1),
          }
        }),
      }
    }
    case 'ADD_POST': {
      const createdAt = new Date().toISOString()
      const post: Post = {
        id: `p-${Date.now()}`,
        communityId: action.payload.communityId,
        authorId: currentUser.id,
        kind: action.payload.kind,
        title: action.payload.title,
        body: action.payload.body,
        imageUrl: action.payload.imageUrl,
        createdAt,
        likeCount: 0,
        likedByMe: false,
        commentCount: 0,
        heat: computeHeat({ likeCount: 0, commentCount: 0, createdAt }),
      }
      const community = state.communities.find((c) => c.id === action.payload.communityId)
      return {
        ...state,
        posts: [post, ...state.posts],
        toast:
          action.payload.kind === 'photo'
            ? `照片已发到「${community?.name ?? '社区'}」相册`
            : `帖子已发到「${community?.name ?? '社区'}」讨论`,
      }
    }
    case 'ADD_COMMENT': {
      const comment: Comment = {
        id: `cm-${Date.now()}`,
        postId: action.payload.postId,
        authorId: currentUser.id,
        parentId: action.payload.parentId ?? null,
        body: action.payload.body,
        createdAt: new Date().toISOString(),
        likeCount: 0,
        likedByMe: false,
      }
      return {
        ...state,
        comments: [...state.comments, comment],
        posts: state.posts.map((p) => {
          if (p.id !== action.payload.postId) return p
          const next = { ...p, commentCount: p.commentCount + 1 }
          return { ...next, heat: computeHeat(next) }
        }),
        toast: action.payload.parentId ? '已回复' : '已评论',
      }
    }
    case 'MARK_NOTICE_READ': {
      return {
        ...state,
        notices: state.notices.map((n) =>
          n.id === action.noticeId ? { ...n, read: true } : n,
        ),
      }
    }
    case 'SET_TOAST':
      return { ...state, toast: action.message }
    default:
      return state
  }
}

interface OrbitContextValue extends OrbitState {
  me: User
  isJoined: (communityId: string) => boolean
  getUser: (id: string) => User | undefined
  getCommunity: (id: string) => Community | undefined
  getPost: (id: string) => Post | undefined
  join: (communityId: string) => void
  leave: (communityId: string) => void
  toggleLikePost: (postId: string) => void
  toggleLikeComment: (commentId: string) => void
  addPost: (payload: {
    communityId: string
    kind: 'text' | 'photo'
    title?: string
    body: string
    imageUrl?: string
  }) => string
  addComment: (payload: {
    postId: string
    body: string
    parentId?: string | null
  }) => void
  markNoticeRead: (noticeId: string) => void
  clearToast: () => void
  homeFeed: Post[]
  searchCommunities: (q: string) => Community[]
}

const OrbitContext = createContext<OrbitContextValue | null>(null)

const initialState: OrbitState = {
  users,
  communities,
  posts: seedPosts,
  comments: seedComments,
  joinedIds: seedJoinedIds,
  notices: seedNotices,
  toast: null,
}

export function OrbitProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const getUser = useCallback(
    (id: string) => state.users.find((u) => u.id === id),
    [state.users],
  )
  const getCommunity = useCallback(
    (id: string) => state.communities.find((c) => c.id === id),
    [state.communities],
  )
  const getPost = useCallback(
    (id: string) => state.posts.find((p) => p.id === id),
    [state.posts],
  )
  const isJoined = useCallback(
    (communityId: string) => state.joinedIds.includes(communityId),
    [state.joinedIds],
  )

  const join = useCallback((communityId: string) => {
    dispatch({ type: 'JOIN', communityId })
  }, [])
  const leave = useCallback((communityId: string) => {
    dispatch({ type: 'LEAVE', communityId })
  }, [])
  const toggleLikePost = useCallback((postId: string) => {
    dispatch({ type: 'TOGGLE_LIKE_POST', postId })
  }, [])
  const toggleLikeComment = useCallback((commentId: string) => {
    dispatch({ type: 'TOGGLE_LIKE_COMMENT', commentId })
  }, [])
  const addPost = useCallback(
    (payload: {
      communityId: string
      kind: 'text' | 'photo'
      title?: string
      body: string
      imageUrl?: string
    }) => {
      const id = `p-${Date.now()}`
      dispatch({ type: 'ADD_POST', payload })
      return id
    },
    [],
  )
  const addComment = useCallback(
    (payload: { postId: string; body: string; parentId?: string | null }) => {
      dispatch({ type: 'ADD_COMMENT', payload })
    },
    [],
  )
  const markNoticeRead = useCallback((noticeId: string) => {
    dispatch({ type: 'MARK_NOTICE_READ', noticeId })
  }, [])
  const clearToast = useCallback(() => {
    dispatch({ type: 'SET_TOAST', message: null })
  }, [])

  const homeFeed = useMemo(() => {
    const joined = new Set(state.joinedIds)
    const mine = state.posts.filter(
      (p) => joined.has(p.communityId) && !p.isOfficial,
    )
    const recommended = state.posts.filter(
      (p) => !joined.has(p.communityId) && !p.isOfficial,
    )
    return [...mine, ...recommended].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }, [state.posts, state.joinedIds])

  const searchCommunities = useCallback(
    (q: string) => {
      const query = q.trim().toLowerCase()
      if (!query) return state.communities
      return state.communities.filter((c) => {
        const bag = [c.name, ...c.aliases, c.tagline].join(' ').toLowerCase()
        return bag.includes(query)
      })
    },
    [state.communities],
  )

  const value = useMemo<OrbitContextValue>(
    () => ({
      ...state,
      me: currentUser,
      isJoined,
      getUser,
      getCommunity,
      getPost,
      join,
      leave,
      toggleLikePost,
      toggleLikeComment,
      addPost,
      addComment,
      markNoticeRead,
      clearToast,
      homeFeed,
      searchCommunities,
    }),
    [
      state,
      isJoined,
      getUser,
      getCommunity,
      getPost,
      join,
      leave,
      toggleLikePost,
      toggleLikeComment,
      addPost,
      addComment,
      markNoticeRead,
      clearToast,
      homeFeed,
      searchCommunities,
    ],
  )

  return <OrbitContext.Provider value={value}>{children}</OrbitContext.Provider>
}

export function useOrbit() {
  const ctx = useContext(OrbitContext)
  if (!ctx) throw new Error('useOrbit 必须在 OrbitProvider 内使用')
  return ctx
}
