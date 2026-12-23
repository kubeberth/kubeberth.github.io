<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(defineProps<{ locale: 'zh' | 'en'; compact?: boolean }>(), { compact: false })
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => (en.value ? english : zh)
const docLink = (path: string) => withBase((en.value ? '/en/' : '/') + path)

type TabKey = 'overview' | 'approvals' | 'releases' | 'production' | 'audit'

interface ShowcaseTab {
  key: TabKey
  label: string
  route: string
  caption: string
  docPath: string
  docLabel: string
  alt: string
  icon: string
}

const tabs = computed<ShowcaseTab[]>(() => [
  {
    key: 'overview',
    label: t('工作台', 'Workbench'),
    route: '#/overview',
    caption: t(
      '一眼看清开发 → 测试 → 生产交付进度、待审批事项与最近操作。',
      'Track dev → test → prod delivery progress, pending approvals, and recent activity in one view.'
    ),
    docPath: 'guide/first-deployment',
    docLabel: t('首次部署指南', 'First deployment guide'),
    alt: t('KubeBerth 工作台真实界面：展示开发、测试、生产交付进度与待办审批', 'KubeBerth Workbench showing dev, test, and prod delivery progress and pending approvals'),
    icon: 'M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM3 13h8v8H3v-8Zm10-3h8v11h-8V10Z',
  },
  {
    key: 'approvals',
    label: t('审批中心', 'Approvals'),
    route: '#/approvals',
    caption: t(
      '规则条实时同步集群自动审批上限，支持按「待我处理 / 我提交的」清晰分流。',
      'Live policy banner reflects real cluster limits with clear queues for your reviews and requests.'
    ),
    docPath: 'guide/tri-color-approvals',
    docLabel: t('查看审批规则', 'Approval rules'),
    alt: t('KubeBerth 审批中心真实界面：实时显示自动审批规则和存储卷人工审批卡片', 'KubeBerth Approvals Center showing live policy banner and manual PVC review card'),
    icon: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  },
  {
    key: 'releases',
    label: t('版本发布', 'Releases'),
    route: '#/releases',
    caption: t(
      '固定镜像摘要跨开发、测试、生产晋级，发布前可预览变更并保留既有数据卷。',
      'Promote pinned image digests across dev, test, and prod with diff previews that retain existing PVCs.'
    ),
    docPath: 'guide/releases',
    docLabel: t('了解发布通道', 'Release tracks'),
    alt: t('KubeBerth 版本发布真实界面：三环境发布通道与版本晋级记录', 'KubeBerth Releases view showing three-stage release tracks and promotion history'),
    icon: 'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  },
  {
    key: 'production',
    label: t('生产应用', 'Production'),
    route: '#/production',
    caption: t(
      '生产空间默认禁止 AI 直写，由管理员和运维人工核验、重启、扩缩容或恢复配置。',
      'Production spaces lock direct AI writes so operators control verification, restarts, scaling, and restores.'
    ),
    docPath: 'guide/production',
    docLabel: t('管理生产应用', 'Production operations'),
    alt: t('KubeBerth 生产应用真实界面：受保护生产服务管理与验证视图', 'KubeBerth Production view showing protected service controls and verification'),
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Z',
  },
  {
    key: 'audit',
    label: t('操作审计', 'Audit Log'),
    route: '#/audit',
    caption: t(
      '所有 AI 工具调用、403 越权拦截、审批决定与发布操作均留痕可追溯。',
      'Every AI tool call, 403 guardrail block, approval decision, and release event is fully traceable.'
    ),
    docPath: 'guide/control-scope',
    docLabel: t('了解管控范围', 'Control scope'),
    alt: t('KubeBerth 操作审计真实界面：记录工具调用、403 拦截与审批历史', 'KubeBerth Audit Log showing tool calls, 403 blocks, and approval history'),
    icon: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 9 2 2 4-4',
  },
])

const activeKey = ref<TabKey>('overview')
const activeTab = computed(() => tabs.value.find((item) => item.key === activeKey.value) ?? tabs.value[0])
const imageDialog = ref<HTMLDialogElement>()
const previousOverflow = ref<string>()
let imageOpener: HTMLElement | null = null
let pagePosition = { x: 0, y: 0 }
function enlarge() {
  if (!imageDialog.value || imageDialog.value.open) return
  imageOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null
  pagePosition = { x: window.scrollX, y: window.scrollY }
  previousOverflow.value = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  imageDialog.value.showModal()
  imageDialog.value.querySelector('.kb-image-scroll')?.scrollTo(0, 0)
}
function restoreScroll() {
  if (previousOverflow.value === undefined) return
  document.body.style.overflow = previousOverflow.value
  previousOverflow.value = undefined
  if (imageOpener?.isConnected) imageOpener.focus({ preventScroll: true })
  window.scrollTo({ left: pagePosition.x, top: pagePosition.y, behavior: 'instant' })
}
onBeforeUnmount(restoreScroll)
</script>

<template>
  <div class="kb-showcase" :class="{ 'is-compact': compact }" data-testid="console-showcase">
    <div class="kb-showcase-tabs" role="tablist" :aria-label="t('控制台页面预览', 'Console view preview')">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :data-testid="`showcase-tab-${tab.key}`"
        :aria-selected="activeKey === tab.key"
        :class="{ active: activeKey === tab.key }"
        @click="activeKey = tab.key"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path :d="tab.icon" />
        </svg>
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <div class="kb-browser-frame">
      <div class="kb-browser-bar">
        <div class="kb-window-dots" aria-hidden="true">
          <span class="dot red"></span>
          <span class="dot amber"></span>
          <span class="dot green"></span>
        </div>
        <div class="kb-address-pill" data-testid="showcase-address">
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <rect x="3" y="7" width="10" height="7" rx="1.5" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          <span>console.kubeberth.local/{{ activeTab.route }}</span>
        </div>
        <span class="kb-live-pill">
          <i></i>
          {{ t('k3s 实机界面', 'Real k3s console') }}
        </span>
      </div>

      <button type="button" class="kb-screen-stage" :aria-label="t('放大查看：', 'Enlarge: ') + activeTab.label" @click="enlarge">
        <span class="kb-enlarge-hint">{{ t('放大查看 ↗', 'Enlarge ↗') }}</span>
        <img
          v-for="tab in tabs"
          v-show="activeKey === tab.key"
          :key="tab.key"
          :src="withBase(`/media/console/${tab.key}.webp`)"
          :alt="tab.alt"
          width="1440"
          height="860"
          :loading="tab.key === 'overview' ? 'eager' : 'lazy'"
          decoding="async"
          class="kb-screen-img"
        />
      </button>

      <div class="kb-showcase-caption">
        <p data-testid="showcase-caption">{{ activeTab.caption }}</p>
        <a :href="docLink(activeTab.docPath)">{{ activeTab.docLabel }} →</a>
      </div>
    </div>
    <Teleport to="body">
      <dialog ref="imageDialog" class="kb-image-dialog" :aria-label="t('控制台原图', 'Console image at full size')" @close="restoreScroll" @click="($event.target === imageDialog) && imageDialog?.close()">
        <div class="kb-image-tools">
          <p>{{ activeTab.label }} · {{ t('可横向和纵向滚动查看细节', 'Scroll horizontally and vertically for detail') }}</p>
          <button type="button" autofocus @click="imageDialog?.close()">{{ t('关闭', 'Close') }} <span aria-hidden="true">×</span></button>
        </div>
        <div class="kb-image-scroll" tabindex="0" :aria-label="t('原图，可用方向键或滑动查看', 'Full-size image. Use arrow keys or swipe to explore')">
          <img :src="withBase(`/media/console/${activeTab.key}.webp`)" :alt="activeTab.alt" width="1440" height="860">
        </div>
      </dialog>
    </Teleport>
  </div>
</template>

<style scoped>
.kb-showcase {
  width: 100%;
  display: grid;
  gap: 16px;
}

.kb-showcase-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  padding: 5px;
  margin-inline: auto;
  border-radius: 14px;
  background: var(--kb-wash);
  border: 1px solid var(--kb-line);
}

