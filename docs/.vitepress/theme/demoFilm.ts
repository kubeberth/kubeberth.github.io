export interface DemoFilmStep {
  titleZh: string
  titleEn: string
  pathZh: string
  pathEn: string
}

// Enable only after the real film, poster and captions have been delivered and checked.
export const demoFilm = {
  ready: false,
  source: '/media/kubeberth-demo.mp4',
  poster: '/media/kubeberth-demo-poster.webp',
  // Fill from the delivered film's actual screens and paths, in recording order.
  steps: [] as DemoFilmStep[],
  captions: [
    { src: '/media/kubeberth-demo.zh.vtt', language: 'zh-CN', label: '中文' },
    { src: '/media/kubeberth-demo.en.vtt', language: 'en', label: 'English' },
  ],
} as const
