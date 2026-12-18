export interface DemoFilmStep {
  titleZh: string
  titleEn: string
  pathZh: string
  pathEn: string
}

// Enable only after the real film, poster and captions have been delivered and checked.
export const demoFilm = {
  ready: true,
  source: '/media/kubeberth-live-clean.mp4',
  poster: '/media/kubeberth-live-poster.webp',
  // Fill from the delivered film's actual screens and paths, in recording order.
  steps: [] as DemoFilmStep[],
  captions: [
    { src: '/media/kubeberth-live.zh.vtt', language: 'zh-CN', label: '中文' },
    { src: '/media/kubeberth-live.en.vtt', language: 'en', label: 'English' },
  ],
} as const
