import type { Conversation, DirectMessage } from '../types'

export function threadMessages(
  messages: DirectMessage[],
  conversationId: string,
): DirectMessage[] {
  return messages
    .filter((message) => message.conversationId === conversationId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
}

export function conversationUnread(
  conversation: Conversation,
  messages: DirectMessage[],
  me: string,
): boolean {
  const latest = threadMessages(messages, conversation.id).at(-1)
  if (!latest || latest.authorId === me) return false
  const readAt = conversation.lastReadAt[me]
  if (!readAt) return true
  return new Date(latest.createdAt) > new Date(readAt)
}
