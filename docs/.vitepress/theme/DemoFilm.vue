<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { chapters, cuts, positionInCut, timecode, type Narration } from './demoFilm'

const props = defineProps<{ locale: Narration }>()
const t = (zh: string, en: string) => props.locale === 'en' ? en : zh
const page = (slug: string) => withBase((props.locale === 'en' ? '/en/' : '/') + slug)
const narration = ref<Narration>(props.locale)
const base = computed(() => withBase('/media/kubeberth-beta3.' + narration.value))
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

async function play(time: number, lang = narration.value, resume = true) {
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
    if (bounds.top < 72 || bounds.bottom > window.innerHeight) {
      player.scrollIntoView({ block: 'center', behavior: 'instant' })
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
watch([transcriptOpen, base], async ([open, path], _, cleanup) => {
  lines.value = []
  noTranscript.value = false
  if (!open) return
  const controller = new AbortController()
  cleanup(() => controller.abort())
  try {
    const res = await fetch(path + '.vtt', { signal: controller.signal })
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
      <h2 id="film-title">{{ t('KubeBerth Beta 3 实机演示', 'KubeBerth Beta 3 walkthrough') }}</h2>
      <div class="languages" role="group" :aria-label="t('选择视频语言','Video language')">
        <button type="button" lang="zh-CN" :aria-pressed="narration === 'zh'" @click="switchNarration('zh')">中文旁白</button>
        <button type="button" lang="en" :aria-pressed="narration === 'en'" @click="switchNarration('en')">English</button>
      </div>
    </div>
    <div class="film-view">
      <div class="stage">
        <button type="button" v-if="!started" class="cover" @click="play(0)">
          <img :src="base + '.webp'" :alt="narration === 'zh' ? '部署交给 AI，谁来批准上线？' : 'AI deploys to dev. Who approves production?'" decoding="async" width="1280" height="720">
          <span class="watch-now"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2Q3 .5 4.3 1.3L14 7Q15.4 8 14 9L4.3 14.7Q3 15.5 3 14Z"/></svg>
            {{ t('播放', 'Play') }}<span>{{ duration }}</span>
          </span>
        </button>
        <video v-else :key="narration" ref="video" controls playsinline preload="metadata"
          :src="base + '.mp4'" :poster="base + '.webp'" :lang="narration"
          :aria-label="t('KubeBerth 受控 AI 部署、审批、发布与恢复演示', 'Governed AI deployment, approval, release and recovery walkthrough')"
          aria-describedby="film-description" @loadedmetadata="seekWhenReady" @timeupdate="updatePosition"
          @playing="failed = false" @error="failed = true">
          <track kind="captions" :src="base + '.vtt'" :srclang="narration" :label="narration === 'zh' ? '中文' : 'English'">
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
      '基于 v0.1.0-beta.3 在真实隔离 k3s 集群的全链路实测截图剪辑制作，并配专业男声旁白与字幕。涵盖策略设置、开发者领取空间、MCP 与受控 kubectl 部署、4 项 403 护栏拦截、密钥保险箱盲引用、三色审批、三环境发布、安全配置恢复与任务级操作审计。测试地址已在画面中脱敏。',
      'Assembled from live v0.1.0-beta.3 screenshots captured on an isolated k3s cluster, with professional male voiceover and captions. Covers policy setup, developer self-service portal, MCP & scoped kubectl deploy, four 403 guardrail blocks, blind-reference Secret Vault, tri-color approvals, release tracks, safe config recovery, and task-scoped audit logs. Test endpoints are redacted.'
    ) }}</p>
    <div class="film-links">
      <a :href="page('guide/first-deployment')">{{ t('首次部署指南', 'First deployment guide') }} ↗</a>
      <a :href="page('guide/field-test#beta-3')">{{ t('查看 Beta 3 验证范围', 'Beta 3 test coverage') }}</a>
      <a :href="base + '.mp4'">{{ t('打开视频', 'Open MP4') }}</a>
      <a :href="base + '.vtt'" download>{{ t('下载字幕', 'Download captions') }}</a>
    </div>
    <details @toggle="transcriptOpen = ($event.target as HTMLDetailsElement).open">
      <summary>{{ t('阅读旁白文字稿', 'Read transcript') }}</summary>
      <p v-if="noTranscript" role="status">{{ t('文字稿暂时无法打开，可下载字幕文件。', 'Transcript unavailable. Download the captions instead.') }}</p>
      <ol :lang="narration">
        <li v-for="(line, index) in lines" :key="index">
          <button type="button" :aria-label="t('跳至 ', 'Skip to ') + timecode(line.time)" @click="play(line.time)">{{ timecode(line.time) }}</button>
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
.stage { position: relative; background: #0a142b; border-radius: 17px; box-shadow: 0 8px 30px -15px #03123973; }
.stage, video, .cover, .cover img { display: block; width: 100%; aspect-ratio: 16/9; height: auto; }
video, .cover, .cover img { border-radius: inherit; }
.cover { position: relative; }
.watch-now { position: absolute; left: 6%; bottom: 15%; gap: .6em; background: #72f0d6; padding: .62em 1.05em; line-height: 1.3; font-size: clamp(14px, 2vw, 21px); font-weight: 720; color: #102440; border-radius: 8em; box-shadow: 0 3px 20px #061c3773; opacity: 0.96; }
.watch-now span { font-size: .87em; font-weight: 540; font-variant-numeric: tabular-nums; color: #154a52; border-left: 1px solid #14555555; padding-left: .68em; }
.cover:hover .watch-now { background: white; opacity: 1; }
.chapters { margin: 20px 0 17px; display: grid; gap: 8px; grid-template-columns: repeat(6, minmax(0, 1fr)); }
.chapters button { display: grid; justify-items: start; gap: 3px; font-size: 15px; font-weight: 640; color: var(--kb-ink); text-align: start; line-height: 1.4; padding: 9px 6px; border-top: 3px solid var(--kb-line); }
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
@media (min-width: 970px) {
  .film-view { display: grid; grid-template-columns: minmax(0, 1fr) 190px; gap: 22px; margin-bottom: 18px; }
  .stage { align-self: center; }
  .chapters { margin: 0; grid-template-columns: 1fr; gap: 4px; grid-template-rows: repeat(6, 1fr); }
  .chapters button { border-top: none; border-left: 3px solid var(--kb-line); padding: 8px 16px; border-radius: 0 9px 9px 0; align-content: center; font-size: 16px; }
  .chapters button span { font-size: 14px; }
}
@media (max-width: 810px) {
  .chapters { grid-template-columns: repeat(3,minmax(0,1fr)); gap: 4px 7px; }
  .chapters button { font-size: 14px; }
}
@media (max-width: 530px) {
  .film-top { margin-bottom: 10px; }
  .stage { border-radius: 10px; }
  .languages button { padding: 4px 10px; font-size: 13px; }
  .watch-now { font-size: 13px; bottom: 11%; }
  .watch-now svg { width: 13px; height: 13px; }
  .chapters { margin-block: 15px; }
  .chapters button { padding-inline: 3px; font-size: 13px; }
}
@media (max-width: 380px) {
  .chapters { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
</style>
