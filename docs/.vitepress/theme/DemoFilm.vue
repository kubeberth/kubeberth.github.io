<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { chapters, cuts, positionInCut, timecode, type Narration } from './demoFilm'

const props = defineProps<{ locale: Narration }>()
const t = (zh: string, en: string) => props.locale === 'en' ? en : zh
const page = (slug: string) => withBase((props.locale === 'en' ? '/en/' : '/') + slug)
const narration = ref<Narration>(props.locale)
const base = computed(() => withBase('/media/kubeberth-order-flow.' + narration.value))
const mediaVersion = '2'
const videoSource = computed(() => base.value + '.mp4?v=' + mediaVersion)
const captionSource = computed(() => base.value + '.vtt?v=' + mediaVersion)
const posterSource = computed(() => base.value + '.webp?v=' + mediaVersion)
const timing = computed(() => cuts[narration.value])
const duration = computed(() => timecode(Math.round(timing.value[timing.value.length - 1])))
const started = ref(false)
const failed = ref(false)
const video = ref<HTMLVideoElement>()
const position = ref(0)
const transcriptOpen = ref(false)
const lines = ref<{ time: number; text: string }[]>([])
const noTranscript = ref(false)
const chapter = computed(() => {
  const after = chapters.findIndex(c => timing.value[c.scene] > position.value + .03)
  return after === -1 ? chapters.length - 1 : Math.max(0, after - 1)
})
let seekTo: number | undefined
let operation = 0

function parseVttSeconds(ts: string): number {
  const m = ts.match(/(\d+):(\d+):(\d+(?:\.\d+)?)/)
  if (!m) return 0
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3])
}

function seekWhenReady() {
  if (seekTo === undefined || !video.value?.readyState) return
  video.value.currentTime = seekTo
  seekTo = undefined
}
function updatePosition() {
  if (video.value && seekTo === undefined) position.value = video.value.currentTime
}

async function play(time: number, lang = narration.value, resume = true, locate = false) {
  const request = ++operation
  const previous = video.value
  const volume = previous?.volume
  const muted = previous?.muted
  const speed = previous?.playbackRate
  if (previous && narration.value !== lang) previous.pause()
  position.value = time
  seekTo = time
  failed.value = false
  started.value = true
  narration.value = lang
  await nextTick()
  const player = video.value
  if (!player || request !== operation) return
  if (volume !== undefined && player !== previous) {
    player.volume = volume
    player.muted = Boolean(muted)
    player.playbackRate = speed || 1
  }
  if (resume) {
    const bounds = player.getBoundingClientRect()
    if (locate && (bounds.top < 72 || bounds.bottom > window.innerHeight)) {
      player.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
    }
    if (!previous) player.focus({ preventScroll: true })
  }
  if (player.error) player.load()
  seekWhenReady()
  if (!resume) return
  try {
    await player.play()
  } catch (error) {
    if (request === operation && (error as Error).name !== 'AbortError') failed.value = true
  }
}

function switchNarration(next: Narration) {
  const current = narration.value
  if (next === current) return
  if (!started.value || failed.value || video.value?.ended) {
    operation++
    started.value = false
    failed.value = false
    position.value = 0
    seekTo = undefined
    narration.value = next
    return
  }
  const time = positionInCut(seekTo ?? video.value?.currentTime ?? position.value, current, next)
  void play(time, next, !video.value?.paused)
}

watch(() => props.locale, switchNarration)
watch([transcriptOpen, captionSource], async ([open, path], _, cleanup) => {
  lines.value = []
  noTranscript.value = false
  if (!open) return
  const controller = new AbortController()
  cleanup(() => controller.abort())
  try {
    const res = await fetch(path, { signal: controller.signal })
    if (!res.ok) throw Error()
    const blocks = (await res.text()).trim().split(/\r?\n\r?\n/)
    const parsed: { time: number; text: string }[] = []
    for (const block of blocks) {
      const row = block.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
      if (!row.length || row[0] === 'WEBVTT') continue
      const tsIdx = row[0].includes('-->') ? 0 : 1
      if (!row[tsIdx]?.includes('-->')) continue
      const start = parseVttSeconds(row[tsIdx].split('-->')[0].trim())
      const text = row.slice(tsIdx + 1).join(narration.value === 'zh' ? '' : ' ')
      if (text) parsed.push({ time: start, text })
    }
    if (!parsed.length) throw Error()
    lines.value = parsed
  } catch {
    if (!controller.signal.aborted) noTranscript.value = true
  }
})
</script>

