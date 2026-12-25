<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(defineProps<{ locale: 'zh' | 'en'; compact?: boolean }>(), { compact: false })
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => (en.value ? english : zh)
const docLink = (path: string) => withBase((en.value ? '/en/' : '/') + path)

type TabKey = 'overview' | 'lead' | 'aikit' | 'spaces' | 'releases' | 'audit'

interface ShowcaseTab {
  key: TabKey
  label: string
  badge: string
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
    label: t('全局指挥台', 'Admin Deck'),
    badge: t('闭环态势', 'Closed-Loop'),
    route: '#/overview',
    caption: t(
      '平台管理员视角：一屏掌控四段 AI 交付闭环态势、多团队双层资源预算水位预警与近 24h AI 护栏 403 实时拦截墙。',
      'Platform Admin cockpit unifying 4-stage AI delivery telemetry, multi-team two-tier budget alerts, and a live 24h AI 403 guardrail intercept wall.'
    ),
    docPath: 'guide/first-deployment',
    docLabel: t('首次部署指南', 'First deployment guide'),
    alt: t('KubeBerth 全局指挥工作台实景：四段 AI 交付闭环态势、多团队双层预算矩阵与 403 实时拦截墙', 'KubeBerth Admin Cockpit showing 4-stage AI delivery telemetry, multi-team budget matrix, and 403 guardrail wall'),
    icon: 'M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM3 13h8v8H3v-8Zm10-3h8v11h-8V10Z',
  },
  {
    key: 'lead',
    label: t('团队负责人', 'Team Lead'),
    badge: t('分角色视角', 'Role-Aware'),
    route: '#/overview?role=lead',
    caption: t(
      '业务负责人专属指挥台：聚焦本团队 CPU/内存/存储/Pod 配额余量、三环境版本晋级流水线、团队 AI 武器库与成员实名授权。',
      'Team Lead launchpad tailored to team quota headroom, 3-stage release promotion pipelines, team AI Kit standards, and active member grants.'
    ),
    docPath: 'guide/ai-workflow',
    docLabel: t('了解团队与 AI 协作流', 'Team & AI workflow'),
    alt: t('KubeBerth 团队负责人指挥台实景：聚焦团队配额余量、版本晋级流水线与成员 AI 接入包', 'KubeBerth Team Lead cockpit showing team quota headroom, release promotion pipeline, and active AI grants'),
    icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  },
  {
    key: 'aikit',
    label: t('Skill 与 MCP', 'Skills & MCP'),
    badge: t('统一接入包', 'AI Kit'),
    route: '#/teams/aikit',
    caption: t(
      '按团队统一装配内置与自定义规范 Skill 及受控 MCP 目录，随 AI 接入包或 kubeberth sync 自动同步，规则与凭据严格分离。',
      'Curate built-in and team Skills plus governed MCP catalogs per team, delivered via Access Packs or kubeberth sync with zero plaintext credentials.'
    ),
    docPath: 'guide/ai-kit',
    docLabel: t('了解团队 AI 接入包', 'Team AI Kit guide'),
    alt: t('KubeBerth 团队 Skill 市场与 MCP 目录界面：按团队装配基础规范并自动随接入包下发', 'KubeBerth Team Skill Market & MCP Catalog curating team standards for every Access Pack'),
    icon: 'M12 3l2.2 4.5L19 8.2l-3.5 3.4.8 4.9L12 14.2 7.7 16.5l.8-4.9L5 8.2l4.8-.7L12 3Z',
  },
  {
    key: 'spaces',
    label: t('空间与拓扑', 'Spaces'),
    badge: t('15 类资源', '15 Kinds'),
    route: '#/spaces',
    caption: t(
      '一屏纳管 15 类 K8s 运维资源（工作负载、网络、存储、密钥盲引、HPA/PDB）与 12+ 微服务零交叉调用拓扑。',
      'Manage 15 Kubernetes resource kinds (workloads, networking, storage, blind-ref secrets, HPA/PDB) alongside a zero-crossing microservice topology.'
    ),
    docPath: 'guide/admin-handbook',
    docLabel: t('查看空间与运维能力', 'Space & ops handbook'),
    alt: t('KubeBerth 项目空间与 12 微服务应用拓扑实景：展示入口、服务、工作负载与密钥盲引关系', 'KubeBerth Project Space detail and 12-microservice application topology from ingress to workloads and Secret Vault'),
    icon: 'M4 6h5v4H4V6Zm11-2h5v4h-5V4Zm0 10h5v4h-5v-4ZM9 8h3a2 2 0 0 1 2 2v6h1M12 10V6h3',
  },
  {
    key: 'releases',
    label: t('版本发布', 'Releases'),
    badge: t('12 类快照', '12-Kind'),
    route: '#/releases',
    caption: t(
      '锁定 12 类资源不可变快照，沿开发 → 测试验收 → 生产审批可控晋级，支持变更 Diff、实时滚动监控与一键回滚。',
      'Promote 12-kind immutable snapshots across dev → test sign-off → prod approval with manifest diff, live rollout tracking, and rollback.'
    ),
    docPath: 'guide/releases',
    docLabel: t('了解发布通道', 'Release tracks'),
    alt: t('KubeBerth 版本发布实景：12 微服务三环境发布通道、生产保护锁与回滚记录', 'KubeBerth Releases view showing 12-microservice three-stage release tracks, production lock, and rollback'),
    icon: 'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  },
  {
    key: 'audit',
    label: t('操作审计', 'Audit'),
    badge: t('403 全留痕', '403 Trail'),
    route: '#/audit',
    caption: t(
      '所有 AI-kubectl 403 越权拦截、MCP 工具调用、审批决定与控制台运维操作全链路留痕，支持按任务号与凭据溯源。',
      'Every AI-kubectl 403 block, MCP tool call, approval decision, and console action is recorded with credential and task-ID traceability.'
    ),
    docPath: 'guide/control-scope',
    docLabel: t('了解管控范围', 'Control scope'),
    alt: t('KubeBerth 操作审计实景：清晰区分 AI-kubectl 护栏拦截、审批决定与控制台运维操作', 'KubeBerth Audit Log highlighting AI-kubectl 403 blocks, approvals, and console operations'),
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
        <span class="tab-label">{{ tab.label }}</span>
        <span class="tab-micro">{{ tab.badge }}</span>
      </button>
    </div>

    <div class="kb-frame-aura">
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
            {{ t('实机控制台界面', 'Real console UI') }}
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
          <div class="caption-left">
            <span class="caption-badge">{{ activeTab.badge }}</span>
            <p data-testid="showcase-caption">{{ activeTab.caption }}</p>
          </div>
          <a :href="docLink(activeTab.docPath)">{{ activeTab.docLabel }} →</a>
        </div>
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
  gap: 18px;
}

.kb-showcase-tabs {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  padding: 5px;
  margin-inline: auto;
  max-width: 100%;
  border-radius: 14px;
  background: color-mix(in srgb, var(--kb-wash) 88%, var(--vp-c-bg));
  border: 1px solid var(--kb-line);
  box-shadow: 0 4px 16px -10px rgba(15, 23, 42, .12);
}

.kb-showcase-tabs button {
  display: inline-flex;
  align-items: center;
  gap: 5.5px;
  min-height: 38px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--kb-body);
  font-size: 13px;
  font-weight: 620;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .18s, color .18s, border-color .18s, box-shadow .18s;
}

