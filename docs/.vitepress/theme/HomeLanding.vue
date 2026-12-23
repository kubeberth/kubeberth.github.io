<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import ConsoleShowcase from './ConsoleShowcase.vue'
import ExperienceSandbox from './ExperienceSandbox.vue'
import { cutLength } from './demoFilm'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => (en.value ? english : zh)
const link = (path: string) => withBase((en.value ? '/en/' : '/') + path)

const installSrc = ref<'global' | 'cn'>('global')
const installCommands = {
  global: 'curl -fsSL https://kubeberth.github.io/install.sh | bash',
  cn: 'curl -fsSL https://cnb.cool/kubeberth/releases/-/releases/download/v0.1.0-beta.3/install.sh | KUBEBERTH_RELEASE_BASE=https://cnb.cool/kubeberth/releases/-/releases/download KUBEBERTH_VERSION=v0.1.0-beta.3 sh',
}
const installCmd = computed(() => installCommands[installSrc.value])
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

async function copyInstall() {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(installCmd.value)
    } else if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea')
      ta.value = installCmd.value
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 2200)
  } catch {
    copied.value = false
  }
}

const ecosystem = computed(() => [
  { name: 'Cursor', icon: 'M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 2.3L18.7 8 12 11.7 5.3 8 12 4.3ZM5 9.6l6 3.3v6.5l-6-3.3V9.6Zm14 0v6.5l-6 3.3v-6.5l6-3.3Z' },
  { name: 'Claude Code', icon: 'M8 9 4 12l4 3m8-6 4 3-4 3m-5 4 2-14' },
  { name: 'Codex', icon: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 4 3 3-3 3m5 0h5' },
  { name: 'Kubernetes / k3s', icon: 'M12 2 4 6.5v9L12 20l8-4.5v-9L12 2Zm0 4 4 2.3v4.4L12 15l-4-2.3V8.3L12 6Z' },
  { name: 'Helm', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3v12M6 12h12m-9.9-4.2 8.4 8.4m0-8.4-8.4 8.4' },
  { name: 'MCP & OpenAPI', icon: 'M9 3v4m6-4v4M7 7h10v3a5 5 0 0 1-10 0V7Zm5 8v6' },
])

const risks = computed(() => [
  t('拿着 cluster-admin 权限，一句提示词就可能误删或改坏生产环境', 'With cluster-admin access, a single prompt can break or delete production'),
  t('绕过审批直建大额 PVC、NodePort 或公网入口，资源和暴露失控', 'Direct large PVCs, NodePorts, or public routes leave capacity and exposure unchecked'),
  t('Secret 明文直接进入 AI 对话上下文与工具日志，存在泄露风险', 'Plaintext Secret values leak straight into AI context windows and tool logs'),
  t('团队共用一份 kubeconfig，出事后无法分辨是哪位成员或哪次任务干的', 'Shared kubeconfigs hide which member or agent task ran a risky action'),
])

const safeguards = computed(() => [
  t('按成员与项目空间发放隔离授权，生产空间默认开启写入保护锁', 'Scoped grants per member and space, with write protection locked on production'),
  t('越权操作被代理实时返回 403 与申请路径，高危变更走人工审批', 'Guardrail proxy returns 403 with a formal request path; risky changes need approval'),
  t('密钥保险箱只向 AI 暴露引用名，注入真实值同时对日志自动脱敏', 'Secret Vault exposes key names only while masking secret values in logs'),
  t('每次调用、拦截、审批与发布绑定任务编号，全链路可审计追溯', 'Every tool call, 403 block, approval, and release is linked to a traceable task ID'),
])

const quicksteps = computed(() => [
  {
    num: '01',
    title: t('一行命令启动控制面', 'Start with one command'),
    desc: t('单二进制自带内嵌控制台与数据库，支持 Linux / macOS 一键安装。', 'Single binary with embedded UI and storage. Install on Linux or macOS in seconds.'),
  },
  {
    num: '02',
    title: t('接入集群并设置护栏', 'Connect cluster & rules'),
    desc: t('绑定现有 Kubernetes 或 k3s 集群，定义自动审批上限与受保护生产空间。', 'Attach Kubernetes or k3s, set auto-approval caps, and mark protected production spaces.'),
  },
  {
    num: '03',
    title: t('领空间并接入 AI 工具', 'Claim space & connect AI'),
    desc: t('开发者自助领取受控开发空间，把接入包填入 Cursor、Claude Code 或 Codex。', 'Developers claim isolated dev spaces and connect Cursor, Claude Code, or Codex.'),
  },
])

const roleCards = computed(() => [
  {
    title: t('管理员与运维', 'Admins & Operators'),
    desc: t('配置集群策略、审批生产发布并控制受保护空间变更。', 'Configure policies, approve releases, and control production operations.'),
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Z',
    links: [
      { label: t('管理员配置手册', 'Administrator setup'), path: 'guide/admin-handbook' },
      { label: t('管理生产应用', 'Production operations'), path: 'guide/production' },
      { label: t('管控范围与验证', 'Control scope & checks'), path: 'guide/control-scope' },
    ],
  },
  {
    title: t('开发者与 AI Agent', 'Developers & Agents'),
    desc: t('在授权开发空间内快速部署、自测并按规则提交资源申请。', 'Deploy, self-test, and submit formal requests inside scoped dev spaces.'),
    icon: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 4 3 3-3 3m5 0h5',
    links: [
      { label: t('接入 AI Agent', 'Connect an AI agent'), path: 'guide/ai-workflow' },
      { label: t('护栏与 403 处理', 'Guardrails & 403s'), path: 'guide/guardrail-proxy' },
      { label: t('密钥与日志脱敏', 'Secrets & log masking'), path: 'guide/secret-vault' },
    ],
  },
  {
    title: t('集成与扩展', 'Integrations & Extensions'),
    desc: t('通过标准 MCP / OpenAPI 集成工具，或用开放 Helm 源扩展平台能力。', 'Integrate via MCP/OpenAPI or extend the console with open Helm plugin sources.'),
    icon: 'M12 3v6m0 6v6M3 12h6m6 0h6M5.6 5.6l4.2 4.2m4.4 4.4 4.2 4.2m0-12.8-4.2 4.2m-4.4 4.4-4.2 4.2',
    links: [
      { label: 'OpenAPI & MCP', path: 'reference/openapi-mcp' },
      { label: t('集群组件与插件中心', 'Plugins & components'), path: 'guide/plugins' },
      { label: t('团队试点手册', 'Team pilot guide'), path: 'guide/pilot' },
    ],
  },
])
</script>

<template>
  <main class="kb-home" :class="{ 'kb-english': en }">
    <!-- ================= HERO ================= -->
    <div class="kb-intro">
      <div class="kb-hero-bg" aria-hidden="true"></div>
      <section class="kb-width kb-hero">
        <a class="kb-release-pill" :href="link('guide/changelog#beta-3')">
          <span class="pill-dot" aria-hidden="true"></span>
          <span>{{ t('Apache 2.0 开源 · v0.1.0-beta.3', 'Open Source · Apache 2.0 · v0.1.0-beta.3') }}</span>
          <span class="pill-arrow" aria-hidden="true">→</span>
        </a>

        <h1 class="kb-hero-title">
          <span class="kb-title-intro">{{ t('管控 AI 向 Kubernetes', 'Govern AI deployments') }}</span>
          <span class="kb-title-focus">{{ t('部署应用的全过程', 'to Kubernetes, end to end') }}</span>
        </h1>

        <p class="kb-hero-lead">
          <template v-if="!en">
            <span>开发者用 Cursor、Claude Code 或 Codex 部署应用。</span>
            <span>管理员可限定部署环境、审批敏感变更，并按任务追溯操作。</span>
          </template>
          <template v-else>Developers deploy with Cursor, Claude Code, or Codex. Admins set environment boundaries, approve sensitive changes, and review each task’s activity.</template>
        </p>

        <div class="kb-actions">
          <a class="kb-button kb-primary" href="#demo">
            {{ t('在线试一遍护栏', 'Try the guardrails') }}
            <span aria-hidden="true">↓</span>
          </a>
          <a class="kb-button" :href="link('experience#demo-film')">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 .7 6 2L17 9 Q18.2 10 17 11L6 18 Q4 19.3 4 17Z"/></svg>
            {{ t('观看实机演示', 'Watch demo') }} · {{ cutLength(locale) }}
          </a>
          <a class="kb-button kb-ghost" href="#install">{{ t('安装 KubeBerth', 'Install KubeBerth') }} ↓</a>
        </div>

        <div class="kb-hero-showcase">
          <ConsoleShowcase :locale="locale" />
        </div>
      </section>
    </div>

    <div class="kb-width">
      <!-- ================= COMPARISON ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('核心价值对比', 'Why KubeBerth') }}</p>
          <h2>{{ t('为什么不直接把 kubeconfig 交给 AI？', 'Why not hand raw kubeconfig to an AI agent?') }}</h2>
          <p>{{ t('AI 编程工具部署效率很高，但在共享集群里缺少边界与审批机制，一次幻觉就可能波及线上服务。', 'AI agents move fast, but without namespace boundaries and human gates one mistake can impact shared or production workloads.') }}</p>
        </div>

        <div class="kb-compare-grid">
          <article class="kb-compare-card is-risk">
            <header>
              <span class="badge-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </span>
              <div>
                <h3>{{ t('直接给 kubeconfig 的风险', 'Raw kubeconfig risk') }}</h3>
                <small>{{ t('高权限直连 · 缺乏审批与追溯', 'Broad access · No approval or trail') }}</small>
              </div>
            </header>
            <ul>
              <li v-for="(item, idx) in risks" :key="idx">
                <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 8 8m0-8-8 8" /></svg>
                <span>{{ item }}</span>
              </li>
            </ul>
          </article>

          <article class="kb-compare-card is-safe">
            <header>
              <span class="badge-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7" /></svg>
              </span>
              <div>
                <h3>{{ t('接入 KubeBerth 护栏之后', 'With KubeBerth guardrails') }}</h3>
                <small>{{ t('空间隔离 · 审批拍板 · 任务级审计', 'Scoped access · Human gates · Full audit') }}</small>
              </div>
            </header>
            <ul>
              <li v-for="(item, idx) in safeguards" :key="idx">
                <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>
                <span>{{ item }}</span>
              </li>
            </ul>
          </article>
        </div>
      </section>

      <!-- ================= BENTO GRID ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('平台核心能力', 'Platform Capabilities') }}</p>
          <h2>{{ t('把授权、护栏、交付与审计串成一条闭环', 'Guardrails, approvals, releases, and audit in one platform') }}</h2>
          <p>{{ t('不是简单的 K8s 面板，而是专为 AI 协作开发场景设计的控制面与交付护栏。', 'Purpose-built control plane for teams adopting AI coding agents on shared Kubernetes clusters.') }}</p>
        </div>

        <div class="kb-bento">
          <!-- Card 1: Span 4 — Guardrail Proxy -->
          <a class="kb-bento-card span-4" :href="link('guide/guardrail-proxy')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('护栏代理', 'Guardrail Proxy') }}</span>
              <h3>{{ t('越权请求实时返回 403', 'Block unsafe calls with 403 in real time') }}</h3>
              <p>{{ t('所有经 KubeBerth 代理的请求均校验空间范围、写入锁与资源策略，越权时返回可执行的正式申请指引。', 'Every proxied call validates namespace scope, prod locks, and resource policy, returning actionable request guidance when denied.') }}</p>
            </div>
            <div class="mini-terminal" aria-hidden="true">
              <div class="term-bar"><span></span><span></span><span></span><small>guardrail-proxy</small></div>
              <div class="term-line"><span class="cmd">$ kubectl apply -n kb-order-prod -f deploy.yaml</span></div>
              <div class="term-line"><span class="code-bad">403</span><span class="msg">{{ t('拒绝：生产空间已锁定，禁止工具直写', 'Denied: production space locked') }}</span></div>
              <div class="term-line"><span class="cmd">$ kubectl apply -f pvc-20gi.yaml</span></div>
              <div class="term-line"><span class="code-bad">403</span><span class="msg">{{ t('超出自动审批上限，请调用 request_storage', 'Exceeds cap — use request_storage') }}</span></div>
              <div class="term-line"><span class="code-ok">200</span><span class="msg">{{ t('kb-order-dev 部署与 port-forward 已放行', 'kb-order-dev deploy & port-forward allowed') }}</span></div>
            </div>
          </a>

          <!-- Card 2: Span 2 — Tri-color approvals -->
          <a class="kb-bento-card span-2" :href="link('guide/tri-color-approvals')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('审批中心', 'Approvals') }}</span>
              <h3>{{ t('动态三色审批策略', 'Dynamic tri-color rules') }}</h3>
              <p>{{ t('随集群策略实时切换，支持小额自动放行与人工审批无缝配合。', 'Reflects real cluster policy for auto-approved vs. manual review.') }}</p>
            </div>
            <div class="mini-traffic" aria-hidden="true">
              <div class="traffic-row green"><i></i><span>{{ t('绿灯 · 小额存储按上限放行', 'Green · Small PVC auto-allowed') }}</span></div>
              <div class="traffic-row amber"><i></i><span>{{ t('黄灯 · 开发临时路由限时开放', 'Amber · Dev preview route leased') }}</span></div>
              <div class="traffic-row red"><i></i><span>{{ t('红灯 · 大存储与生产人工核准', 'Red · Large PVC & prod reviewed') }}</span></div>
            </div>
          </a>

          <!-- Card 3: Span 2 — Secret Vault -->
          <a class="kb-bento-card span-2" :href="link('guide/secret-vault')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('密钥保险箱', 'Secret Vault') }}</span>
              <h3>{{ t('盲引用 · 零明文', 'Blind ref · No plaintext') }}</h3>
              <p>{{ t('AI 只看到密钥字段名，运行时由控制面安全注入并在日志里自动脱敏。', 'Agents only see key names; real values stay injected and masked.') }}</p>
            </div>
            <div class="mini-vault" aria-hidden="true">
              <div class="vault-chip">
                <small>{{ t('AI 可见', 'Agent sees') }}</small>
                <code>secretRef: order-db / PASSWORD</code>
              </div>
              <div class="vault-chip masked">
                <small>{{ t('日志输出', 'Log output') }}</small>
                <code>DB_PASSWORD=••••••••••••</code>
              </div>
            </div>
          </a>

          <!-- Card 4: Span 4 — Release Tracks -->
          <a class="kb-bento-card span-4" :href="link('guide/releases')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('版本发布', 'Release Tracks') }}</span>
              <h3>{{ t('开发 → 测试 → 生产受控晋级', 'Controlled dev → test → prod promotion') }}</h3>
              <p>{{ t('锁定镜像摘要防止构建漂移。发布 Diff 明确标出新增、变更与保留资源，既有生产数据卷默认保留不动。', 'Pin image digests to prevent drift. Diff previews mark retained PVCs so reviewers know data stays untouched.') }}</p>
            </div>
            <div class="mini-pipeline" aria-hidden="true">
              <div class="pipe-node">
                <strong>{{ t('开发空间', 'Dev') }}</strong>
                <span>kb-order-dev</span>
                <em>sha256:8f4c...</em>
              </div>
              <span class="pipe-arrow">→</span>
              <div class="pipe-node active">
                <strong>{{ t('测试验收', 'Test QA') }}</strong>
                <span>kb-order-test</span>
                <em>{{ t('待 QA 确认', 'QA sign-off') }}</em>
              </div>
              <span class="pipe-arrow">→</span>
              <div class="pipe-node prod">
                <strong>{{ t('生产审批', 'Prod') }}</strong>
                <span>kb-order-prod</span>
                <em>{{ t('保留既有 PVC', 'PVC retained') }}</em>
              </div>
            </div>
          </a>

          <!-- Card 5: Span 3 — Role Workbench -->
          <a class="kb-bento-card span-3" :href="link('guide/pilot')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('角色协作', 'Role Handoffs') }}</span>
              <h3>{{ t('每个人打开就能看到自己的待办', 'Tailored workspace for every team role') }}</h3>
              <p>{{ t('开发、测试、负责人、运维各司其职，交接不再依赖群消息。', 'Clear ownership across devs, QA, leads, and operators without chat handoffs.') }}</p>
            </div>
            <div class="mini-roles" aria-hidden="true">
              <span>{{ t('开发者 · 领空间接 AI', 'Dev · Claim space') }}</span>
              <span>{{ t('测试 · 待验收门户', 'QA · Review portal') }}</span>
              <span>{{ t('负责人 · 发起发布', 'Lead · Request release') }}</span>
              <span>{{ t('运维 · 审批与恢复', 'Ops · Approve & operate') }}</span>
            </div>
          </a>

          <!-- Card 6: Span 3 — Single Binary + Plugins -->
          <a class="kb-bento-card span-3" :href="link('guide/plugins')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('轻量架构', 'Lightweight') }}</span>
              <h3>{{ t('单二进制部署，插件与底座解耦', 'Single binary with open plugin ecosystem') }}</h3>
              <p>{{ t('无需先部署一堆依赖组件即可跑起来；通过标准 Helm 源灵活接入插件和网关组件。', 'Run with zero external DB setup; extend with cluster components and open Helm plugin sources.') }}</p>
            </div>
            <div class="mini-pills" aria-hidden="true">
              <span>{{ t('单二进制 · SQLite 内嵌', 'Single binary') }}</span>
              <span>{{ t('支持 Linux / macOS', 'Linux & macOS') }}</span>
              <span>{{ t('开放 Helm 插件源', 'Open Helm sources') }}</span>
              <span>{{ t('MCP / OpenAPI 标准', 'MCP & OpenAPI') }}</span>
            </div>
          </a>
        </div>
      </section>

      <!-- ================= INTERACTIVE DEMO ================= -->
      <ExperienceSandbox id="demo" :locale="locale" mode="release" />

      <!-- ================= QUICKSTART + ROLE ENTRY ================= -->
      <section id="install" class="kb-band kb-onboarding">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('快速上手', 'Get Started') }}</p>
          <h2>{{ t('三步跑通第一个受控应用', 'Launch your first governed app in 3 steps') }}</h2>
          <p>{{ t('如果团队共用集群且需要审核生产变更，先拿一个内部服务试点即可。', 'Start with one internal service if your team shares a cluster and reviews prod changes.') }}</p>
        </div>

        <div class="kb-steps-grid">
          <article v-for="s in quicksteps" :key="s.num" class="kb-step-card">
            <span class="step-num">{{ s.num }}</span>
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
          </article>
        </div>

        <div class="kb-install-box">
          <div class="kb-install-tabs" role="tablist" :aria-label="t('选择下载源', 'Choose install source')">
            <button
              type="button"
              role="tab"
              data-testid="install-src-global"
              :aria-selected="installSrc === 'global'"
              :class="{ active: installSrc === 'global' }"
              @click="installSrc = 'global'; copied = false"
            >
              {{ t('GitHub（国际）', 'GitHub (Global)') }}
            </button>
            <button
              type="button"
              role="tab"
              data-testid="install-src-cn"
              :aria-selected="installSrc === 'cn'"
              :class="{ active: installSrc === 'cn' }"
              @click="installSrc = 'cn'; copied = false"
            >
              {{ t('国内镜像（CNB）', 'China Mirror (CNB)') }}
            </button>
          </div>
          <div class="kb-install-cmd">
            <span class="prompt" aria-hidden="true">$</span>
            <code data-testid="install-cmd-text">{{ installCmd }}</code>
            <button type="button" data-testid="btn-copy-install" :class="{ copied }" @click="copyInstall">
              <svg v-if="!copied" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m5 12 5 5L20 7" />
              </svg>
              <span>{{ copied ? t('已复制', 'Copied') : t('复制', 'Copy') }}</span>
            </button>
          </div>
          <a class="kb-install-cn" :href="link('guide/china-install')">
            {{ t('离线安装 / 企业代理 / 手动校验 →', 'Offline install / Proxy / SHA256 check →') }}
          </a>
        </div>

        <ul class="kb-ecosystem" :aria-label="t('兼容工具与生态', 'Compatible tools and ecosystem')">
          <li v-for="item in ecosystem" :key="item.name">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="item.icon" />
            </svg>
            <span>{{ item.name }}</span>
          </li>
        </ul>

        <div class="kb-onboarding-cta">
          <a class="kb-button kb-ghost" href="https://github.com/kubeberth/kubeberth">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.55v-2.16c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.12 3.05.74.8 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.13v3.15c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .5Z"/></svg>
            GitHub
          </a>
          <a class="kb-button kb-primary" :href="link('guide/first-deployment')">
            {{ t('查看首次部署指南', 'First deployment guide') }} →
          </a>
          <a class="kb-button" :href="link('experience#walkthrough')">
            {{ t('体验多角色上线闭环', 'Try team delivery demo') }} →
          </a>
        </div>

        <p class="kb-scope-note">
          {{ t(
            '管控范围说明：护栏仅覆盖经 KubeBerth 发起的请求，请在 Agent 工作区中隔离其他高权限集群凭据。',
            'Scope note: KubeBerth governs requests routed through it. Isolate other cluster credentials from the agent workspace.'
          ) }}
        </p>

        <div class="kb-role-grid">
          <article v-for="card in roleCards" :key="card.title" class="kb-role-card">
            <div class="role-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path :d="card.icon" /></svg>
            </div>
            <h3>{{ card.title }}</h3>
            <p>{{ card.desc }}</p>
            <ul>
              <li v-for="item in card.links" :key="item.path">
                <a :href="link(item.path)">{{ item.label }} <span aria-hidden="true">→</span></a>
              </li>
            </ul>
          </article>
        </div>
      </section>
    </div>
  </main>
</template>