.kb-showcase-tabs button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--kb-body);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color .18s, color .18s, border-color .18s, box-shadow .18s;
}

.kb-showcase-tabs button:hover {
  color: var(--kb-ink);
  background: color-mix(in srgb, var(--vp-c-bg) 65%, transparent);
}

.kb-showcase-tabs button.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 24%, var(--kb-line));
  box-shadow: 0 2px 10px -4px rgba(15, 23, 42, .16);
}

.kb-browser-frame {
  position: relative;
  border-radius: 18px;
  border: 1px solid var(--kb-line);
  background: var(--vp-c-bg);
  overflow: hidden;
  box-shadow:
    0 32px 80px -36px rgba(45, 38, 160, .28),
    0 12px 30px -18px rgba(15, 23, 42, .18);
}

.dark .kb-browser-frame {
  border-color: #343d5e;
  box-shadow:
    0 36px 90px -34px rgba(0, 0, 0, .72),
    0 0 0 1px rgba(136, 143, 254, .12);
}

.kb-browser-bar {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 11px 16px;
  background: var(--kb-wash);
  border-bottom: 1px solid var(--kb-line);
}

.kb-window-dots {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.kb-window-dots .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.kb-window-dots .red { background: #ff5f57; opacity: .82; }
.kb-window-dots .amber { background: #febc2e; opacity: .82; }
.kb-window-dots .green { background: #28c840; opacity: .82; }

.kb-address-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  max-width: 380px;
  width: 100%;
  margin-inline: auto;
  padding: 4px 12px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  border: 1px solid var(--kb-line);
  color: var(--kb-body);
  font: 500 12px/1.3 var(--vp-font-family-mono);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kb-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 650;
  color: var(--kb-green);
  background: color-mix(in srgb, var(--kb-green) 11%, transparent);
  white-space: nowrap;
}

.kb-live-pill i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  display: inline-block;
}

.kb-screen-stage {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  cursor: zoom-in;
  background: #f8fafc;
  aspect-ratio: 1440 / 860;
  overflow: hidden;
}

.dark .kb-screen-stage { background: #0f172a; }

.kb-screen-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top left;
}

.kb-showcase-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 18px;
  background: var(--vp-c-bg);
  border-top: 1px solid var(--kb-line);
}

.kb-showcase-caption p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--kb-body);
}

