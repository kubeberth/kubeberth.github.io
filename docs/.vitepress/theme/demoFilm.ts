export type Narration = 'zh' | 'en'

// Chapter boundaries aligned to the order-flow film, including its actual end time.
export const cuts = {
  zh: [0, 9.9667, 16.8667, 27.1667, 45.8333, 58.3, 70.1333],
  en: [0, 12.3667, 19.6667, 31.0333, 51.9333, 67.9333, 78.5667],
}

export const chapters = [
  { scene: 0, zh: '越权被拒', en: 'Denied request' },
  { scene: 1, zh: '开发授权', en: 'Development access' },
  { scene: 2, zh: '开发部署', en: 'Development deploy' },
  { scene: 3, zh: '存储审批', en: 'Storage approval' },
  { scene: 4, zh: '上线审批', en: 'Release approval' },
  { scene: 5, zh: '操作审计', en: 'Audit trail' },
]

export function cutLength(locale: Narration) {
  return timecode(Math.round(cuts[locale][cuts[locale].length - 1]))
}

export function positionInCut(time: number, from: Narration, to: Narration) {
  const previous = cuts[from]
  const next = cuts[to]
  const end = previous.findIndex(t => t > time)
  if (end < 1) return 0
  const start = end - 1
  const fraction = (time - previous[start]) / (previous[end] - previous[start])
  return next[start] + (next[end] - next[start]) * fraction
}

export function timecode(seconds: number) {
  const n = Math.round(seconds)
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
