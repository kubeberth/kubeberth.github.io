<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import {
  chapters,
  cuts,
  FILM_ASSET_PREFIX,
  FILM_MEDIA_VERSION,
  positionInCut,
  timecode,
  type FilmLocale,
} from './demoFilm'

const props = defineProps<{ locale: FilmLocale }>()
const t = (zh: string, en: string) => props.locale === 'en' ? en : zh
const page = (slug: string) => withBase((props.locale === 'en' ? '/en/' : '/') + slug)
const filmLang = ref<FilmLocale>(props.locale)
const base = computed(() => withBase(`/media/${FILM_ASSET_PREFIX}.` + filmLang.value))
const videoSource = computed(() => base.value + '.mp4?v=' + FILM_MEDIA_VERSION)
const captionSource = computed(() => base.value + '.vtt?v=' + FILM_MEDIA_VERSION)
const posterSource = computed(() => base.value + '.poster.webp?v=' + FILM_MEDIA_VERSION)
const timing = computed(() => cuts[filmLang.value])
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

async function play(time: number, lang = filmLang.value, resume = true, locate = false) {
  const request = ++operation
  const previous = video.value
  const speed = previous?.playbackRate
  if (previous && filmLang.value !== lang) previous.pause()
  position.value = time
  seekTo = time
  failed.value = false
  started.value = true
  filmLang.value = lang
  await nextTick()
  const player = video.value
  if (!player || request !== operation) return
  player.muted = true
  if (player !== previous) {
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

function switchFilmLang(next: FilmLocale) {
  const current = filmLang.value
  if (next === current) return
  if (!started.value || failed.value || video.value?.ended) {
    operation++
    started.value = false
    failed.value = false
    position.value = 0
    seekTo = undefined
    filmLang.value = next
    return
  }
  const time = positionInCut(seekTo ?? video.value?.currentTime ?? position.value, current, next)
  void play(time, next, !video.value?.paused)
}

watch(() => props.locale, switchFilmLang)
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
      const text = row.slice(tsIdx + 1).join(filmLang.value === 'zh' ? '' : ' ')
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
      <h2 id="film-title">{{ t('从仓库连接到生产待审', 'From repositories to production review') }}</h2>
      <div class="languages" role="group" :aria-label="t('切换演示语言版本','Switch demo language')">
        <button type="button" lang="zh-CN" :aria-pressed="filmLang === 'zh'" @click="switchFilmLang('zh')">中文版</button>
        <button type="button" lang="en" :aria-pressed="filmLang === 'en'" @click="switchFilmLang('en')">English</button>
      </div>
    </div>
    <div class="film-view">
      <div class="stage">
        <button type="button" v-if="!started" class="cover" @click="play(0)">
          <img :src="posterSource" :alt="filmLang === 'zh' ? 'KubeBerth v0.1.0 订单服务演示海报（隔离示例数据）' : 'KubeBerth v0.1.0 order service walkthrough poster (isolated sample data)'" decoding="async" width="1280" height="720">
          <span class="watch-now"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2Q3 .5 4.3 1.3L14 7Q15.4 8 14 9L4.3 14.7Q3 15.5 3 14Z"/></svg>
            {{ t('播放', 'Play') }}<span>{{ duration }}</span>
          </span>
        </button>
        <!-- Burned-in captions are rendered inside the MP4; omit <track> to avoid overlapping duplicate captions. -->
        <video v-else :key="filmLang" ref="video" controls muted playsinline preload="metadata"
          :src="videoSource" :poster="posterSource" :lang="filmLang"
          :aria-label="filmLang === 'en' ? 'KubeBerth v0.1.0 console walkthrough (silent, with burned-in English captions)' : 'KubeBerth v0.1.0 控制台演示（无旁白，自带中文字幕）'"
          aria-describedby="film-description" @loadedmetadata="seekWhenReady" @timeupdate="updatePosition"
          @playing="failed = false" @error="failed = true" />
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
      '基于 KubeBerth v0.1.0 正式界面与隔离示例数据录制（无旁白无配乐，自带字幕）：依次展示仓库连接、空间预算校验、成员工作空间与技能、v1.2.0 测试验收后待人工审批上线，以及 AI 直改生产被拦的审计记录。',
      'Recorded on the KubeBerth v0.1.0 UI with isolated sample data (silent, burned-in captions): covers repository links, space budget checks, member workspace and skills, v1.2.0 verified in test and awaiting human production approval, and an audited block of direct AI writes to production.'
    ) }}</p>
    <div class="film-links">
      <a :href="page('guide/first-deployment')">{{ t('首次部署指南', 'First deployment guide') }} ↗</a>
      <a :href="page('guide/field-test')">{{ t('实机验证记录', 'Field test records') }}</a>
      <a :href="videoSource">{{ t('打开视频', 'Open MP4') }}</a>
      <a :href="captionSource" download>{{ t('下载字幕', 'Download captions') }}</a>
    </div>
    <details @toggle="transcriptOpen = ($event.target as HTMLDetailsElement).open">
      <summary>{{ t('阅读字幕文字稿', 'Read caption transcript') }}</summary>
      <p v-if="noTranscript" role="status">{{ t('文字稿暂时无法打开，可下载字幕文件。', 'Transcript unavailable. Download the captions instead.') }}</p>
      <ol :lang="filmLang">
        <li v-for="(line, index) in lines" :key="index">
          <button type="button" :aria-label="t('跳至 ', 'Skip to ') + timecode(line.time)" @click="play(line.time, filmLang, true, true)">{{ timecode(line.time) }}</button>
          <span>{{ line.text }}</span>
        </li>
      </ol>
    </details>
  </section>
