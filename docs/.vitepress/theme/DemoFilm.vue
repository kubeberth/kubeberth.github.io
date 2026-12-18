<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { withBase } from 'vitepress'
import { demoFilm } from './demoFilm'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => en.value ? english : zh
const failed = ref(false)
const started = ref(false)
const player = ref<HTMLVideoElement>()
const preferredCaption = computed(() => demoFilm.captions.find(track => track.language === (en.value ? 'en' : 'zh-CN')) ?? demoFilm.captions[0])
async function startPlayback() {
  failed.value = false
  started.value = true
  await nextTick()
  try { await player.value?.play() } catch { failed.value = true }
}
const page = (slug: string) => withBase(`${en.value ? '/en' : ''}/${slug}`)
</script>

<template>
  <section v-if="demoFilm.ready" id="demo-film" class="kb-film" aria-labelledby="demo-film-title">
    <h2 id="demo-film-title">{{ t('从部署到审计，跟踪一次 AI 交付', 'Follow an AI delivery from deployment to audit') }}</h2>
    <p id="demo-film-description">{{ t('查看应用部署在哪个空间、申请由谁批准，以及应用运行后的资源用量和操作记录。演示中的操作通过 KubeBerth 受控接口发起。', 'See where an application is deployed, who approves its requests, and its resource usage and operation history. Operations in the recording are initiated through KubeBerth’s controlled API.') }}</p>
    <div v-if="!started" class="kb-film-cover">
      <img :src="withBase(demoFilm.poster)" :alt="t('KubeBerth 操作演示封面', 'KubeBerth demo cover')" loading="lazy" decoding="async" width="1920" height="1080">
      <button type="button" @click="startPlayback">{{ t('播放演示', 'Play demo') }} <span aria-hidden="true">▷</span></button>
    </div>
    <video v-else ref="player" controls playsinline preload="none" :poster="withBase(demoFilm.poster)" :aria-label="t('KubeBerth 操作演示短片', 'KubeBerth product demo video')" aria-describedby="demo-film-description" @error="failed = true">
      <source :src="withBase(demoFilm.source)" type="video/mp4" @error="failed = true">
      <track v-for="track in demoFilm.captions" :key="track.language" kind="captions" :src="withBase(track.src)" :srclang="track.language" :label="track.label" :default="track.language === (en ? 'en' : 'zh-CN')">
      {{ t('浏览器无法播放此短片，请使用下方备用链接。', 'Your browser cannot play this video. Use the fallback link below.') }}
    </video>
    <ol v-if="demoFilm.steps.length" class="kb-film-steps" :aria-label="t('演示步骤与操作路径', 'Demo steps and navigation paths')">
      <li v-for="(step, index) in demoFilm.steps" :key="index">
        <strong>{{ en ? step.titleEn : step.titleZh }}</strong>
        <p>{{ en ? step.pathEn : step.pathZh }}</p>
      </li>
    </ol>
    <p v-if="failed" role="status">{{ t('暂时无法播放，请试试下方的视频直链。', 'Unable to play the video. Try the direct link below.') }}</p>
    <div class="kb-film-links">
      <a :href="withBase(demoFilm.source)">{{ t('打开视频文件', 'Open video file') }}</a>
      <a :href="withBase(preferredCaption.src)">{{ t('查看字幕', 'Read captions') }}</a>
      <a :href="page('experience#walkthrough')">{{ t('互动体验', 'Interactive walkthrough') }}</a>
      <a :href="page('guide/quickstart')">{{ t('安装试用', 'Install and try') }}</a>
      <a :href="page('guide/control-scope')">{{ t('了解支持的操作', 'Supported operations') }}</a>
    </div>
  </section>
</template>

<style scoped>
.kb-film { margin-block: 28px; scroll-margin-top: 100px; }
.kb-film h2 { margin-top: 0; }
.kb-film p { color: var(--vp-c-text-2); line-height: 1.7; }
.kb-film-cover { position: relative; }
.kb-film-cover img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: contain; border-radius: 12px; background: var(--vp-c-bg-alt); }
.kb-film-cover button { position: absolute; inset: 0; margin: auto; width: max-content; height: 48px; padding: 0 24px; border-radius: 24px; color: white; background: #4138bc; font-weight: 600; cursor: pointer; }
.kb-film-cover button:focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 4px; }
.kb-film video { display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; background: var(--vp-c-bg-alt); object-fit: contain; }
.kb-film-steps { padding-left: 24px; margin-top: 16px; }
.kb-film-steps li { margin-block: 12px; }
.kb-film-steps p { margin: 4px 0 0; overflow-wrap: anywhere; }
.kb-film-links { display: flex; flex-wrap: wrap; gap: 10px 20px; margin-top: 14px; }
.kb-film-links a { color: var(--vp-c-brand-1); text-decoration: underline; text-underline-offset: 3px; }
.kb-film-links a:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 4px; }
</style>
