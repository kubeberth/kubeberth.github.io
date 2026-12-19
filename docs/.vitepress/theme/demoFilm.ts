export type Narration = 'zh' | 'en'

// Chapter positions are aligned with each cut. The last entry is the end of the film.
export const cuts = {
  zh: [0, 8.667, 20.5, 30.750, 41.917, 52.458, 63.583, 74.125, 85.458, 96.125, 106.875, 117.875, 128.5, 141, 151.375, 162.083, 174.542],
  en: [0, 7.25, 15.708, 24.333, 33.208, 41.958, 50.625, 60.25, 70.625, 79.292, 87.208, 98.625, 107.125, 118.375, 128.042, 138.542, 148.5],
}

export const chapters = [
  { scene: 0, zh: '故障现场', en: 'The incident' },
  { scene: 2, zh: '授权与申请', en: 'Agent access' },
  { scene: 4, zh: '人工审批', en: 'Approval' },
  { scene: 6, zh: '部署与审计', en: 'Deploy & trace' },
  { scene: 9, zh: '验收与发布', en: 'Test & release' },
  { scene: 12, zh: '恢复与核验', en: 'Recovery' },
]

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
