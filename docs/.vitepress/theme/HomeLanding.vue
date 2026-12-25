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
  { name: 'Antigravity', icon: 'M12 3l2.4 5.2L20 9l-4 4 .9 5.5L12 15.8 7.1 18.5 8 13 4 9l5.6-.8L12 3Z' },
  { name: 'Kubernetes / k3s', icon: 'M12 2 4 6.5v9L12 20l8-4.5v-9L12 2Zm0 4 4 2.3v4.4L12 15l-4-2.3V8.3L12 6Z' },
  { name: 'Helm', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3v12M6 12h12m-9.9-4.2 8.4 8.4m0-8.4-8.4 8.4' },
  { name: 'MCP & OpenAPI', icon: 'M9 3v4m6-4v4M7 7h10v3a5 5 0 0 1-10 0V7Zm5 8v6' },
])

const risks = computed(() => [
  t('裸给高权限 kubeconfig，AI 一句幻觉就可能误改或删掉共享与生产服务', 'Raw high-privilege kubeconfig lets a single hallucination break shared or production services'),
  t('团队 AI 规范与 MCP 配置散落在各自电脑里，新人上手慢且质量参差不齐', 'Team AI skills and MCP setups live ad hoc on individual laptops, creating inconsistent output'),
  t('绕过预算直建大额 PVC、NodePort，Secret 明文直接进入 AI 对话与日志', 'Unchecked PVCs, NodePorts, and plaintext Secrets leak directly into AI context and tool logs'),
  t('缺乏分级定版与回滚记录，多人共用凭据导致线上故障无法定位责任人', 'Shared credentials and manual deploys leave no immutable release history or clear audit trail'),
])

const safeguards = computed(() => [
  t('统一 AI 接入包随团队下发：内置与自定义 Skill + 受控 MCP + 隔离 K8s 沙箱', 'Unified Team AI Kit delivers curated Skills, governed MCP templates, and an isolated K8s sandbox'),
  t('经平台代理的越权请求实时返回 403 与申请路径，双层预算硬校验 + 三色审批', 'Guardrail proxy returns 403 with request paths; hard team budgets and tri-color approvals stay enforced'),
  t('密钥保险箱只向 AI 暴露引用名并脱敏日志，规则文件与私有凭据严格分离', 'Secret Vault exposes key names only with masked logs; rules stay strictly separated from credentials'),
  t('12 类资源不可变快照跨开发 → 测试 → 生产晋级，实时滚动监控、一键回滚与全链路审计', '12-kind immutable snapshots promote across dev → test → prod with live rollout tracking, rollback & audit'),
])

