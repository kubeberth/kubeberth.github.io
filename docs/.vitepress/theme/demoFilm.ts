export type FilmLocale = 'zh' | 'en'
export type Narration = FilmLocale

export const FILM_ASSET_PREFIX = 'kubeberth-v0.1.0'
export const FILM_MEDIA_VERSION = '1'

// Exact chapter boundaries aligned to kubeberth-v0.1.0.{zh,en}.chapters.vtt (41.2s total).
export const cuts: Record<FilmLocale, number[]> = {
  zh: [0, 3.6, 9.4, 18.4, 24.6, 37.2, 41.2],
  en: [0, 3.6, 9.4, 18.4, 24.6, 37.2, 41.2],
}

export const chapters = [
  { scene: 0, zh: '问题引入', en: 'Opening question' },
  { scene: 1, zh: '仓库连接', en: 'Repositories' },
  { scene: 2, zh: '配额与空间', en: 'Quota & space' },
  { scene: 3, zh: '成员工作空间', en: 'Member portal' },
  { scene: 4, zh: '发布与审批', en: 'Release & approval' },
  { scene: 5, zh: '审计拦截', en: 'Audit block' },
]

export function cutLength(locale: FilmLocale) {
  return timecode(Math.round(cuts[locale][cuts[locale].length - 1]))
}

export function positionInCut(time: number, from: FilmLocale, to: FilmLocale) {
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