</template>

<style scoped>
.kb-film {
  margin-block: 10px 36px;
  padding: clamp(18px, 2.8vw, 28px);
  border-radius: 22px;
  border: 1px solid var(--kb-line);
  background: var(--vp-c-bg);
  box-shadow: 0 18px 46px -28px rgba(15, 23, 42, .20);
}
.dark .kb-film {
  background: var(--vp-c-bg-alt);
  box-shadow: 0 22px 54px -32px rgba(0, 0, 0, .65);
}
.film-top, .languages, .watch-now, .film-links { display: flex; align-items: center; }
.film-top { justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
.film-top h2 { margin: 0; font-size: clamp(19px, 2.2vw, 24px); letter-spacing: -.025em; font-weight: 740; line-height: 1.3; }
.languages { padding: 3px; background: var(--kb-wash); border-radius: 11px; border: 1px solid var(--kb-line); }
.kb-film button, summary { cursor: pointer; }
.kb-film :is(button, summary, a, video):focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 3px; }
.languages button { padding: 5px 14px; font-size: 13.5px; line-height: 24px; font-weight: 630; color: var(--kb-body); border-radius: 8px; transition: background-color .16s, color .16s; }
.languages [aria-pressed="true"] { background: var(--kb-action); color: #fff; }
.film-view { container-type: inline-size; container-name: film; }
.stage { box-sizing: content-box; padding-bottom: var(--film-controls-space, 0px); position: relative; background: #0a142b; border-radius: 16px; border: 1px solid rgba(148, 163, 184, .2); box-shadow: 0 12px 34px -16px rgba(3, 18, 57, .48); }
.stage, video, .cover, .cover img { display: block; width: 100%; aspect-ratio: 16/9; height: auto; }
video, .cover, .cover img { border-radius: inherit; }
/* The content box stays 16:9; padding reserves controls below the image. */
.stage > :is(video, .cover) { position: absolute; inset: 0; height: 100%; aspect-ratio: auto; }
.stage video { object-fit: contain; object-position: var(--film-object-position, center); }
.stage video:fullscreen { width: 100%; height: 100%; object-position: center; }
.cover img { position: absolute; top: 0; left: 0; height: auto; }
.cover { background: #0a142b; }
.watch-now { position: absolute; left: var(--watch-left, 6%); bottom: var(--watch-bottom, 15%); transform: var(--watch-transform, none); white-space: nowrap; gap: .6em; background: #72f0d6; padding: .62em 1.08em; line-height: 1.3; font-size: clamp(14px, 1.9vw, 20px); font-weight: 720; color: #102440; border-radius: 8em; box-shadow: 0 6px 24px #061c3773; opacity: 0.97; transition: transform .16s, background-color .16s; }
.watch-now span { font-size: .87em; font-weight: 560; font-variant-numeric: tabular-nums; color: #154a52; border-left: 1px solid #14555555; padding-left: .68em; }
.cover:hover .watch-now { background: white; opacity: 1; transform: var(--watch-transform, translateY(-2px)); }
.chapters { margin: 18px 0 16px; display: grid; gap: 8px; grid-template-columns: repeat(6, minmax(0, 1fr)); }
.chapters button {
  min-width: 0;
  overflow-wrap: anywhere;
  display: grid;
  justify-items: start;
  gap: 4px;
  font-size: 13.8px;
  font-weight: 650;
  color: var(--kb-ink);
  text-align: start;
  line-height: 1.38;
  padding: 10px 11px;
  border-radius: 12px;
  border: 1px solid var(--kb-line);
  background: var(--kb-wash);
  transition: border-color .15s, background-color .15s, transform .15s;
}
.chapters button span, li button { font: 600 12px/1.4 var(--vp-font-family-mono); color: var(--kb-body); }
.chapters button:is(:hover,[aria-current]) {
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 50%, var(--kb-line));
  background: var(--vp-c-brand-soft);
}
.chapters button:is(:hover,[aria-current]) span, a, li button { color: var(--vp-c-brand-1); }
.kb-film p, li { color: var(--kb-body); font-size: 14px; line-height: 1.72; margin: 0; }
.kb-film [role="alert"] { color: var(--kb-red); margin-bottom: 8px; }
.film-links { margin: 14px 0 0; flex-wrap: wrap; gap: 8px; }
.film-links a {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid var(--kb-line);
  background: var(--kb-wash);
  line-height: 1.5;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: border-color .15s, color .15s;
}
.film-links a:hover { border-color: var(--vp-c-brand-1); text-decoration: none; }
summary { line-height: 1.6; font-size: 14px; font-weight: 620; color: var(--vp-c-brand-1); }
summary:hover, li button:hover { text-decoration: underline; text-underline-offset: 3px; }
details { border-top: 1px solid var(--kb-line); margin: 16px 0 0; padding: 12px 0 0; }
li { display: grid; grid-template-columns: 45px 1fr; align-items: baseline; gap: 10px; margin-block: 10px; }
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