const paradigmSteps = computed(() => [
  {
    num: '01',
    stage: t('开发接入', 'Onboard'),
    title: t('领包即开工', 'Claim Pack & Code'),
    desc: t(
      '按团队统一装配 Skill 市场、MCP 清单与受控 K8s 沙箱；一行脚本接入 Cursor / Claude Code / Codex / Antigravity，后续规则变更可免轮换 Token 一键同步。',
      'Curate team Skills, MCP catalogs, and isolated K8s sandboxes once. Connect Cursor, Claude Code, Codex, or Antigravity in seconds and sync rules without rotating tokens.'
    ),
    pills: [t('Skill 市场', 'Skill Market'), t('MCP 目录', 'MCP Catalog'), 'kubeberth sync'],
  },
  {
    num: '02',
    stage: t('开发态治理', 'Govern'),
    title: t('护栏与运维纳管', 'Guardrails & Live Ops'),
    desc: t(
      '代理实时 403 拦截越权操作，密钥盲引不露明文；运维在控制台一屏纳管 15 类 K8s 资源与多微服务调用拓扑，支持直接表单/YAML 运维。',
      'Real-time 403 guardrails, blind-reference secrets, and tri-color approvals paired with 15-kind K8s resource management and zero-crossing microservice topology.'
    ),
    pills: [t('实时 403', 'Live 403'), t('15 类资源', '15 K8s Kinds'), t('调用拓扑', 'Topology')],
  },
  {
    num: '03',
    stage: t('分级推进', 'Promote'),
    title: t('不可变发布与回滚', 'Immutable Promotion'),
    desc: t(
      '开发定版 → 测试验收 → 生产审批，覆盖 12 类核心资源快照与清单 Diff；升级/回滚过程居中实时追踪各组件滚动进度，默认保留既有生产 PVC。',
      'Cut immutable 12-kind snapshots from dev through test QA to prod approval with YAML diff, centered live rollout tracking, and safe rollback that retains PVCs.'
    ),
    pills: [t('12 类快照', '12-Kind Snapshot'), t('滚动监控', 'Rollout Modal'), t('一键回滚', 'Rollback')],
  },
  {
    num: '04',
    stage: t('对外交付', 'Deliver'),
    title: t('白盒 Helm & 离线交付', 'White-Box Helm Delivery'),
    desc: t(
      '直接从已验证的运行态捕获导出标准 Helm Chart 与离线安装包，兼容客户现有 GitOps 流水线或使用 kubeberth deliver 快速交付现场。',
      'Capture verified running workloads into clean Helm charts and offline bundles ready for customer GitOps pipelines or local kubeberth deliver handoff.'
    ),
    pills: [t('白盒 Chart', 'Helm Export'), t('离线交付包', 'Offline Bundle'), 'kubeberth deliver'],
  },
])

const quicksteps = computed(() => [
  {
    num: '01',
    title: t('一行命令启动控制面', 'Start with one command'),
    desc: t('单二进制内嵌控制台与 SQLite（生产可切 PG/MySQL），支持 Linux / macOS 快速启动。', 'Single binary with embedded console and SQLite (or Postgres/MySQL). Runs on Linux or macOS in seconds.'),
  },
  {
    num: '02',
    title: t('配好团队预算、Skill 与 MCP', 'Configure budgets, Skills & MCP'),
    desc: t('绑定 Kubernetes / k3s 集群，设定双层资源预算、生产保护锁，并勾选团队默认下发的 Skill 与 MCP。', 'Attach Kubernetes or k3s, set team budgets and production locks, and curate default team Skills & MCPs.'),
  },
  {
    num: '03',
    title: t('开发者领包，AI 即刻受控交付', 'Claim pack & ship safely'),
    desc: t('成员自助领取隔离开发空间与 AI 接入包，写完代码即可在护栏内自测并走发布通道安全上线。', 'Developers claim isolated dev spaces and AI Access Packs, iterate safely inside guardrails, and promote to prod.'),
  },
])

