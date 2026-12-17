<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{ locale?: 'zh' | 'en' }>(), { locale: 'zh' })

const copied = ref(false)
const installCmd = 'curl -fsSL https://kubeberth.github.io/install.sh | sudo sh'

async function copyCmd() {
  try {
    await navigator.clipboard.writeText(installCmd)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}

const content = computed(() => {
  if (props.locale === 'en') {
    return {
      badge: 'v1.0 · Apache 2.0 Open Source · Single Static Binary',
      h1Prefix: 'Kubernetes Governance Built for ',
      h1Highlight: 'AI-Native Delivery',
      lead: 'Empower engineering and product teams to ship with Cursor, Claude Code, and MCP — while cluster administrators enforce scoped RBAC, guardrail proxies, blind Secret Vaults, native Gateway API routing, and immutable Dev → Test → Prod promotions.',
      ctaPrimary: 'Get Started',
      ctaPrimaryLink: '/en/guide/quickstart',
      ctaSecondary: 'Architecture',
      ctaSecondaryLink: '/en/guide/architecture',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      archTitle: 'GOVERNANCE ARCHITECTURE · GUARDRAIL PROXY + TRI-COLOR APPROVAL + GATEWAY API',
      archTag: 'SINGLE BINARY · SQLITE / PG / MYSQL',
      metrics: [
        { val: '< 0.5s', lbl: 'Binary Startup Time' },
        { val: 'Zero-DB', lbl: 'Embedded SQLite · Optional PG' },
        { val: '100%', lbl: 'Native Gateway API' },
        { val: 'Apache 2.0', lbl: 'Open-Core License' },
      ],
      bentoKicker: 'CORE CAPABILITIES',
      bentoTitle: 'Deterministic Control for AI-Assisted Kubernetes Workflows',
      bentoSub: 'Keep developers inside their existing AI coding tools while enforcing multi-tenant isolation, resource approvals, secret hygiene, and release promotion at the infrastructure layer.',
      cards: [
        {
          wide: true,
          tag: 'GUARDRAIL PROXY',
          title: 'Transparent K8s API Proxy & Self-Correcting Protocol',
          desc: 'Enforces per-token RBAC via native Kubernetes Impersonation. Intercepts unauthorized PVCs, external exposures, hostPath mounts, and stateful deletions — returning structured OpenAPI guidance so AI agents submit compliant requests automatically.',
        },
        {
          wide: true,
          tag: 'TRI-COLOR APPROVALS',
          title: 'Tiered Risk Approvals & Automatic TTL Leases',
          desc: 'Green-tier requests within Dev quotas auto-provision in 0s; yellow-tier preview routes auto-expire via TTL leases; red-tier changes in Test/Prod or over-quota requests route to Feishu, DingTalk, or WeCom approvers.',
        },
        {
          wide: false,
          tag: 'SECRET VAULT',
          title: 'Blind Secret References & Log Redaction',
          desc: 'AI agents only inspect Secret names and key schemas for secretKeyRef injection — never plaintext values. Pod logs and diagnostic bundles automatically redact vaulted credentials.',
        },
        {
          wide: false,
          tag: 'GATEWAY API',
          title: 'Native Kubernetes Gateway API (HTTP & TCP)',
          desc: 'Built strictly on GatewayClass, Gateway, HTTPRoute v1, and TCPRoute v1alpha2 with automatic TCP listener synchronization and first-class Envoy Gateway integration.',
        },
        {
          wide: false,
          tag: 'RELEASE PROMOTION',
          title: 'Immutable Dev → Test → Prod Promotion & Helm Export',
          desc: 'Isolate rapid AI iteration inside Dev. Cut digest-locked Releases, promote safely across environments with per-env Vault overlays, Production Freeze, snapshot rollback, and standard Helm Chart export.',
        },
      ],
      stepsKicker: 'HOW IT WORKS',
      stepsTitle: 'From Clean Infrastructure to Team-Scale AI Governance',
      steps: [
        {
          num: '01 / INFRASTRUCTURE',
          title: 'Attach Existing Clusters or Bootstrap Clean Hosts',
          desc: 'Import any Kubernetes kubeconfig immediately, or run `kubeberth init-cluster` on a clean Linux server to provision k3s, Gateway API CRDs, and Envoy Gateway automatically.',
        },
        {
          num: '02 / ONBOARDING',
          title: 'Self-Service Access Portal & Space Templates',
          desc: 'Define Space Templates and team invite codes once. Members self-provision sandboxes via `/portal` or `kubeberth login`, receive scoped AI Access Packs, and can be offboarded with 1-click token revocation.',
        },
        {
          num: '03 / DELIVERY',
          title: 'Promote Immutable Releases & Optimize Compute',
          desc: 'Advance verified Dev builds through Test acceptance and Prod red-light approvals with 10s rollback, while scheduled Auto-Sleep reclaims idle sandbox resources.',
        },
      ],
      bottomTitle: 'Start Governing AI Deployments on Kubernetes',
      bottomSub: 'Deploy a single pure-Go static binary with embedded SQLite and verify the full governance loop in minutes.',
      bottomPrimary: 'Read the Quickstart',
      bottomSecondary: 'Explore Official Plugins',
      bottomSecondaryLink: '/en/guide/plugins',
    }
  }

  return {
    badge: 'v1.0 · Apache 2.0 开源 · 单二进制轻量架构',
    h1Prefix: '为 AI 时代打造的 ',
    h1Highlight: 'Kubernetes 部署与管控平台',
    lead: '面向集群管理员与 AI 辅助研发团队。通过受控 AI 接入包、透明护栏代理、三色分级审批与原生 Gateway API，让每一次 AI 部署安全、规范、可追溯。',
    ctaPrimary: '快速开始',
    ctaPrimaryLink: '/guide/quickstart',
    ctaSecondary: '阅读文档',
    ctaSecondaryLink: '/guide/what-is-kubeberth',
    copyLabel: '复制命令',
    copiedLabel: '已复制',
    archTitle: 'AI 管控闭环架构 · GUARDRAIL PROXY + TRI-COLOR APPROVAL + GATEWAY API',
    archTag: '单二进制轻量内核 · 内嵌 SQLITE / 可选 PG & MYSQL',
    metrics: [
      { val: '< 0.5s', lbl: '单二进制极速启动' },
      { val: 'Zero-DB', lbl: '内嵌 SQLite · 可选 PG' },
      { val: '100%', lbl: '原生 Gateway API' },
      { val: 'Apache 2.0', lbl: '开源内核 · 声明式插件' },
    ],
    bentoKicker: 'CORE CAPABILITIES',
    bentoTitle: '面向 AI 辅助交付的新一代 Kubernetes 治理底座',
    bentoSub: '研发与产品团队继续使用熟悉的 AI 编程工具；平台在底层统一完成权限隔离、资源审批、凭据保护与多环境晋级。',
    cards: [
      {
        wide: true,
        tag: 'GUARDRAIL PROXY',
        title: '透明 K8s API 护栏代理与自纠错协议',
        desc: '基于原生 Impersonation 实现按 Token 细粒度隔离。自动拦截越权存储卷、外部暴露、hostPath 挂载与误删有状态服务，并返回结构化 OpenAPI 指引，驱动 AI 自主提交合规申请。',
      },
      {
        wide: true,
        tag: 'TRI-COLOR APPROVALS',
        title: '三色分级审批与限时租约治理',
        desc: '绿灯规则在开发配额内自动审批并下发资源；黄灯临时预览路由按 TTL 到期自动回收；红灯变更（测试/生产与超额请求）推送飞书、钉钉、企业微信审批，兼顾效率与安全。',
      },
      {
        wide: false,
        tag: 'SECRET VAULT',
        title: '密钥保险箱盲引用与日志脱敏',
        desc: '敏感凭据集中托管于空间保险箱，AI 仅可见密钥名称与字段键名，通过 secretKeyRef 安全注入容器；Pod 日志与诊断输出自动脱敏，防止凭据泄露至外部模型上下文。',
      },
      {
        wide: false,
        tag: 'GATEWAY API',
        title: '原生 Kubernetes Gateway API',
        desc: '严格遵循 GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2 新一代路由规范，支持 Envoy Gateway 等主流控制器自动探测、引导部署与 TCP Listener 同步。',
      },
      {
        wide: false,
        tag: 'RELEASE PROMOTION',
        title: '多环境不可变晋级与 Helm 导出',
        desc: '开发空间自由迭代，一键定版锁定容器镜像 Digest，经测试验收与生产审批安全晋级上线；内置生产只读锁、秒级快照回滚，并兼容一键导出标准 Helm Chart。',
      },
    ],
    stepsKicker: 'HOW IT WORKS',
    stepsTitle: '三步完成团队级 AI 开发治理落地',
    steps: [
      {
        num: '01 / 基础设施',
        title: '接入已有集群或一键初始化主机',
        desc: '支持直接导入现有 Kubernetes 集群；在空白 Linux 主机上，可通过 `kubeberth init-cluster` 自动部署 k3s、Gateway API CRD 与 Envoy Gateway。',
      },
      {
        num: '02 / 规模接入',
        title: '自助领包门户与空间模板',
        desc: '管理员预设空间模板与团队邀请码后，成员通过 `/portal` 或 `kubeberth login` 自助开通沙箱并获取专属 AI 接入包（`kubeconfig + SKILL.md + MCP`），支持离职一键吊销。',
      },
      {
        num: '03 / 稳健发布',
        title: '多环境晋级与算力治理',
        desc: '通过 Dev → Test → Prod 泳道完成版本定版与跨环境发布；结合定时自动休眠（Auto-Sleep）回收闲置工作负载，显著降低测试集群算力成本。',
      },
    ],
    bottomTitle: '几分钟内启动你的 AI 管控 Kubernetes 平台',
    bottomSub: '单个纯 Go 静态二进制即可运行，默认内嵌 SQLite，开箱体验完整的 AI 开发治理闭环。',
    bottomPrimary: '查看快速开始',
    bottomSecondary: '探索官方插件生态',
    bottomSecondaryLink: '/guide/plugins',
  }
})
</script>

<template>
  <div class="kb-home-wrap">
    <div class="kb-container">
      <!-- HERO -->
      <section class="kb-hero">
        <div class="kb-badge">
          <span class="kb-badge-dot"></span>
          <span>{{ content.badge }}</span>
        </div>

        <h1 class="kb-h1">
          {{ content.h1Prefix }}<span class="kb-gradient-text">{{ content.h1Highlight }}</span>
        </h1>

        <p class="kb-lead">{{ content.lead }}</p>

        <div class="kb-cta-row">
          <a :href="content.ctaPrimaryLink" class="kb-btn-primary">
            {{ content.ctaPrimary }} →
          </a>
          <a :href="content.ctaSecondaryLink" class="kb-btn-secondary">
            {{ content.ctaSecondary }}
          </a>
        </div>

        <div>
          <div class="kb-install-bar">
            <span style="color: var(--vp-c-brand-1); font-weight: 700;">$</span>
            <code class="kb-install-code">{{ installCmd }}</code>
            <button class="kb-copy-btn" @click="copyCmd">
              {{ copied ? content.copiedLabel : content.copyLabel }}
            </button>
          </div>
        </div>

        <!-- Animated SVG Governance Flow Panel -->
        <div class="kb-arch-panel">
          <div class="kb-arch-header">
            <span class="kb-window-dots">
              <span style="background:#f87171"></span>
              <span style="background:#fbbf24"></span>
              <span style="background:#34d399"></span>
            </span>
            <span>{{ content.archTitle }}</span>
            <span style="color: var(--vp-c-brand-1); font-weight: 600;">{{ content.archTag }}</span>
          </div>

          <svg viewBox="0 0 1080 230" style="width: 100%; height: auto; display: block;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="KubeBerth Governance Architecture Flow">
            <defs>
              <linearGradient id="kbBeamIndigo" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#4f46e5" />
                <stop offset="100%" stop-color="#06b6d4" />
              </linearGradient>
              <linearGradient id="kbBeamGreen" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#06b6d4" />
                <stop offset="100%" stop-color="#10b981" />
              </linearGradient>
              <linearGradient id="kbBeamAmber" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#f59e0b" />
                <stop offset="100%" stop-color="#4f46e5" />
              </linearGradient>
            </defs>

            <!-- Connectors -->
            <path id="p1" d="M 206 105 C 245 105, 255 105, 294 105" fill="none" stroke="url(#kbBeamIndigo)" stroke-width="2.2" stroke-opacity="0.65" />
            <path id="p2" d="M 490 85 C 535 85, 545 62, 588 62" fill="none" stroke="url(#kbBeamGreen)" stroke-width="2.2" stroke-opacity="0.7" />
            <path id="p3" d="M 490 125 C 535 125, 545 162, 588 162" fill="none" stroke="url(#kbBeamAmber)" stroke-width="2" stroke-dasharray="5 5" stroke-opacity="0.75" />
            <path id="p4" d="M 794 62 C 835 62, 845 105, 884 105" fill="none" stroke="url(#kbBeamGreen)" stroke-width="2.2" stroke-opacity="0.7" />
            <path id="p5" d="M 794 162 C 835 162, 845 125, 884 125" fill="none" stroke="url(#kbBeamIndigo)" stroke-width="2" stroke-opacity="0.65" />

            <!-- Moving Glowing Particles -->
            <circle r="4" fill="#4f46e5"><animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#p1" /></animateMotion></circle>
            <circle r="4" fill="#10b981"><animateMotion dur="2.4s" repeatCount="indefinite"><mpath href="#p2" /></animateMotion></circle>
            <circle r="3.5" fill="#f59e0b"><animateMotion dur="2.8s" repeatCount="indefinite"><mpath href="#p3" /></animateMotion></circle>
            <circle r="4" fill="#06b6d4"><animateMotion dur="2.3s" repeatCount="indefinite"><mpath href="#p4" /></animateMotion></circle>
            <circle r="3.5" fill="#6366f1"><animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#p5" /></animateMotion></circle>

            <!-- Node 1: AI Coding Agents -->
            <g transform="translate(16,58)">
              <rect width="190" height="94" rx="14" fill="var(--vp-c-bg)" stroke="var(--kb-border-hover)" stroke-width="1.4" />
              <text x="16" y="28" fill="#4f46e5" font-size="11" font-family="monospace" font-weight="700">AI ACCESS PACK</text>
              <text x="16" y="52" fill="var(--vp-c-text-1)" font-size="14.5" font-weight="700">Cursor / Claude / CLI</text>
              <text x="16" y="75" fill="var(--kb-muted)" font-size="11" font-family="monospace">kubeconfig · SKILL · MCP</text>
            </g>

            <!-- Node 2: KubeBerth Guardrail Proxy -->
            <g transform="translate(294,48)">
              <rect width="196" height="114" rx="16" fill="var(--vp-c-bg)" stroke="#4f46e5" stroke-width="1.8" />
              <text x="16" y="28" fill="#06b6d4" font-size="11" font-family="monospace" font-weight="700">KUBEBERTH CORE</text>
              <text x="16" y="53" fill="var(--vp-c-text-1)" font-size="15" font-weight="700">Guardrail API Proxy</text>
              <text x="16" y="76" fill="var(--kb-muted)" font-size="11.5">• Impersonation RBAC</text>
              <text x="16" y="95" fill="var(--kb-muted)" font-size="11.5">• Blind Vault &amp; Policy Guard</text>
            </g>

            <!-- Node 3A: Green / Yellow Fast Path -->
            <g transform="translate(588,20)">
              <rect width="206" height="84" rx="14" fill="var(--vp-c-bg)" stroke="#10b981" stroke-width="1.4" />
              <text x="16" y="26" fill="#10b981" font-size="11" font-family="monospace" font-weight="700">AUTO-PROVISION</text>
              <text x="16" y="49" fill="var(--vp-c-text-1)" font-size="14" font-weight="700">Gateway API &amp; Storage</text>
              <text x="16" y="69" fill="var(--kb-muted)" font-size="10.5" font-family="monospace">HTTPRoute · TCPRoute · PVC</text>
            </g>

            <!-- Node 3B: Red Approval Gate -->
            <g transform="translate(588,122)">
              <rect width="206" height="84" rx="14" fill="var(--vp-c-bg)" stroke="#f59e0b" stroke-width="1.4" />
              <text x="16" y="26" fill="#f59e0b" font-size="11" font-family="monospace" font-weight="700">RED-LIGHT GATE</text>
              <text x="16" y="49" fill="var(--vp-c-text-1)" font-size="14" font-weight="700">Tri-Color Approval</text>
              <text x="16" y="69" fill="var(--kb-muted)" font-size="11">Feishu · DingTalk · WeCom</text>
            </g>

            <!-- Node 4: Dev -> Test -> Prod -->
            <g transform="translate(884,58)">
              <rect width="180" height="106" rx="14" fill="var(--vp-c-bg)" stroke="#06b6d4" stroke-width="1.6" />
              <text x="16" y="28" fill="#4f46e5" font-size="11" font-family="monospace" font-weight="700">RELEASE PROMOTION</text>
              <text x="16" y="52" fill="var(--vp-c-text-1)" font-size="15" font-weight="700">Dev → Test → Prod</text>
              <text x="16" y="74" fill="var(--kb-muted)" font-size="11.5">Freeze · 10s Rollback</text>
              <text x="16" y="92" fill="var(--kb-muted)" font-size="11.5">Export Helm Chart .tgz</text>
            </g>
          </svg>
        </div>

        <!-- 4 Highlight Metrics -->
        <div class="kb-metrics-bar">
          <div v-for="m in content.metrics" :key="m.lbl" class="kb-metric-pill">
            <div class="kb-metric-val">{{ m.val }}</div>
            <div class="kb-metric-lbl">{{ m.lbl }}</div>
          </div>
        </div>
      </section>

      <!-- BENTO FEATURES -->
      <section class="kb-section">
        <div class="kb-section-head">
          <div class="kb-section-kicker">{{ content.bentoKicker }}</div>
          <h2 class="kb-section-title">{{ content.bentoTitle }}</h2>
          <p class="kb-section-sub">{{ content.bentoSub }}</p>
        </div>

        <div class="kb-bento">
          <div
            v-for="card in content.cards"
            :key="card.title"
            class="kb-bento-card"
            :class="{ wide: card.wide }"
          >
            <span class="kb-card-tag">{{ card.tag }}</span>
            <h3 class="kb-card-title" style="margin-top: 4px; padding-right: 118px;">{{ card.title }}</h3>
            <p class="kb-card-desc">{{ card.desc }}</p>
          </div>
        </div>
      </section>

      <!-- 3-STEP WORKFLOW -->
      <section class="kb-section">
        <div class="kb-section-head">
          <div class="kb-section-kicker">{{ content.stepsKicker }}</div>
          <h2 class="kb-section-title">{{ content.stepsTitle }}</h2>
        </div>

        <div class="kb-steps-grid">
          <div v-for="s in content.steps" :key="s.num" class="kb-step-card">
            <div class="kb-step-num">{{ s.num }}</div>
            <h3 class="kb-card-title">{{ s.title }}</h3>
            <p class="kb-card-desc">{{ s.desc }}</p>
          </div>
        </div>
      </section>

      <!-- BOTTOM CTA -->
      <div class="kb-bottom-cta">
        <h2 class="kb-section-title">{{ content.bottomTitle }}</h2>
        <p class="kb-section-sub" style="margin-bottom: 24px;">{{ content.bottomSub }}</p>
        <div class="kb-cta-row" style="margin-bottom: 0;">
          <a :href="content.ctaPrimaryLink" class="kb-btn-primary">{{ content.bottomPrimary }} →</a>
          <a :href="content.bottomSecondaryLink" class="kb-btn-secondary">{{ content.bottomSecondary }}</a>
        </div>
      </div>
    </div>
  </div>
</template>