<template>
  <section class="kb-film" aria-labelledby="film-title">
    <div class="film-top">
      <h2 id="film-title">{{ t('从越权被拒到批准上线', 'From denied request to approved release') }}</h2>
      <div class="languages" role="group" :aria-label="t('选择视频语言','Video language')">
        <button type="button" lang="zh-CN" :aria-pressed="narration === 'zh'" @click="switchNarration('zh')">中文旁白</button>
        <button type="button" lang="en" :aria-pressed="narration === 'en'" @click="switchNarration('en')">English</button>
      </div>
    </div>
    <div class="film-view">
      <div class="stage">
        <button type="button" v-if="!started" class="cover" @click="play(0)">
          <img :src="posterSource" :alt="narration === 'zh' ? '订单服务的开发授权、存储审批与上线演示海报' : 'Order service development access, storage approval and release demo poster'" decoding="async" width="1280" height="720">
          <span class="watch-now"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2Q3 .5 4.3 1.3L14 7Q15.4 8 14 9L4.3 14.7Q3 15.5 3 14Z"/></svg>
            {{ t('播放', 'Play') }}<span>{{ duration }}</span>
          </span>
        </button>
        <video v-else :key="narration" ref="video" controls playsinline preload="metadata"
          :src="videoSource" :poster="posterSource" :lang="narration"
          :aria-label="t('KubeBerth 开发授权、存储审批与生产发布演示', 'Development access, storage approval and production release walkthrough')"
          aria-describedby="film-description" @loadedmetadata="seekWhenReady" @timeupdate="updatePosition"
          @playing="failed = false" @error="failed = true">
          <track default kind="captions" :src="captionSource" :srclang="narration" :label="narration === 'zh' ? '中文' : 'English'">
        </video>
      </div>
      <nav class="chapters" :aria-label="t('视频章节', 'Video chapters')">
        <button v-for="(part, i) in chapters" :key="part.scene" type="button"
          :aria-current="started && i === chapter ? 'step' : undefined" @click="play(timing[part.scene])">
          <span>{{ timecode(timing[part.scene]) }}</span>{{ part[locale] }}
        </button>
      </nav>
    </div>
    <p v-if="failed" role="alert">{{ t('视频播放受阻，请使用播放器的播放键或下方视频直链。', 'Try the player’s play button or the direct video link below.') }}</p>
    <p id="film-description">{{ t(
      '本片用 Nginx 模拟订单服务，开发、测试和生产空间均在同一个隔离的 k3s 集群内。',
      'This film uses Nginx to simulate an order service. Development, test and production spaces share one isolated k3s cluster.'
    ) }}</p>
    <div class="film-links">
      <a :href="page('guide/first-deployment')">{{ t('首次部署指南', 'First deployment guide') }} ↗</a>
      <a :href="page('guide/field-test#demo-recording')">{{ t('录制环境与验证范围', 'Recording environment and scope') }}</a>
      <a :href="videoSource">{{ t('打开视频', 'Open MP4') }}</a>
      <a :href="captionSource" download>{{ t('下载字幕', 'Download captions') }}</a>
    </div>
    <details @toggle="transcriptOpen = ($event.target as HTMLDetailsElement).open">
      <summary>{{ t('阅读旁白文字稿', 'Read transcript') }}</summary>
      <p v-if="noTranscript" role="status">{{ t('文字稿暂时无法打开，可下载字幕文件。', 'Transcript unavailable. Download the captions instead.') }}</p>
      <ol :lang="narration">
        <li v-for="(line, index) in lines" :key="index">
          <button type="button" :aria-label="t('跳至 ', 'Skip to ') + timecode(line.time)" @click="play(line.time, narration, true, true)">{{ timecode(line.time) }}</button>
          <span>{{ line.text }}</span>
        </li>
      </ol>
    </details>
  </section>
</template>