const roleCards = computed(() => [
  {
    title: t('管理员与运维', 'Admins & Operators'),
    desc: t('管集群底座、团队双层预算、15 类空间资源运维与受保护生产审批。', 'Manage clusters, team resource budgets, 15-kind space ops, and protected production approvals.'),
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Z',
    links: [
      { label: t('管理员配置手册', 'Administrator setup'), path: 'guide/admin-handbook' },
      { label: t('管理生产应用', 'Production operations'), path: 'guide/production' },
      { label: t('管控范围与验证', 'Control scope & checks'), path: 'guide/control-scope' },
    ],
  },
  {
    title: t('开发者与 AI Agent', 'Developers & Agents'),
    desc: t('一键装配团队 Skill 与 MCP，在受控沙箱里部署自测并按规则提交申请。', 'Install team Skills & MCPs in one command, deploy in scoped sandboxes, and request resources safely.'),
    icon: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 4 3 3-3 3m5 0h5',
    links: [
      { label: t('团队 Skill 与 MCP 接入包', 'Team AI Kit (Skills & MCP)'), path: 'guide/ai-kit' },
      { label: t('接入 AI Agent', 'Connect an AI agent'), path: 'guide/ai-workflow' },
      { label: t('护栏与 403 处理', 'Guardrails & 403s'), path: 'guide/guardrail-proxy' },
    ],
  },
  {
    title: t('集成与扩展', 'Integrations & Extensions'),
    desc: t('基于标准 MCP / OpenAPI 集成工具，通过开放插件中心扩展网关、镜像仓与构建能力。', 'Integrate via MCP/OpenAPI and extend with open plugin packages for gateways, registries, and builds.'),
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
    <!-- ================= BAND 1: HERO ================= -->
    <div class="kb-intro">
      <div class="kb-hero-bg" aria-hidden="true"></div>
      <section class="kb-width kb-hero">
        <a class="kb-release-pill" :href="link('guide/ai-kit')">
          <span class="pill-dot" aria-hidden="true"></span>
          <span>{{ t('Apache 2.0 开源 · AI 时代云原生开发与交付平台', 'Open Source · Apache 2.0 · AI-Native Cloud-Native Delivery') }}</span>
          <span class="pill-arrow" aria-hidden="true">→</span>
        </a>

        <h1 class="kb-hero-title">
          <span class="kb-title-intro">{{ t('AI 写代码，', 'AI Writes Code.') }}</span>
          <span class="kb-title-focus">{{ t('KubeBerth 管交付', 'KubeBerth Ships It.') }}</span>
        </h1>

        <p class="kb-hero-lead">
          <template v-if="!en">
            <span>把团队 Skill、MCP、受控 K8s 沙箱与生产发布收进同一条闭环，</span>
            <span>重新定义 AI 时代的云原生交付模式——让 AI 自由构建，让生产绝对可控。</span>
          </template>
          <template v-else>The AI-native development, runtime, and delivery platform for Kubernetes — uniting team Skills, MCP toolchains, governed sandboxes, and production releases in one loop.</template>
        </p>

        <div class="kb-actions">
          <a class="kb-button kb-primary" href="#demo">
            {{ t('在线体验闭环', 'Try the workflow') }}
            <span aria-hidden="true">↓</span>
          </a>
          <a class="kb-button" :href="link('experience#demo-film')">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 .7 6 2L17 9 Q18.2 10 17 11L6 18 Q4 19.3 4 17Z"/></svg>
            {{ t('观看实机演示', 'Watch demo') }} · {{ cutLength(locale) }}
          </a>
          <a class="kb-button kb-ghost" href="#install">{{ t('一行命令安装', 'Install KubeBerth') }} ↓</a>
        </div>

        <div class="kb-hero-showcase">
          <ConsoleShowcase :locale="locale" />
        </div>
      </section>
    </div>

    <div class="kb-width">
      <!-- ================= BAND 2: PARADIGM COMPARISON ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('研发交付范式升级', 'Why KubeBerth') }}</p>
          <h2>{{ t('从“裸给 kubeconfig + 人肉配工具”升级到 AI 交付闭环', 'Move from raw kubeconfigs & ad-hoc prompts to a governed AI delivery loop') }}</h2>
          <p>{{ t('当写代码越来越快，交付瓶颈不再是编码速度，而是团队 AI 规范割裂、共享集群失控与生产上线风险。', 'When AI writes code in minutes, the bottleneck shifts to fragmented team rules, unsafe shared clusters, and risky manual releases.') }}</p>
        </div>

        <div class="kb-compare-grid">
          <article class="kb-compare-card is-risk">
            <header>
              <span class="badge-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </span>
              <div>
                <h3>{{ t('传统裸连与割裂模式', 'Raw kubeconfig & ad-hoc AI setup') }}</h3>
                <small>{{ t('高权直连 · 规范散落 · 缺乏审批与追溯', 'Broad access · Fragmented rules · No release gate') }}</small>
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
                <h3>{{ t('AI 时代 KubeBerth 交付闭环', 'The KubeBerth AI delivery loop') }}</h3>
                <small>{{ t('统一 AI 接入包 · 护栏审批 · 不可变发布与审计', 'Team AI Kit · Guardrails · Immutable promotion & audit') }}</small>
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

      <!-- ================= BAND 3: FOUR-STEP NEW PARADIGM ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('四步新模式全景', 'The New Delivery Loop') }}</p>
          <h2>{{ t('从开发到生产，四步闭环走到底', 'Onboard → Govern → Promote → Deliver in one loop') }}</h2>
          <p>{{ t('让 AI 专注写代码与自测，把环境规范、权限边界、运维纳管和发布风控交给 KubeBerth 平台统一托底。', 'Let AI focus on writing and testing code while KubeBerth enforces standards, sandboxes, operations, and release safety.') }}</p>
        </div>

        <div class="kb-paradigm-grid">
          <article v-for="step in paradigmSteps" :key="step.num" class="kb-paradigm-card">
            <div class="paradigm-head">
              <span class="step-num">{{ step.num }}</span>
              <span class="paradigm-stage">{{ step.stage }}</span>
            </div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
            <div class="paradigm-pills">
              <span v-for="pill in step.pills" :key="pill">{{ pill }}</span>
            </div>
          </article>
        </div>
      </section>

      <!-- ================= BAND 4: BENTO GRID ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('平台核心能力', 'Platform Capabilities') }}</p>
          <h2>{{ t('把 Skill、MCP、护栏、运维与发布装进一个轻量控制面', 'Skills, MCP, guardrails, ops, and releases in one lightweight control plane') }}</h2>
          <p>{{ t('不是堆砌按钮的传统 K8s 面板，而是为 AI 协作研发和企业生产兜底重构的云原生交付平台。', 'Purpose-built for engineering teams adopting AI coding agents on shared Kubernetes clusters.') }}</p>
        </div>

        <div class="kb-bento">
          <!-- Card 1: Span 4 — Team AI Kit (Skill Market + MCP Catalog) -->
          <a class="kb-bento-card span-4" :href="link('guide/ai-kit')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('团队 Skill 与 MCP', 'Team AI Kit') }}</span>
              <h3>{{ t('把团队工程规范和受控 MCP 打包随接入包下发', 'Ship team Skills & governed MCPs inside every Access Pack') }}</h3>
              <p>{{ t('内置 6 套云原生精选 Skill，支持团队自定义与 HTTPS/GitHub 导入；MCP 强制零明文占位符，规则层与私有 kubeconfig 严格分离，支持 kubeberth sync 免轮换同步。', '6 built-in cloud-native Skills plus team custom/URL imports. MCP templates enforce ${ENV_VAR} placeholders, keep rules strictly separate from kubeconfig, and sync via kubeberth sync.') }}</p>
            </div>
            <div class="mini-terminal" aria-hidden="true">
              <div class="term-bar"><span></span><span></span><span></span><small>ai-access-pack.zip</small></div>
              <div class="term-line"><span class="code-ok">0600</span><span class="cmd">kubeconfig.yaml</span><span class="msg">{{ t('私有凭据（仅存本机，不入 Git）', 'Private credential (local only)') }}</span></div>
              <div class="term-line"><span class="code-info">RULE</span><span class="cmd">skills/*/SKILL.md</span><span class="msg">{{ t('空间规则 + 团队内置/自定义 Skill', 'Space rules + team Skills') }}</span></div>
              <div class="term-line"><span class="code-info">MCP</span><span class="cmd">mcp/mcp.template.json</span><span class="msg">{{ t('内置受控 /mcp + 外部 MCP (${ENV_VAR})', 'Governed /mcp + external ${ENV_VAR}') }}</span></div>
              <div class="term-line"><span class="cmd">$ ./install-ai-env.sh --client auto && kubeberth sync</span></div>
            </div>
          </a>

          <!-- Card 2: Span 2 — Guardrail Proxy -->
          <a class="kb-bento-card span-2" :href="link('guide/guardrail-proxy')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('护栏代理', 'Guardrail Proxy') }}</span>
              <h3>{{ t('越权请求实时返回 403', 'Real-time 403 guardrails') }}</h3>
              <p>{{ t('经代理请求实时校验空间隔离、生产锁与资源策略，拒绝时附带正式申请路径。', 'Validates scope, prod locks, and policy on every call with actionable request guidance.') }}</p>
            </div>
            <div class="mini-terminal" aria-hidden="true">
              <div class="term-bar"><span></span><span></span><span></span><small>guardrail-proxy</small></div>
              <div class="term-line"><span class="code-bad">403</span><span class="msg">{{ t('生产空间已锁，禁 AI 直写', 'Prod space locked') }}</span></div>
              <div class="term-line"><span class="code-bad">403</span><span class="msg">{{ t('超限 PVC 请调用申请接口', 'Use request_storage') }}</span></div>
              <div class="term-line"><span class="code-ok">200</span><span class="msg">{{ t('kb-shop-dev 变更已放行', 'kb-shop-dev allowed') }}</span></div>
            </div>
          </a>

          <!-- Card 3: Span 2 — Tri-color approvals & Team Budgets -->
          <a class="kb-bento-card span-2" :href="link('guide/tri-color-approvals')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('审批与预算', 'Approvals & Budgets') }}</span>
              <h3>{{ t('双层配额 + 三色审批', 'Team budgets & tri-color gates') }}</h3>
              <p>{{ t('团队总预算硬校验、≥85% 高水位预警，小额自动放行与高危人工审批自动协同。', 'Hard team budget caps with ≥85% alerts alongside automatic low-risk and manual high-risk approvals.') }}</p>
            </div>
            <div class="mini-traffic" aria-hidden="true">
              <div class="traffic-row green"><i></i><span>{{ t('绿灯 · 小额存储按上限放行', 'Green · Small PVC auto-allowed') }}</span></div>
              <div class="traffic-row amber"><i></i><span>{{ t('黄灯 · 预算预警 & 临时租期', 'Amber · Budget ≥85% & route lease') }}</span></div>
              <div class="traffic-row red"><i></i><span>{{ t('红灯 · 大存储与生产人工核准', 'Red · Large PVC & prod approval') }}</span></div>
            </div>
          </a>

          <!-- Card 4: Span 4 — Release Tracks & Rollback -->
          <a class="kb-bento-card span-4" :href="link('guide/releases')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('版本发布与回滚', 'Releases & Rollback') }}</span>
              <h3>{{ t('12 类资源不可变快照，实时监控升级与一键回滚', '12-kind immutable snapshots with live rollout monitor & rollback') }}</h3>
              <p>{{ t('覆盖 Deployment/StatefulSet/Ingress/HPA/PDB 等 12 类资源与镜像摘要锁定。发布与回滚均支持 YAML Diff、居中实时滚动状态追踪，并默认保留既有生产 PVC。', 'Snapshots 12 K8s resource kinds with pinned digests, manifest diffs, centered live rollout status modals, and one-click rollback that preserves existing PVCs.') }}</p>
            </div>
            <div class="mini-pipeline" aria-hidden="true">
              <div class="pipe-node">
                <strong>{{ t('1 · 开发定版', '1 · Dev Cut') }}</strong>
                <span>kb-shop-dev</span>
                <em>{{ t('12 类资源快照', '12-kind snapshot') }}</em>
              </div>
              <span class="pipe-arrow">→</span>
              <div class="pipe-node active">
                <strong>{{ t('2 · 测试验收', '2 · Test QA') }}</strong>
                <span>kb-shop-test</span>
                <em>{{ t('Diff & QA 签收', 'Diff & QA sign-off') }}</em>
              </div>
              <span class="pipe-arrow">→</span>
              <div class="pipe-node prod">
                <strong>{{ t('3 · 生产审批', '3 · Prod Gate') }}</strong>
                <span>kb-shop-prod</span>
                <em>{{ t('实时进度 & 回滚', 'Rollout & rollback') }}</em>
              </div>
            </div>
          </a>

          <!-- Card 5: Span 3 — Secret Vault -->
          <a class="kb-bento-card span-3" :href="link('guide/secret-vault')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('密钥保险箱', 'Secret Vault') }}</span>
              <h3>{{ t('盲引用 · 零明文入上下文', 'Blind references · Zero plaintext in AI context') }}</h3>
              <p>{{ t('AI 仅见密钥字段名，运行时由控制面注入真实值并对诊断日志中的可收集密钥值做自动脱敏。', 'Agents only see key names; real values stay injected at runtime with automatic log masking.') }}</p>
            </div>
            <div class="mini-vault" aria-hidden="true">
              <div class="vault-chip">
                <small>{{ t('AI 可见', 'Agent sees') }}</small>
                <code>secretKeyRef: shop-pay-keys / PAY_SECRET</code>
              </div>
              <div class="vault-chip masked">
                <small>{{ t('日志输出', 'Log output') }}</small>
                <code>PAY_SECRET=••••••••••••</code>
              </div>
            </div>
          </a>

          <!-- Card 6: Span 3 — Multi-Service Topology & Single Binary -->
          <a class="kb-bento-card span-3" :href="link('guide/plugins')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('运维拓扑与轻量底座', 'Ops Topology & Single Binary') }}</span>
              <h3>{{ t('15 类资源运维、零交叉拓扑与单二进制部署', '15-kind ops, clean topology & single-binary architecture') }}</h3>
              <p>{{ t('支持一人多团队权限、表单/YAML 运维编辑与多微服务链路聚焦；单二进制即开即用，网关与镜像仓通过开放插件中心解耦。', 'Multi-team RBAC, form/YAML editing, and focused microservice topology in one binary with open Helm/plugin extensions.') }}</p>
            </div>
            <div class="mini-pills" aria-hidden="true">
              <span>{{ t('15 类 K8s 资源运维', '15 K8s Resource Kinds') }}</span>
              <span>{{ t('多微服务零交叉拓扑', 'Zero-Crossing Topology') }}</span>
              <span>{{ t('一人多团队独立角色', 'Multi-Team Roles') }}</span>
              <span>{{ t('单二进制 · 开放插件', 'Single Binary · Plugins') }}</span>
            </div>
          </a>
        </div>
      </section>

      <!-- ================= BAND 5: INTERACTIVE DEMO ================= -->
      <ExperienceSandbox id="demo" :locale="locale" mode="release" />

      <!-- ================= BAND 6: QUICKSTART + ROLE ENTRY ================= -->
      <section id="install" class="kb-band kb-onboarding">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('快速上手', 'Get Started') }}</p>
          <h2>{{ t('三步跑通团队的 AI 云原生交付闭环', 'Launch your governed AI delivery loop in 3 steps') }}</h2>
          <p>{{ t('单二进制 60 秒即可在现有开发集群或单机 k3s 上跑起来，先拿一个核心服务试点即可。', 'Start in 60 seconds on an existing dev cluster or single-node k3s — pilot with one service first.') }}</p>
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
            '管控范围说明：KubeBerth 护栏与内置 /mcp 仅覆盖经平台发起的请求，请在 Agent 工作区中隔离其他高权限集群凭据；团队登记的外部 MCP 仅分发零明文模板，其权限控制由目标 MCP 服务端独立负责。',
            'Scope note: KubeBerth guardrails and built-in /mcp govern requests routed through KubeBerth. Isolate other cluster credentials from the agent workspace; external cataloged MCPs ship credential-free templates whose permissions are enforced by the target MCP server.'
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