.kb-showcase-caption a {
  flex-shrink: 0;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  white-space: nowrap;
}

.kb-showcase-caption a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 720px) {
  .kb-showcase-tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .kb-showcase-tabs button { min-width: 0; justify-content: center; gap: 4px; padding: 0 4px; font-size: 12px; }
  .kb-showcase-tabs button svg { width: 14px; height: 14px; flex-shrink: 0; }
  .kb-browser-bar { grid-template-columns: auto minmax(0, 1fr); }
  .kb-live-pill { display: none; }
  .kb-address-pill { font-size: 11px; justify-content: flex-start; }
  .kb-showcase-caption { flex-direction: column; align-items: flex-start; gap: 6px; padding: 12px 14px; }
}

@media (max-width: 359px) { .kb-showcase-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

@media (prefers-reduced-motion: reduce) {
  .kb-showcase-tabs button { transition: none; }
}
</style>

<style scoped>
.kb-screen-stage:focus-visible, .kb-image-dialog :is(button, .kb-image-scroll):focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: -3px;
}
.kb-enlarge-hint {
  position: absolute;
  z-index: 1;
  right: 12px;
  bottom: 12px;
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid var(--kb-line);
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 650;
  box-shadow: 0 2px 10px #0002;
}
.kb-image-dialog {
  width: min(1500px, 96vw);
  max-width: 96vw;
  max-height: 92dvh;
  margin: auto;
  padding: 0;
  border: 1px solid var(--kb-line);
  border-radius: 14px;
  background: var(--vp-c-bg);
  color: var(--kb-ink);
  overflow: hidden;
  box-shadow: 0 20px 80px #0006;
}
.kb-image-dialog[open] { display: flex; flex-direction: column; }
.kb-image-dialog::backdrop { background: #020617c9; }
.kb-image-tools { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 16px; border-bottom: 1px solid var(--kb-line); }
.kb-image-tools p { margin: 0; color: var(--kb-body); font-size: 14px; line-height: 1.5; }
.kb-image-tools button { flex-shrink: 0; min-height: 40px; padding: 0 14px; border: 1px solid var(--kb-line); border-radius: 8px; color: var(--kb-ink); cursor: pointer; }
.kb-image-scroll { overflow: auto; overscroll-behavior: contain; min-height: 0; }
.kb-image-scroll img { display: block; width: 1440px; height: 860px; max-width: none; }
</style>