<style scoped>
.kb-film { margin-block: 18px 36px; }
.film-top, .languages, .watch-now, .film-links { display: flex; align-items: center; }
.film-top { justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
.film-top h2 { margin: 0; font-size: clamp(18px, 2.3vw, 23px); letter-spacing: -.025em; font-weight: 680; line-height: 1.3; }
.languages { padding: 3px; background: var(--kb-wash); border-radius: 12px; border: 1px solid var(--kb-line); }
.kb-film button, summary { cursor: pointer; }
.kb-film :is(button, summary, a, video):focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 3px; }
.languages button { padding: 5px 15px; font-size: 14px; line-height: 24px; font-weight: 620; color: var(--kb-body); border-radius: 9px; }
.languages [aria-pressed="true"] { background: var(--kb-action); color: #fff; }
.film-view { container-type: inline-size; container-name: film; }
.stage { box-sizing: content-box; padding-bottom: var(--film-controls-space, 0px); position: relative; background: #0a142b; border-radius: 17px; box-shadow: 0 8px 30px -15px #03123973; }
.stage, video, .cover, .cover img { display: block; width: 100%; aspect-ratio: 16/9; height: auto; }
video, .cover, .cover img { border-radius: inherit; }
/* The content box stays 16:9; padding reserves controls below the image. */
.stage > :is(video, .cover) { position: absolute; inset: 0; height: 100%; aspect-ratio: auto; }
.stage video { object-fit: contain; object-position: var(--film-object-position, center); }
.stage video:fullscreen { width: 100%; height: 100%; object-position: center; }
.cover img { position: absolute; top: 0; left: 0; height: auto; }
.cover { background: #0a142b; }
.watch-now { position: absolute; left: var(--watch-left, 6%); bottom: var(--watch-bottom, 15%); transform: var(--watch-transform, none); white-space: nowrap; gap: .6em; background: #72f0d6; padding: .62em 1.05em; line-height: 1.3; font-size: clamp(14px, 2vw, 21px); font-weight: 720; color: #102440; border-radius: 8em; box-shadow: 0 3px 20px #061c3773; opacity: 0.96; }
.watch-now span { font-size: .87em; font-weight: 540; font-variant-numeric: tabular-nums; color: #154a52; border-left: 1px solid #14555555; padding-left: .68em; }
.cover:hover .watch-now { background: white; opacity: 1; }
.chapters { margin: 20px 0 17px; display: grid; gap: 8px; grid-template-columns: repeat(6, minmax(0, 1fr)); }
.chapters button { min-width: 0; overflow-wrap: anywhere; display: grid; justify-items: start; gap: 3px; font-size: 15px; font-weight: 640; color: var(--kb-ink); text-align: start; line-height: 1.4; padding: 9px 6px; border-top: 3px solid var(--kb-line); }
.chapters button span, li button { font: 600 13px/1.5 var(--vp-font-family-mono); color: var(--kb-body); }
.chapters button:is(:hover,[aria-current]) { border-color: var(--vp-c-brand-1); background: var(--kb-wash); }
.chapters button:is(:hover,[aria-current]) span, a, li button { color: var(--vp-c-brand-1); }
.kb-film p, li { color: var(--kb-body); font-size: 15px; line-height: 1.75; }
.kb-film [role="alert"] { color: var(--kb-red); }
.film-links { margin: 13px 0; flex-wrap: wrap; column-gap: 23px; row-gap: 5px; }
.film-links a, summary { line-height: 1.6; font-size: 15px; font-weight: 580; }
a:hover, summary:hover, li button:hover { text-decoration: underline; text-underline-offset: 3px; }
details { border-block: 1px solid var(--kb-line); margin: 20px 0 0; padding: 12px 0; }
li { display: grid; grid-template-columns: 45px 1fr; align-items: baseline; gap: 10px; margin-block: 12px; }
@media (max-width: 810px) {
  .chapters { grid-template-columns: repeat(3,minmax(0,1fr)); gap: 4px 7px; }
  .chapters button { font-size: 14px; }
}
@media (max-width: 530px) {
  .film-top { margin-bottom: 10px; }
  .stage { border-radius: 10px; }
  .languages button { padding: 4px 10px; font-size: 13px; }
  .watch-now { font-size: 13px; }
  .watch-now svg { width: 13px; height: 13px; }
  .chapters { margin-block: 15px; }
  .chapters button { padding-inline: 3px; font-size: 13px; }
}
@media (max-width: 380px) {
  .chapters { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@container film (max-width: 530px) {
  .stage {
    --film-controls-space: 90px;
    --film-object-position: top;
    --watch-left: 50%;
    --watch-bottom: 45px;
    --watch-transform: translate(-50%, 50%);
  }
}
/* Browsers without container queries retain the viewport-based trigger. */
@supports not (container-type: inline-size) {
  @media (max-width: 530px) {
    .stage {
      --film-controls-space: 90px;
      --film-object-position: top;
      --watch-left: 50%;
      --watch-bottom: 45px;
      --watch-transform: translate(-50%, 50%);
    }
  }
}
</style>
