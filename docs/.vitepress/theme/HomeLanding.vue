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
      badge: 'v0.4 · Open Source (Apache 2.0) · Single Static Binary',
      h1Prefix: 'Safe Kubernetes Governance for ',
      h1Highlight: 'AI Agents & Product Builders',
      lead: 'Let Cursor, Claude Code, and product teams deploy freely inside guarded Project Spaces — while cluster admins retain full control via transparent API Proxy guardrails, blind Secret Vaults, tri-color approvals, pure Gateway API routing, and Dev → Test → Prod immutable promotions.',
      ctaPrimary: '3-Min Quickstart',
      ctaPrimaryLink: '/en/guide/quickstart',
      ctaSecondary: 'Explore Architecture',
      ctaSecondaryLink: '/en/guide/architecture',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      archTitle: 'LIVE GOVERNANCE DATAFLOW · KUBEBERTH GUARDRAIL PROXY + GATEWAY API',
      archTag: 'ZERO ETCD POLLUTION · SQLITE / PG / MYSQL',
      metrics: [
        { val: '< 0.5s', lbl: 'Single Binary Startup' },
        { val: '0', lbl: 'Local Docker Needed' },
        { val: '100%', lbl: 'Native Gateway API' },
        { val: 'Apache 2.0', lbl: 'Open Core License' },
      ],
      bentoKicker: 'BUILT FOR THE AI CODING ERA',
      bentoTitle: 'Everything a Cluster Admin Needs. Zero Heavy PaaS Bloat.',
      bentoSub: 'Instead of forcing developers into a heavy web PaaS, KubeBerth meets AI coding tools where they already work — via scoped kubeconfig, SKILL.md, OpenAPI, and MCP.',
      cards: [
        {
          wide: true,
          tag: 'GUARDRAIL PROXY',
          title: 'Transparent K8s API Proxy & Self-Correcting AI Protocol',
          desc: 'Intercepts risky kubectl mutations (direct PVC, Ingress/NodePort, hostPath, deleting StatefulSets) and returns actionable OpenAPI guidance so AI agents submit compliant requests automatically.',
        },
        {
          wide: true,
          tag: 'TRI-COLOR APPROVALS',
          title: 'Green Auto-Approve · Yellow TTL Lease · Red Human Gate',
          desc: 'Eliminate approval fatigue: compliant Dev requests auto-provision in 0s, temporary previews expire cleanly via TTL leases, and Production or over-quota changes push Feishu / DingTalk / WeCom alerts.',
        },
        {
          wide: false,
          tag: 'ZERO-LEAK SECURITY',
          title: 'Blind Secret Vault & Log Redaction',
          desc: 'AI agents only see Secret names and keys for secretKeyRef injection — never plaintext values. Pod logs & diagnostics automatically redact vaulted secrets.',
        },
        {
          wide: false,
          tag: 'GATEWAY API',
          title: 'Pure Gateway API (HTTPRoute & TCPRoute)',
          desc: 'Zero legacy Ingress fallback. Native GatewayClass, Gateway, HTTPRoute v1, and TCPRoute v1alpha2 with automatic TCP listener sync and Envoy Gateway bootstrap.',
        },
        {
          wide: false,
          tag: 'IMMUTABLE RELEASES',
          title: 'Dev → Test → Prod Promotion & Helm Export',
          desc: 'Lock AI experimentation inside Dev. Cut immutable digest-pinned Releases, promote across environments with Vault overlays, 10s rollback, or export standard Helm Charts.',
        },
      ],
      stepsKicker: 'FROM ZERO TO PRODUCTION IN 3 STEPS',
      stepsTitle: 'Onboard 500 Builders Without Being a Kubeconfig Vending Machine',
      steps: [
        {
          num: '01 / BOOTSTRAP',
          title: 'Drop One Static Binary',
          desc: 'Connect any existing Kubernetes cluster or run `kubeberth init-cluster` on a clean Linux VM to bootstrap k3s + Gateway API + Envoy Gateway in minutes.',
        },
        {
          num: '02 / SELF-SERVICE',
          title: 'Share Invite Link or SSO Portal',
          desc: 'Builders open `/portal` or run `kubeberth login` to self-provision a templated Dev sandbox and download their scoped AI Access Pack (`kubeconfig` + `SKILL.md` + MCP).',
        },
        {
          num: '03 / PROMOTE',
          title: 'Promote Safely to Test & Prod',
          desc: 'Freeze Dev into an immutable Release, verify in Test, trigger red-light approval for Prod with Production Lock & 1-click Snapshot Rollback.',
        },
      ],
      bottomTitle: 'Ready to Tame AI Deployments on Kubernetes?',
      bottomSub: 'Start with a single static binary and embedded SQLite — zero external database required.',
      bottomPrimary: 'Read the Quickstart Guide',
      bottomSecondary: 'Browse Official Plugins',
      bottomSecondaryLink: '/en/guide/plugins',
    }
  }

  return {
    badge: 'v0.4 · Apache 2.0 开源 · 纯 Go 单静态二进制',
    h1Prefix: '让 AI 助手与产品团队',
    h1Highlight: '安全驾驭 Kubernetes',
    lead: '不用逼开发者去学重型 PaaS 后台——把受控 AI 接入包（kubeconfig + SKILL.md + MCP）发给 Cursor / Claude Code，管理员用透明护栏代理、密钥盲引用、三色分级审批、纯 Gateway API 与 Dev → Test → Prod 发布晋级稳稳兜住底盘。',
    ctaPrimary: '3 分钟快速上手',
    ctaPrimaryLink: '/guide/quickstart',
    ctaSecondary: '管理员保姆手册',
    ctaSecondaryLink: '/guide/admin-handbook',
    copyLabel: '复制命令',
    copiedLabel: '已复制',
    archTitle: 'AI 管控闭环架构 · GUARDRAIL PROXY + TRI-COLOR APPROVAL + GATEWAY API',
    archTag: '单二进制零外部依赖 · 内嵌 SQLITE / 可选 PG & MYSQL',
    metrics: [
      { val: '< 0.5s', lbl: '单二进制秒级启动' },
      { val: '0 依赖', lbl: 'PM 电脑免装 Docker' },
      { val: '100%', lbl: '纯 Gateway API 规范' },
      { val: 'Apache 2.0', lbl: '企业友好开源协议' },
    ],
    bentoKicker: '专为 AI CODING 时代打造',
    bentoTitle: '集群管理员想要的安全底盘，零重型 PaaS 负担',
    bentoSub: '告别 2020 年代臃肿的传统容器平台，用 15MB 内存的纯 Go 内核把 AI 的狂飙生产力关进可控的秩序里。',
    cards: [
      {
        wide: true,
        tag: 'GUARDRAIL PROXY',
        title: '透明 K8s 护栏代理：不止 403，更会教 AI 自我纠正',
        desc: '自动拦截 AI 直接私建 PVC、乱开外部暴露、挂 hostPath、误删 StatefulSet/PVC；拦截时直接返回结构化 OpenAPI 申请指引，让 Cursor / Claude Code 自动走平台合规审批流程。',
      },
      {
        wide: true,
        tag: '三色分级审批',
        title: '🟢 绿灯 0 秒自动批 · 🟡 黄灯限时租约 · 🔴 红灯人工把关',
        desc: '彻底消灭审批疲劳：开发环境配额内请求 0 秒自动落地，临时演示路由自动附带 24h 租约到期回收，测试/生产与超额变更推送飞书、钉钉、企业微信审批通知。',
      },
      {
        wide: false,
        tag: '防 AI 泄密',
        title: '密钥保险箱盲引用 + 日志自动脱敏',
        desc: 'API Key 与数据库密码存入空间保险箱，AI 只看得到名称和字段 Key，永远拿不到明文；Pod 日志与一键诊断自动将明文替换为 ***REDACTED***。',
      },
      {
        wide: false,
        tag: 'GATEWAY API',
        title: '原生 Kubernetes Gateway API（HTTP + TCP）',
        desc: '彻底告别旧版 Ingress 回退。严格遵循 GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2，支持自动同步 TCP Listener 与一键部署 Envoy Gateway。',
      },
      {
        wide: false,
        tag: '发布晋级',
        title: 'Dev → Test → Prod 不可变晋级与 Helm 导出',
        desc: '把 AI 的不稳定锁死在 Dev 沙箱。一键定版锁定镜像 Digest，跨环境自动切换密钥保险箱与域名，生产自动加只读锁与 10 秒快照回滚，并兼容一键导出标准 Helm Chart。',
      },
    ],
    stepsKicker: '3 步跑通全公司 AI 研发落地',
    stepsTitle: '500 人团队 5 分钟冷启动，管理员不再当手工发包机器',
    steps: [
      {
        num: '01 / 极速底座',
        title: '一个二进制接管已有集群或拉起新集群',
        desc: '导入已有 K8s kubeconfig 即可纳管；空白 Linux 服务器执行 `kubeberth init-cluster` 几分钟自动装齐 k3s + Gateway API + Envoy Gateway。',
      },
      {
        num: '02 / 自助领包',
        title: '发邀请链接，员工 10 秒领 AI 接入包',
        desc: '产品经理和研发打开 `/portal`（或敲一行 `kubeberth login`）按空间模板自助开沙箱，直接拿到专属 `kubeconfig + SKILL.md + MCP`，离职一键秒级吊销。',
      },
      {
        num: '03 / 稳健上线',
        title: '泳道式晋级上线 + 闲置自动休眠省算力',
        desc: 'Dev 跑通后在「发布晋级」一路推向 Test 验收与 Prod 红灯审批上线；闲置沙箱支持定时自动休眠（副本缩 0），帮公司省下 50% 测试算力成本。',
      },
    ],
    bottomTitle: '准备好在团队里安全落地 AI 开发部署了吗？',
    bottomSub: '单静态二进制 + 内嵌纯 Go SQLite，零外部数据库依赖，3 分钟跑起你的第一个受控 AI 集群。',
    bottomPrimary: '查看 3 分钟安装指南',
    bottomSecondary: '浏览官方插件生态',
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
            <path id="p2" d="M 490 85 C 535 85, 545 62, 592 62" fill="none" stroke="url(#kbBeamGreen)" stroke-width="2.2" stroke-opacity="0.7" />
            <path id="p3" d="M 490 125 C 535 125, 545 162, 592 162" fill="none" stroke="url(#kbBeamAmber)" stroke-width="2" stroke-dasharray="5 5" stroke-opacity="0.75" />
            <path id="p4" d="M 786 62 C 830 62, 840 105, 884 105" fill="none" stroke="url(#kbBeamGreen)" stroke-width="2.2" stroke-opacity="0.7" />
            <path id="p5" d="M 786 162 C 830 162, 840 125, 884 125" fill="none" stroke="url(#kbBeamIndigo)" stroke-width="2" stroke-opacity="0.65" />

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
              <text x="16" y="52" fill="var(--vp-c-text-1)" font-size="15" font-weight="700">Cursor / Claude / PM</text>
              <text x="16" y="75" fill="var(--kb-muted)" font-size="11.5" font-family="monospace">kubeconfig + SKILL + MCP</text>
            </g>

            <!-- Node 2: KubeBerth Guardrail Proxy -->
            <g transform="translate(294,48)">
              <rect width="196" height="114" rx="16" fill="var(--vp-c-bg)" stroke="#4f46e5" stroke-width="1.8" />
              <text x="16" y="28" fill="#06b6d4" font-size="11" font-family="monospace" font-weight="700">KUBEBERTH CORE</text>
              <text x="16" y="53" fill="var(--vp-c-text-1)" font-size="15" font-weight="700">Guardrail API Proxy</text>
              <text x="16" y="76" fill="var(--kb-muted)" font-size="11.5">• Impersonate RBAC</text>
              <text x="16" y="95" fill="var(--kb-muted)" font-size="11.5">• Blind Vault &amp; Block PVC</text>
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
              <text x="16" y="69" fill="var(--kb-muted)" font-size="11.5">Feishu / DingTalk / WeCom</text>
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
            <h3 class="kb-card-title" style="margin-top: 4px; padding-right: 110px;">{{ card.title }}</h3>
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
