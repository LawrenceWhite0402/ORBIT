import type { Comment, Community, Notice, Post, User } from '../types'

export const currentUser: User = {
  id: 'u-me',
  name: '环里的小舟',
  handle: 'zhou_orbit',
  avatarHue: 208,
  bio: '跟着星环找同好，慢慢把相册填满。',
}

export const users: User[] = [
  currentUser,
  {
    id: 'u-1',
    name: '晚风收信人',
    handle: 'wanfeng',
    avatarHue: 18,
    bio: '',
  },
  {
    id: 'u-2',
    name: '银轨旁的灯',
    handle: 'silvertrack',
    avatarHue: 280,
    bio: '',
  },
  {
    id: 'u-3',
    name: '北岸观测站',
    handle: 'north_obs',
    avatarHue: 152,
    bio: '',
  },
  {
    id: 'u-official-lin',
    name: '林澈工作室',
    handle: 'linche_studio',
    avatarHue: 42,
    bio: '',
  },
  {
    id: 'u-official-beichen',
    name: '北辰七号官方',
    handle: 'beichen7',
    avatarHue: 220,
    bio: '',
  },
]

export const communities: Community[] = [
  {
    id: 'c-linche',
    name: '林澈',
    aliases: ['Lin Che', '澈澈'],
    kind: 'solo',
    tagline: '独立创作人，城市民谣与夜间舞台。',
    coverHue: 28,
    memberCount: 12840,
    officialNote: '新单曲《轨道灯》试听片段已放出。',
  },
  {
    id: 'c-beichen',
    name: '北辰七号',
    aliases: ['Beichen7', '北辰'],
    kind: 'group',
    tagline: '七人流行团体，舞台编舞与粉丝信箱。',
    coverHue: 210,
    memberCount: 45210,
    officialNote: '本周练习室直拍合集上线。',
  },
  {
    id: 'c-suwan',
    name: '苏晚晚',
    aliases: ['Su Wanwan', '晚晚'],
    kind: 'solo',
    tagline: '影视与舞台双栖，温柔系声线。',
    coverHue: 330,
    memberCount: 9832,
    officialNote: '杂志封面预告已发布。',
  },
  {
    id: 'c-jinghai',
    name: '镜海乐队',
    aliases: ['Jinghai', '镜海'],
    kind: 'group',
    tagline: '独立摇滚，海风与回声采样。',
    coverHue: 168,
    memberCount: 6104,
    officialNote: '巡演城市征集进行中。',
  },
  {
    id: 'c-aleya',
    name: '阿莱娅',
    aliases: ['Aleya', '阿莱'],
    kind: 'solo',
    tagline: '电子流行与太空感视觉企划。',
    coverHue: 250,
    memberCount: 22015,
    officialNote: '视觉概念短片第二集已更新。',
  },
]

const hoursAgo = (h: number) =>
  new Date(Date.now() - h * 60 * 60 * 1000).toISOString()

export const seedJoinedIds: string[] = ['c-beichen']

export const seedPosts: Post[] = [
  {
    id: 'p-1',
    communityId: 'c-beichen',
    authorId: 'u-1',
    kind: 'text',
    title: '今晚直拍里第七段转体太稳了',
    body: '练习室合集看到第三遍还是想夸编舞。有人整理过完整队形图吗？',
    createdAt: hoursAgo(3),
    likeCount: 86,
    likedByMe: false,
    commentCount: 2,
    heat: 280,
  },
  {
    id: 'p-2',
    communityId: 'c-beichen',
    authorId: 'u-2',
    kind: 'photo',
    body: '自制应援灯海拼贴，分享给同好。',
    imageUrl: 'https://picsum.photos/seed/orbit-beichen-lights/900/1100',
    createdAt: hoursAgo(8),
    likeCount: 142,
    likedByMe: true,
    commentCount: 1,
    heat: 420,
  },
  {
    id: 'p-3',
    communityId: 'c-beichen',
    authorId: 'u-official-beichen',
    kind: 'text',
    title: '官方：练习室直拍合集',
    body: '本周练习室直拍已上传至官方动态，欢迎转发热议，请勿搬运无水印素材。',
    createdAt: hoursAgo(12),
    likeCount: 510,
    likedByMe: false,
    commentCount: 0,
    isOfficial: true,
    heat: 1600,
  },
  {
    id: 'p-4',
    communityId: 'c-linche',
    authorId: 'u-3',
    kind: 'photo',
    body: '现场侧拍：舞台边缘那一圈轨道灯。',
    imageUrl: 'https://picsum.photos/seed/orbit-linche-stage/900/1200',
    createdAt: hoursAgo(20),
    likeCount: 67,
    likedByMe: false,
    commentCount: 0,
    heat: 190,
  },
  {
    id: 'p-5',
    communityId: 'c-linche',
    authorId: 'u-official-lin',
    kind: 'text',
    title: '官方：新单曲试听',
    body: '《轨道灯》30 秒试听已放出。完整版稍后在官方渠道同步。',
    createdAt: hoursAgo(30),
    likeCount: 320,
    likedByMe: false,
    commentCount: 0,
    isOfficial: true,
    heat: 980,
  },
  {
    id: 'p-6',
    communityId: 'c-aleya',
    authorId: 'u-1',
    kind: 'text',
    title: '视觉短片第二集的星环转场',
    body: '0:42 那段圆环切开画面，有人截了高清帧吗？想做手机壁纸。',
    createdAt: hoursAgo(5),
    likeCount: 44,
    likedByMe: false,
    commentCount: 0,
    heat: 130,
  },
]

export const seedComments: Comment[] = [
  {
    id: 'cm-1',
    postId: 'p-1',
    authorId: 'u-2',
    parentId: null,
    body: '我有一版草图，晚些传相册。',
    createdAt: hoursAgo(2.5),
    likeCount: 12,
    likedByMe: false,
  },
  {
    id: 'cm-2',
    postId: 'p-1',
    authorId: 'u-3',
    parentId: 'cm-1',
    body: '求带标注！尤其是侧翼两个人换位那段。',
    createdAt: hoursAgo(2),
    likeCount: 4,
    likedByMe: false,
  },
  {
    id: 'cm-3',
    postId: 'p-2',
    authorId: 'u-1',
    parentId: null,
    body: '配色好克制，想做成印物封面。',
    createdAt: hoursAgo(6),
    likeCount: 9,
    likedByMe: true,
  },
]

export const seedNotices: Notice[] = [
  {
    id: 'n-1',
    kind: 'like',
    title: '银轨旁的灯 赞了你关注的帖子',
    body: '自制应援灯海拼贴',
    createdAt: hoursAgo(1),
    read: false,
    href: '/post/p-2',
  },
  {
    id: 'n-2',
    kind: 'announce',
    title: '北辰七号 官方公告',
    body: '练习室直拍合集已更新',
    createdAt: hoursAgo(12),
    read: true,
    href: '/community/c-beichen?tab=official',
  },
]

export function userMap() {
  return Object.fromEntries(users.map((u) => [u.id, u])) as Record<string, User>
}

export function communityMap() {
  return Object.fromEntries(communities.map((c) => [c.id, c])) as Record<
    string,
    Community
  >
}
