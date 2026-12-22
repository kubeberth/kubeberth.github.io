export type Narration = 'zh' | 'en'

// Chapter start positions aligned to the professional male-voiced Beta 3 film.
export const cuts = {
  zh: [0, 24.9, 44.0, 66.6, 90.6, 112.7, 127.6],
  en: [0, 27.7, 48.0, 67.9, 91.5, 111.1, 125.5],
}

export const chapters = [
  { scene: 0, zh: '核心场景', en: 'Overview' },
  { scene: 1, zh: '策略与准备', en: 'Admin setup' },
  { scene: 2, zh: '领空间与部署', en: 'Claim & deploy' },
  { scene: 3, zh: '护栏与审批', en: 'Guardrails' },
  { scene: 4, zh: '发布与恢复', en: 'Release & restore' },
  { scene: 5, zh: '审计追溯', en: 'Audit trace' },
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
  const n = Math.floor(seconds)
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
