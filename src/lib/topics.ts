export const TOPICS = [
  { slug: 'ai', name: 'AI' },
  { slug: 'frontend', name: '前端' },
  { slug: 'backend', name: '後端' },
  { slug: 'algorithm', name: '演算法' },
  { slug: 'other', name: '其他' },
] as const

export type TopicName = (typeof TOPICS)[number]['name']
export type TopicSlug = (typeof TOPICS)[number]['slug']

export const topicByName = (name: TopicName) => TOPICS.find((t) => t.name === name)!