.tab-micro {
  font-size: 10.5px;
  font-weight: 600;
  padding: 1.5px 6px;
  border-radius: 999px;
  color: var(--kb-body);
  background: color-mix(in srgb, var(--kb-line) 55%, transparent);
}

.kb-showcase-tabs button:hover {
  color: var(--kb-ink);
  background: color-mix(in srgb, var(--vp-c-bg) 70%, transparent);
}

.kb-showcase-tabs button.active {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 28%, var(--kb-line));
  box-shadow: 0 3px 12px -4px rgba(79, 70, 229, .24);
}
.kb-showcase-tabs button.active .tab-micro {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.kb-frame-aura {
  position: relative;
  padding: 1px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(79, 70, 229, .34), rgba(8, 145, 178, .22) 48%, rgba(148, 163, 184, .22));
  box-shadow:
    0 40px 90px -36px rgba(45, 38, 160, .30),
    0 14px 34px -18px rgba(15, 23, 42, .16);
}
.dark .kb-frame-aura {
  background: linear-gradient(135deg, rgba(129, 140, 248, .42), rgba(34, 211, 238, .24) 48%, rgba(51, 65, 85, .4));
  box-shadow:
    0 44px 100px -32px rgba(0, 0, 0, .82),
    0 0 0 1px rgba(136, 143, 254, .12);
}

.kb-browser-frame {
  position: relative;
  border-radius: 19px;
  background: var(--vp-c-bg);
  overflow: hidden;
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
.kb-window-dots .red { background: #ff5f57; opacity: .88; }
.kb-window-dots .amber { background: #febc2e; opacity: .88; }
.kb-window-dots .green { background: #28c840; opacity: .88; }

.kb-address-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  max-width: 390px;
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
  padding: 14px 18px;
  background: var(--vp-c-bg);
  border-top: 1px solid var(--kb-line);
}

.caption-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.caption-badge {
  flex-shrink: 0;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 680;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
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

@media (max-width: 960px) {
  .tab-micro { display: none; }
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
  .kb-showcase-caption { flex-direction: column; align-items: flex-start; gap: 8px; padding: 12px 14px; }
  .caption-left { flex-direction: column; align-items: flex-start; gap: 6px; }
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
  background: color-mix(in srgb, var(--vp-c-bg) 92%, transparent);
  backdrop-filter: blur(8px);
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 650;
  box-shadow: 0 4px 14px rgba(15, 23, 42, .14);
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
