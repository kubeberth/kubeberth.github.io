<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import ConsoleShowcase from './ConsoleShowcase.vue'
import ExperienceSandbox from './ExperienceSandbox.vue'
import { cutLength } from './demoFilm'
import { TRY_LAUNCHER_FILE, TRY_LAUNCHER_SHA256 } from './tryLauncherMeta'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => (en.value ? english : zh)
const link = (path: string) => withBase((en.value ? '/en/' : '/') + path)

const INSTALL_VERSION = 'v0.1.1'
const INSTALL_SH_SHA256 = 'a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253'
const CNB_RELEASE_BASE = 'https://cnb.cool/kubeberth/releases/-/releases/download'

type InstallPath = 'trial' | 'manual'
type InstallMode = 'cn' | 'global' | 'offline'
type TrialRegion = 'cn' | 'global'
const defaultInstallMode = (isEn: boolean): InstallMode => (isEn ? 'global' : 'cn')
const installPath = ref<InstallPath>('trial')
const trialRegion = ref<TrialRegion>(props.locale === 'en' ? 'global' : 'cn')
const installMode = ref<InstallMode>(defaultInstallMode(props.locale === 'en'))
const showTrialCmd = ref(false)
watch(() => props.locale, (next) => {
  installMode.value = defaultInstallMode(next === 'en')
  trialRegion.value = next === 'en' ? 'global' : 'cn'
  copied.value = false
})
const installPathTabs = computed<Array<{ id: InstallPath; label: string }>>(() => [
  { id: 'trial', label: t('单机体验', 'Single-Host Trial') },
  { id: 'manual', label: t('自定义安装', 'Custom Install') },
])
const installTabs = computed<Array<{ id: InstallMode; label: string }>>(() => [
  { id: 'cn', label: t('国内在线', 'China Online') },
  { id: 'global', label: t('国际在线', 'Global Online') },
  { id: 'offline', label: t('离线安装', 'Offline') },
])
const TRUSTED_PROD_ORIGIN = 'https://kubeberth.github.io'
function resolveTrustedTrialOrigin(): { origin: string; isLocalPreview: boolean } {
  if (typeof window === 'undefined') {
    return { origin: TRUSTED_PROD_ORIGIN, isLocalPreview: false }
  }
  const origin = window.location.origin
  if (origin === TRUSTED_PROD_ORIGIN) {
    return { origin, isLocalPreview: false }
  }
  if (/^http:\/\/(?:127\.0\.0\.1|localhost)(?::\d{1,5})?$/.test(origin)) {
    return { origin, isLocalPreview: true }
  }
  return { origin: TRUSTED_PROD_ORIGIN, isLocalPreview: false }
}
const trialOriginInfo = ref<{ origin: string; isLocalPreview: boolean }>({
  origin: TRUSTED_PROD_ORIGIN,
  isLocalPreview: false,
})
onMounted(() => {
  trialOriginInfo.value = resolveTrustedTrialOrigin()
})
function buildTrialCommand(region: 'cn' | 'global'): string {
  const { origin, isLocalPreview } = trialOriginInfo.value
  const url = `${origin}/${TRY_LAUNCHER_FILE}`
  const protoFlag = isLocalPreview
    ? "--proto '=http' --proto-redir '=http'"
    : "--proto '=https' --proto-redir '=https'"
  return `(umask 077 && f=$(mktemp "\${TMPDIR:-/tmp}/kb-try.XXXXXX") && trap 'rm -f "$f"' EXIT HUP INT TERM && curl -qfsSL ${protoFlag} ${url} -o "$f" && printf '%s  %s\\n' ${TRY_LAUNCHER_SHA256} "$f" | (if command -v sha256sum >/dev/null 2>&1; then sha256sum -c -; else shasum -a 256 -c -; fi) && sh "$f" --${region})`
}
const trialCommands = computed(() => ({
  cn: buildTrialCommand('cn'),
  global: buildTrialCommand('global'),
}))
const verifyAndRun = (scriptUrl: string, extraEnv = '') =>
  `curl -qfsSL --proto '=https' --proto-redir '=https' ${scriptUrl} -o install.sh && (printf '%s  install.sh\\n' ${INSTALL_SH_SHA256} | if command -v sha256sum >/dev/null; then sha256sum -c -; else shasum -a 256 -c -; fi) && ${extraEnv}KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=${INSTALL_VERSION} sh ./install.sh && "$HOME/.local/bin/kubeberth" version`

const installCommands = {
  cn: verifyAndRun(
    `${CNB_RELEASE_BASE}/${INSTALL_VERSION}/install.sh`,
    `KUBEBERTH_RELEASE_BASE=${CNB_RELEASE_BASE} `
  ),
  global: verifyAndRun('https://kubeberth.github.io/install.sh'),
  offline: `KUBEBERTH_OFFLINE_DIR="$PWD" KUBEBERTH_INSTALL_DIR="$HOME/.local/bin" KUBEBERTH_VERSION=${INSTALL_VERSION} sh ./install.sh && "$HOME/.local/bin/kubeberth" version`,
}
const installCmd = computed(() => {
  if (installPath.value === 'trial') {
    return trialCommands.value[trialRegion.value]
  }
  return installCommands[installMode.value]
})
const installOfflineFiles = computed(() => [
  'install.sh',
  'sha256sums.txt',
  t('对应平台二进制（如 kubeberth-linux-amd64）', 'Target binary (e.g. kubeberth-linux-amd64)'),
])
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

function selectInstallPath(path: InstallPath) {
  installPath.value = path
  copied.value = false
}

function selectInstallMode(mode: InstallMode) {
  installMode.value = mode
  copied.value = false
}

function onInstallPathKeydown(ev: KeyboardEvent, idx: number) {
  const list = installPathTabs.value
  let nextIdx = -1
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') nextIdx = (idx + 1) % list.length
  else if (ev.key === 'Home') nextIdx = 0
  else if (ev.key === 'End') nextIdx = list.length - 1
  if (nextIdx < 0) return
  ev.preventDefault()
  selectInstallPath(list[nextIdx].id)
  const el = document.querySelector<HTMLButtonElement>(`[data-testid="install-path-${list[nextIdx].id}"]`)
  el?.focus()
}

function onInstallTabKeydown(ev: KeyboardEvent, idx: number) {
  const list = installTabs.value
  let nextIdx = -1
  if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % list.length
  else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + list.length) % list.length
  else if (ev.key === 'Home') nextIdx = 0
  else if (ev.key === 'End') nextIdx = list.length - 1
  if (nextIdx < 0) return
  ev.preventDefault()
  selectInstallMode(list[nextIdx].id)
  const el = document.querySelector<HTMLButtonElement>(`[data-testid="install-src-${list[nextIdx].id}"]`)
  el?.focus()
}

async function copyInstall() {
  if (!installCmd.value) return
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

const proofMetrics = computed(() => [
  {
    value: '6+',
    label: t('内置与团队规范 Skill', 'Curated & Team Skills'),
    sub: t('随接入包与 kubeberth sync 同步', 'Access Pack & sync delivery'),
  },
  {
    value: '15',
    label: t('类 K8s 运维资源全纳管', 'Kubernetes Resource Kinds'),
    sub: t('表单/YAML 运维 + 多微服务零交叉拓扑', 'Form/YAML ops + zero-crossing topology'),
  },
  {
    value: '12',
    label: t('类资源不可变发布快照', 'Kind Release Snapshots'),
    sub: t('Diff 预览 · 居中滚动监控 · 配置回退', 'Diff preview · live rollout · config rollback'),
  },
  {
    value: '0',
    label: t('明文密钥入 AI 上下文', 'Plaintext Secrets in AI'),
    sub: t('单二进制部署 · 规则与凭据严格分离', 'Single binary · rules & creds separated'),
  },
])

type StageKey = 'onboard' | 'govern' | 'promote' | 'deliver'
const activeStage = ref<StageKey>('onboard')

const loopStages = computed(() => [
  {
    key: 'onboard' as StageKey,
    num: '01',
    stage: t('开发接入', 'Onboard'),
    title: t('领包即开工：Skill + MCP + 隔离沙箱', 'Claim Pack & Code: Skills + MCP + Sandbox'),
    summary: t(
      '团队管理员在「团队与权限」一次配好内置与自定义工程 Skill、零明文外部 MCP 目录与项目空间授权；成员领取接入包后一行脚本装配本机客户端，后续更新规范运行 kubeberth sync 即可免轮换 Token 同步。',
      'Curate team Skills, credential-free MCP templates, and project space grants under Teams & Access. Developers configure their local client in one command and refresh updated rules via kubeberth sync without rotating tokens.'
    ),
    bullets: [
      t('仅根目录 kubeconfig.yaml 含私有凭据（0600 本机保存）', 'Only root kubeconfig.yaml carries credentials (0600 local)'),
      t('内置 6 套云原生 Skill + 团队自定义 + HTTPS/GitHub 快照导入', '6 built-in cloud-native Skills + team custom & URL snapshot import'),
      t('MCP 模板强禁明文密钥，敏感头强制 ${KB_TOKEN} / ${ENV_VAR}', 'MCP templates reject plaintext secrets, enforcing ${ENV_VAR} placeholders'),
    ],
    docPath: 'guide/ai-kit',
    docLabel: t('阅读团队 AI 接入包指南', 'Read Team AI Kit guide'),
  },
  {
    key: 'govern' as StageKey,
    num: '02',
    stage: t('开发态治理', 'Govern'),
    title: t('代理实时 403 护栏与 15 类资源运维纳管', 'Real-Time 403 Guardrails & 15-Kind Live Ops'),
    summary: t(
      'AI 发起的所有经平台 kubectl 与 /mcp 调用先过护栏代理：生产锁与超额资源实时 403 并附带申请入口；团队双层预算硬校验防刷爆集群；运维人员一屏掌控 15 类资源与零交叉调用拓扑。',
      'Every proxied kubectl and /mcp request is checked in real time: prod locks and policy breaches return 403 with request paths, team budgets cap cumulative usage, and operators manage 15 resource kinds + topology.'
    ),
    bullets: [
      t('越权写生产、直建大 PVC / NodePort / hostPath 实时返回 403', 'Direct prod writes, large PVCs, NodePorts, and hostPath return 403'),
      t('双层配额硬校验（团队总预算 ≥ 空间配额和），≥85% 工作台预警', 'Hard team budget caps with ≥85% alerts across multi-team roles'),
      t('15 类 K8s 资源表单/YAML 编辑 + 密钥保险箱盲引脱敏', '15-kind form/YAML editing + Secret Vault blind refs & log redaction'),
    ],
    docPath: 'guide/guardrail-proxy',
    docLabel: t('了解护栏与审批机制', 'Explore guardrails & approvals'),
  },
  {
    key: 'promote' as StageKey,
    num: '03',
    stage: t('分级推进', 'Promote'),
    title: t('12 类资源不可变发布、实时监控与受管配置回退', '12-Kind Immutable Releases, Rollout & Config Rollback'),
    summary: t(
      '应用在开发空间跑通后打包受管配置快照，按「开发定版 → 测试确认 → 生产审批」受控晋级；发布前执行配额预检，工作负载就绪后才标为线上，回滚仅恢复可管理配置并保留既有数据卷。',
      'Cut managed configuration snapshots from dev through test sign-off to production approval with quota preflight. Releases mark live only when workloads are ready; rollback restores managed configs while retaining existing PVCs.'
    ),
    bullets: [
      t('快照覆盖 Deployment / StatefulSet / Ingress / HPA / PDB 等受管对象', 'Snapshots cover managed workloads, routes, HPA & PDB objects'),
      t('部署前执行配额预检并预览目标环境 YAML Diff，生产发布需人工审批', 'Runs quota preflight and target YAML Diff with human prod approval'),
      t('回滚仅恢复平台可管理的配置快照，保留既有 PVC 数据卷', 'Rollback restores managed configuration snapshots only (PVCs retained)'),
    ],
    docPath: 'guide/releases',
    docLabel: t('查看发布与回滚手册', 'Read release & rollback guide'),
  },
  {
    key: 'deliver' as StageKey,
    num: '04',
    stage: t('对外交付', 'Deliver'),
    title: t('白盒 Helm Chart 捕获与现场离线交付', 'White-Box Helm Export & Air-Gapped Delivery'),
    summary: t(
      '无需从零手写复杂 Chart 模板——直接从已验证的运行态捕获导出干净可读的标准 Helm Chart 与离线交付包，无缝衔接客户 GitOps 流水线，或用 kubeberth deliver 快速交付客户现场。',
      'Capture verified running workloads directly into readable standard Helm charts and offline bundles — hand off cleanly to customer GitOps pipelines or deploy on-site with kubeberth deliver.'
    ),
    bullets: [
      t('导出标准 .tgz Helm Chart，支持 helm template 本地白盒审计', 'Exports clean .tgz Helm charts verifiable with helm template'),
      t('支持离线归档包（Chart + 镜像清单），适配受限内网现场交付', 'Builds offline bundles with image lists for air-gapped environments'),
      t('单二进制附带 kubeberth deliver 轻量模式，无需先搭重型底座', 'Single binary includes kubeberth deliver for lightweight on-site delivery'),
    ],
    docPath: 'reference/cli',
    docLabel: t('查看 CLI 与交付命令', 'View CLI & delivery commands'),
  },
])

const currentStage = computed(() => loopStages.value.find((s) => s.key === activeStage.value) ?? loopStages.value[0])

const compareRows = computed(() => [
  {
    dim: t('AI 接入与团队规范', 'AI Onboarding & Rules'),
    oldTitle: t('规范散落、各自拼凑', 'Ad-hoc per developer'),
    oldDesc: t('每人自己找 Prompt、配 MCP，新人上手慢，Dockerfile/探针/迁移风格五花八门。', 'Everyone configures prompts and MCPs manually, producing inconsistent manifests and probes.'),
    newTitle: t('团队 Skill + MCP 统一随包下发', 'Unified Team AI Kit'),
    newDesc: t('内置 6 套精选 Skill + 团队自定义 + 零明文 MCP 目录，领包即统一，支持 kubeberth sync 免轮换同步。', 'Curated + team Skills and credential-free MCP catalogs ship in every Access Pack with kubeberth sync.'),
  },
  {
    dim: t('集群权限与资源护栏', 'Access & Guardrails'),
    oldTitle: t('裸给高权 kubeconfig', 'Raw cluster-admin risk'),
    oldDesc: t('AI 一句幻觉就可能误改共享命名空间或删库，绕过审批直建大额 PVC 与 NodePort。', 'One hallucination can break shared workloads or create unchecked PVCs and NodePorts.'),
    newTitle: t('空间隔离 + 实时 403 + 双层预算', 'Scoped Sandbox + Live 403'),
    newDesc: t('按人按空间隔离授权、生产写锁默认开启；越权实时返回 403 与申请路径，团队预算硬校验 ≥85% 预警。', 'Per-member space grants, prod write locks, real-time 403 request paths, and hard team budgets.'),
  },
  {
    dim: t('密钥安全与审计溯源', 'Secrets & Audit Trail'),
    oldTitle: t('明文泄密、出事查无此人', 'Leaked keys & blind logs'),
    oldDesc: t('Secret 明文直接进入对话上下文与终端日志，团队共用 kubeconfig 无法追责。', 'Plaintext secrets leak into AI prompts/logs while shared kubeconfigs hide ownership.'),
    newTitle: t('密钥盲引脱敏 + 任务级全审计', 'Blind Vault + Task Audit'),
    newDesc: t('AI 仅见 secretKeyRef 字段名，日志自动脱敏；每次 403 拦截、MCP 调用与审批按成员与任务号完整留痕。', 'Agents see key names only with masked logs; every 403 block, MCP call, and approval is traceable.'),
  },
  {
    dim: t('多环境发布与运维', 'Promotion & Operations'),
    oldTitle: t('手写 YAML、盲推线上', 'Manual pushes & blind drift'),
    oldDesc: t('开发测试生产配置漂移，出了问题缺少快照与可视化回滚，运维接手困难。', 'Config drift across environments with no snapshots, rollout visibility, or safe rollback.'),
    newTitle: t('12 类快照晋级 + 15 类资源运维', '12-Kind Releases + 15-Kind Ops'),
    newDesc: t('Dev → Test 验收 → Prod 审批，居中实时追踪滚动进度并保留 PVC，控制台一屏纳管 15 类资源与拓扑。', 'Dev → Test QA → Prod approval with live rollout modal, PVC retention, 15-kind ops & topology.'),
  },
])

const quicksteps = computed(() => [
  {
    num: '01',
    title: t('启动单二进制控制面', 'Launch single binary control plane'),
    desc: t('自带内嵌控制台与 SQLite（生产可切 PG/MySQL），控制台与集群组件分阶段就绪。', 'Embedded console + SQLite (or Postgres/MySQL); console and cluster components become ready in stages.'),
  },
  {
    num: '02',
    title: t('配好预算、生产锁与团队 Skill', 'Set budgets, prod locks & Skills'),
    desc: t('接入现有 Kubernetes / k3s，设定团队双层配额、审批策略，并勾选团队默认 Skill 与 MCP。', 'Connect Kubernetes/k3s, configure team budgets and approval rules, and bind default Skills & MCPs.'),
  },
  {
    num: '03',
    title: t('成员领包，AI 受控开发到上线', 'Claim pack & ship to prod'),
    desc: t('开发者一键装配 Cursor / Claude Code / Codex / Antigravity，在护栏内自测并走通道安全发布。', 'Developers onboard Cursor, Claude Code, Codex, or Antigravity and promote safely through release tracks.'),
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
    desc: t('基于标准 MCP / OpenAPI 集成工具；在「集群管理」维护网关，在「平台设置」管理共享镜像仓库与可选扩展，项目内直接构建。', 'Integrate via MCP/OpenAPI. Manage gateways in Clusters, shared registries and optional extensions in Platform Settings, and build inside project spaces.'),
    icon: 'M12 3v6m0 6v6M3 12h6m6 0h6M5.6 5.6l4.2 4.2m4.4 4.4 4.2 4.2m0-12.8-4.2 4.2m-4.4 4.4-4.2 4.2',
    links: [
      { label: 'OpenAPI & MCP', path: 'reference/openapi-mcp' },
      { label: t('集群组件与扩展', 'Components & extensions'), path: 'guide/plugins' },
      { label: t('团队试点手册', 'Team pilot guide'), path: 'guide/pilot' },
    ],
  },
])
</script>

<template>
  <main class="kb-home" :class="{ 'kb-english': en }">
    <!-- ================= BAND 1: HERO + INLINE ECOSYSTEM + CONSOLE SHOWCASE ================= -->
    <div class="kb-intro">
      <div class="kb-hero-bg" aria-hidden="true"></div>
      <section class="kb-width kb-hero">
        <a class="kb-release-pill" :href="link('guide/ai-kit')">
          <span class="pill-dot" aria-hidden="true"></span>
          <span>{{ t('Apache 2.0 开源 · AI 时代云原生开发与交付平台', 'Open Source · Apache 2.0 · AI-Native Cloud-Native Delivery') }}</span>
          <span class="pill-arrow" aria-hidden="true">→</span>
        </a>

        <h1 class="kb-hero-title">
          <span class="kb-title-intro">{{ t('重新定义 AI 时代的', 'Cloud-Native Delivery,') }}</span>
          <span class="kb-title-focus">{{ t('云原生研发与交付', 'Redefined for the AI Era') }}</span>
        </h1>

        <p class="kb-hero-lead">
          <template v-if="!en">
            <span>成员在「我的工作空间」看项目与日志、通过本地 AI 工具接入开发；负责人推进测试与交接；管理员审批发布与管理集群。</span>
          </template>
          <template v-else>Members inspect assigned spaces and logs while coding via local AI tools; leads coordinate testing and handoff; admins approve releases and manage clusters.</template>
        </p>

        <div class="kb-actions">
          <a class="kb-button kb-primary" href="#demo">
            {{ t('在线体验闭环', 'Try the workflow') }}
            <span aria-hidden="true">↓</span>
          </a>
          <a class="kb-button" :href="link('experience#film-section')">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 .7 6 2L17 9 Q18.2 10 17 11L6 18 Q4 19.3 4 17Z"/></svg>
            {{ t('观看演示', 'Watch demo') }} · {{ cutLength(locale) }}
          </a>
          <a class="kb-button kb-ghost" href="#install">{{ t('一行命令安装', 'Install KubeBerth') }} ↓</a>
        </div>

        <ul class="kb-hero-eco" :aria-label="t('原生兼容主流 AI 编程工具与云原生底座', 'Works with leading AI coding tools and cloud-native infrastructure')">
          <li class="eco-label">{{ t('原生兼容', 'Built for') }}</li>
          <li v-for="item in ecosystem" :key="item.name">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path :d="item.icon" />
            </svg>
            <span>{{ item.name }}</span>
          </li>
        </ul>

        <div class="kb-hero-showcase">
          <ConsoleShowcase :locale="locale" />
        </div>
      </section>
    </div>

    <!-- ================= BAND 2: ENGINEERING PROOF STRIP ================= -->
    <div class="kb-proof-band">
      <div class="kb-width kb-proof-grid">
        <div v-for="m in proofMetrics" :key="m.label" class="kb-proof-item">
          <strong class="proof-val">{{ m.value }}</strong>
          <div class="proof-meta">
            <span>{{ m.label }}</span>
            <small>{{ m.sub }}</small>
          </div>
        </div>
      </div>
    </div>

    <!-- ================= BAND 3: INTERACTIVE 4-STEP DELIVERY LOOP STAGE ================= -->
    <section class="kb-loop-stage" aria-labelledby="kb-loop-heading">
      <div class="kb-loop-grid-bg" aria-hidden="true"></div>
      <div class="kb-width kb-loop-inner">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('四步新模式全景', 'The New Delivery Loop') }}</p>
          <h2 id="kb-loop-heading">{{ t('从开发到生产，四步闭环走到底', 'Onboard → Govern → Promote → Deliver in one loop') }}</h2>
          <p>{{ t('点选下方任意阶段，看清 KubeBerth 如何把 AI 规范、护栏治理、不可变发布与白盒交付串成工程闭环。', 'Select any stage below to see how KubeBerth connects AI onboarding, guardrails, immutable promotion, and Helm delivery.') }}</p>
        </div>

        <!-- Step selector rail -->
        <div class="kb-stage-rail" role="tablist" :aria-label="t('研发交付四阶段', 'Four delivery stages')">
          <button
            v-for="s in loopStages"
            :key="s.key"
            type="button"
            role="tab"
            :data-testid="`loop-stage-${s.key}`"
            :aria-selected="activeStage === s.key"
            :class="{ active: activeStage === s.key }"
            @click="activeStage = s.key"
          >
            <span class="rail-num">{{ s.num }}</span>
            <span class="rail-text">
              <strong>{{ s.stage }}</strong>
              <small>{{ s.key === 'onboard' ? t('领包即开工', 'Claim Pack') : s.key === 'govern' ? t('护栏与运维', 'Guardrails') : s.key === 'promote' ? t('发布与回滚', 'Promote') : t('白盒交付', 'Helm Export') }}</small>
            </span>
          </button>
        </div>

        <!-- Stage split panel: left story + right live engineering visual -->
        <div class="kb-stage-panel">
          <div class="kb-stage-copy">
            <span class="stage-chip">{{ currentStage.num }} · {{ currentStage.stage }}</span>
            <h3>{{ currentStage.title }}</h3>
            <p class="stage-summary">{{ currentStage.summary }}</p>
            <ul class="stage-bullets">
              <li v-for="b in currentStage.bullets" :key="b">
                <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>
                <span>{{ b }}</span>
              </li>
            </ul>
            <a class="stage-link" :href="link(currentStage.docPath)">
              {{ currentStage.docLabel }} <span aria-hidden="true">→</span>
            </a>
          </div>

          <div class="kb-stage-visual" aria-live="polite">
            <!-- Visual 1: Onboard AI Access Pack Tree & Sync -->
            <div v-if="activeStage === 'onboard'" class="stage-card">
              <div class="sc-bar">
                <span class="sc-dots"><i></i><i></i><i></i></span>
                <span class="sc-title">shop-core-ai-pack.zip · hash c93e890db9ec</span>
                <span class="sc-pill ok">{{ t('规则与凭据分离', 'Zero-Leak Split') }}</span>
              </div>
              <div class="sc-tree">
                <div class="tree-row is-priv">
                  <span class="t-badge red">0600</span>
                  <code>kubeconfig.yaml</code>
                  <em>{{ t('唯一私密凭据 · 仅存本机', 'Private cred · local only') }}</em>
                </div>
                <div class="tree-row">
                  <span class="t-badge indigo">SKILL</span>
                  <code>skills/dockerfile-production-ready/SKILL.md</code>
                  <em>{{ t('官方内置', 'Built-in') }}</em>
                </div>
                <div class="tree-row">
                  <span class="t-badge indigo">SKILL</span>
                  <code>skills/k8s-workload-standards/SKILL.md</code>
                  <em>{{ t('官方内置', 'Built-in') }}</em>
                </div>
                <div class="tree-row">
                  <span class="t-badge cyan">TEAM</span>
                  <code>skills/shop-go-microservice/SKILL.md</code>
                  <em>{{ t('团队规范', 'Team custom') }}</em>
                </div>
                <div class="tree-row">
                  <span class="t-badge emerald">MCP</span>
                  <code>mcp/mcp.template.json</code>
                  <em>${KB_TOKEN} · ${LOKI_MCP_TOKEN}</em>
                </div>
              </div>
              <div class="sc-cmd">
                <span class="prompt">$</span>
                <code>./install-ai-env.sh --client auto && kubeberth sync</code>
              </div>
            </div>

            <!-- Visual 2: Guardrail Proxy Split & 15-Kind Ops -->
            <div v-else-if="activeStage === 'govern'" class="stage-card">
              <div class="sc-bar">
                <span class="sc-dots"><i></i><i></i><i></i></span>
                <span class="sc-title">guardrail-proxy · ns/kb-shop-dev</span>
                <span class="sc-pill warn">{{ t('护栏严格模式', 'Strict Guardrails') }}</span>
              </div>
              <div class="sc-logs">
                <div class="log-row bad">
                  <span class="code-bad">403</span>
                  <code>kubectl apply -n kb-shop-prod</code>
                  <em>{{ t('生产写入锁已拦截', 'Prod lock denied') }}</em>
                </div>
                <div class="log-row bad">
                  <span class="code-bad">403</span>
                  <code>kind: PVC (50Gi) / hostPath</code>
                  <em>{{ t('请走 request_storage', 'Use request_storage') }}</em>
                </div>
                <div class="log-row ok">
                  <span class="code-ok">200</span>
                  <code>deploy/order-api + secretKeyRef</code>
                  <em>{{ t('开发空间放行 · 已入审计', 'Allowed & audited') }}</em>
                </div>
              </div>
              <div class="sc-meter">
                <div class="meter-head">
                  <span>{{ t('电商核心组 · 团队双层预算监控', 'E-Commerce Team · Budget Guard') }}</span>
                  <strong>{{ t('Pod 90/100 (90% 预警)', 'Pods 90/100 (90% Alert)') }}</strong>
                </div>
                <div class="meter-track"><div class="meter-fill" style="width: 90%"></div></div>
                <div class="meter-tags">
                  <span>Deployment</span><span>StatefulSet</span><span>HPA</span><span>PDB</span><span>Ingress</span><span>NetworkPolicy</span><span>+9 Kinds</span>
                </div>
              </div>
            </div>

            <!-- Visual 3: 3-Stage Promotion & Live Rollout Modal -->
            <div v-else-if="activeStage === 'promote'" class="stage-card">
              <div class="sc-bar">
                <span class="sc-dots"><i></i><i></i><i></i></span>
                <span class="sc-title">{{ t('电商核心平台 · v1.0.1 滚动发布监控', 'Shop Core · v1.0.1 Live Rollout') }}</span>
                <span class="sc-pill ok">{{ t('12 类快照 · PVC 保留', '12-Kind · PVC Kept') }}</span>
              </div>
              <div class="sc-stages-mini">
                <div class="sm-box done"><strong>1. Dev</strong><span>v1.0.1</span></div>
                <span class="sm-arrow">→</span>
                <div class="sm-box done"><strong>2. Test QA</strong><span>{{ t('已验收', 'Verified') }}</span></div>
                <span class="sm-arrow">→</span>
                <div class="sm-box active"><strong>3. Prod</strong><span>{{ t('滚动升级中', 'Rolling out') }}</span></div>
              </div>
              <div class="sc-rollout-list">
                <div class="ro-row">
                  <code>api-gateway</code>
                  <div class="ro-bar"><i style="width:100%"></i></div>
                  <span class="ro-ok">2/2 Ready</span>
                </div>
                <div class="ro-row">
                  <code>order-api</code>
                  <div class="ro-bar"><i style="width:100%"></i></div>
                  <span class="ro-ok">2/2 Ready</span>
                </div>
                <div class="ro-row">
                  <code>payment-svc</code>
                  <div class="ro-bar"><i style="width:100%"></i></div>
                  <span class="ro-ok">1/1 Ready</span>
                </div>
                <div class="ro-row">
                  <code>shop-db-pvc (20Gi)</code>
                  <span class="ro-retain">{{ t('既有生产数据卷原样保留', 'Existing PVC retained untouched') }}</span>
                </div>
              </div>
            </div>

            <!-- Visual 4: White-Box Helm & Offline Delivery -->
            <div v-else class="stage-card">
              <div class="sc-bar">
                <span class="sc-dots"><i></i><i></i><i></i></span>
                <span class="sc-title">shop-core-1.0.1-offline.tar.gz</span>
                <span class="sc-pill info">{{ t('白盒 Helm + 离线包', 'Helm + Air-Gapped') }}</span>
              </div>
              <div class="sc-tree">
                <div class="tree-row">
                  <span class="t-badge indigo">CHART</span>
                  <code>charts/shop-core-1.0.1.tgz</code>
                  <em>{{ t('标准可读模板', 'Readable templates') }}</em>
                </div>
                <div class="tree-row">
                  <span class="t-badge cyan">VALUES</span>
                  <code>values.yaml (domain / replicas / secretRefs)</code>
                  <em>{{ t('按客户覆写', 'Site overrides') }}</em>
                </div>
                <div class="tree-row">
                  <span class="t-badge emerald">IMAGES</span>
                  <code>images.manifest.json (sha256 pinned)</code>
                  <em>{{ t('离线镜像清单', 'Pinned digests') }}</em>
                </div>
              </div>
              <div class="sc-cmd">
                <span class="prompt">$</span>
                <code>kubeberth deliver --bundle ./shop-core-1.0.1-offline.tar.gz</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="kb-width">
      <!-- ================= BAND 4: DIMENSION-BY-DIMENSION PARADIGM MATRIX ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('研发交付范式升级', 'Why KubeBerth') }}</p>
          <h2>{{ t('告别裸连与割裂，建立工程级 AI 交付闭环', 'Leave raw kubeconfigs & ad-hoc AI setups behind') }}</h2>
          <p>{{ t('当写代码越来越快，交付瓶颈不再是编码速度，而是团队规范失控、共享集群裸奔与线上变更风险。', 'When AI writes code in minutes, the real bottleneck is inconsistent standards, unsafe shared clusters, and risky manual deploys.') }}</p>
        </div>

        <div class="kb-matrix">
          <div class="kb-matrix-head">
            <span>{{ t('核心维度', 'Dimension') }}</span>
            <span class="mh-old">
              <i aria-hidden="true">×</i>
              {{ t('传统裸连与割裂模式', 'Raw kubeconfig & ad-hoc setup') }}
            </span>
            <span class="mh-new">
              <i aria-hidden="true">✓</i>
              {{ t('接入 KubeBerth 闭环之后', 'With KubeBerth') }}
            </span>
          </div>
          <div v-for="row in compareRows" :key="row.dim" class="kb-matrix-row">
            <div class="mr-dim">{{ row.dim }}</div>
            <div class="mr-cell is-old">
              <strong>{{ row.oldTitle }}</strong>
              <p>{{ row.oldDesc }}</p>
            </div>
            <div class="mr-cell is-new">
              <strong>{{ row.newTitle }}</strong>
              <p>{{ row.newDesc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ================= BAND 5: HIGH-CRAFT VISUAL BENTO GRID ================= -->
      <section class="kb-band">
        <div class="kb-band-head">
          <p class="kb-label">{{ t('平台核心能力', 'Platform Capabilities') }}</p>
          <h2>{{ t('把 Skill、MCP、护栏、运维与发布装进一个轻量控制面', 'Skills, MCP, guardrails, ops, and releases in one lightweight control plane') }}</h2>
          <p>{{ t('不是堆砌按钮的传统 K8s 面板，而是为 AI 协作研发和企业生产兜底重构的云原生交付平台。', 'Purpose-built for engineering teams adopting AI coding agents on shared Kubernetes clusters.') }}</p>
        </div>

        <div class="kb-bento">
          <!-- Card 1: Span 4 — Team AI Kit -->
          <a class="kb-bento-card span-4" :href="link('guide/ai-kit')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('团队 Skill 与 MCP', 'Team AI Kit') }}</span>
              <h3>{{ t('把团队工程规范和受控 MCP 打包随接入包下发', 'Ship team Skills & governed MCPs inside every Access Pack') }}</h3>
              <p>{{ t('内置 6 套云原生精选 Skill，支持团队自定义与 HTTPS/GitHub 导入；MCP 强制零明文占位符，规则层与私有 kubeconfig 严格分离，支持 kubeberth sync 免轮换同步。', '6 built-in cloud-native Skills plus team custom/URL imports. MCP templates enforce ${ENV_VAR} placeholders, keep rules separate from kubeconfig, and sync via kubeberth sync.') }}</p>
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

          <!-- Card 3: Span 2 — Team Budgets & Tri-color approvals -->
          <a class="kb-bento-card span-2" :href="link('guide/tri-color-approvals')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('审批与预算', 'Approvals & Budgets') }}</span>
              <h3>{{ t('双层配额 + 三色审批', 'Team budgets & tri-color gates') }}</h3>
              <p>{{ t('团队总预算硬校验、≥85% 高水位预警，小额自动放行与高危人工审批自动协同。', 'Hard team budget caps with ≥85% alerts alongside automatic low-risk and manual high-risk approvals.') }}</p>
            </div>
            <div class="mini-traffic" aria-hidden="true">
              <div class="traffic-row green"><i></i><span>{{ t('绿灯 · 小额存储按上限放行', 'Green · Small PVC auto-allowed') }}</span></div>
              <div class="traffic-row amber"><i></i><span>{{ t('黄灯 · 预算 ≥85% & 临时租期', 'Amber · Budget ≥85% & route lease') }}</span></div>
              <div class="traffic-row red"><i></i><span>{{ t('红灯 · 大存储与生产人工核准', 'Red · Large PVC & prod approval') }}</span></div>
            </div>
          </a>

          <!-- Card 4: Span 4 — Release Tracks & Rollback -->
          <a class="kb-bento-card span-4" :href="link('guide/releases')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('版本发布与回滚', 'Releases & Rollback') }}</span>
              <h3>{{ t('12 类资源不可变快照，实时监控升级与受管配置回退', '12-kind immutable snapshots with live rollout monitor & config rollback') }}</h3>
              <p>{{ t('覆盖 Deployment/StatefulSet/Ingress/HPA/PDB 等 12 类资源与镜像摘要锁定。发布与回退均支持 YAML Diff、居中实时滚动状态追踪，并默认保留既有生产 PVC（不回滚卷内业务数据）。', 'Snapshots 12 K8s resource kinds with pinned digests, manifest diffs, centered live rollout status modals, and managed config rollback while retaining existing PVCs.') }}</p>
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
                <small>{{ t('AI 可见（仅引用名）', 'Agent sees (ref only)') }}</small>
                <code>secretKeyRef: shop-pay-keys / PAY_SECRET</code>
              </div>
              <div class="vault-chip masked">
                <small>{{ t('诊断与容器日志输出', 'Masked log output') }}</small>
                <code>PAY_SECRET=••••••••••••</code>
              </div>
            </div>
          </a>

          <!-- Card 6: Span 3 — Multi-Service Topology & Single Binary -->
          <a class="kb-bento-card span-3" :href="link('guide/plugins')">
            <div class="bento-copy">
              <span class="bento-tag">{{ t('运维拓扑与轻量底座', 'Ops Topology & Single Binary') }}</span>
              <h3>{{ t('15 类资源运维、零交叉拓扑与单二进制部署', '15-kind ops, clean topology & single-binary architecture') }}</h3>
              <p>{{ t('支持一人多团队权限、表单/YAML 运维编辑与多微服务链路聚焦；单个二进制文件部署，集群管理维护网关，平台设置管理共享仓库与可选扩展。', 'Multi-team RBAC, form/YAML editing, and focused microservice topology in one binary. Manage gateways in Clusters, shared registries and optional extensions in Platform Settings.') }}</p>
            </div>
            <div class="mini-topo" aria-hidden="true">
              <div class="topo-col">
                <span class="topo-node n-in">Ingress</span>
              </div>
              <span class="topo-link"></span>
              <div class="topo-col">
                <span class="topo-node n-svc">api-gateway</span>
                <span class="topo-node n-svc">order-api</span>
              </div>
              <span class="topo-link"></span>
              <div class="topo-col">
                <span class="topo-node n-pod">Deploy 2/2</span>
                <span class="topo-node n-vault">Vault Ref</span>
              </div>
            </div>
          </a>
        </div>
      </section>

      <!-- ================= BAND 6: INTERACTIVE SANDBOX ================= -->
      <ExperienceSandbox id="demo" :locale="locale" mode="release" />

      <!-- ================= BAND 7: LAUNCH DECK + ROLE PORTAL ================= -->
      <section id="install" class="kb-band kb-onboarding">
        <div class="kb-launch-deck">
          <div class="kb-launch-head">
            <p class="kb-label">{{ t('快速上手', 'Get Started') }}</p>
            <h2>{{ t('三步跑通团队的 AI 云原生交付闭环', 'Launch your governed AI delivery loop in 3 steps') }}</h2>
            <p>{{ t('可在现有开发集群或单机 k3s 上部署，控制台与集群组件分阶段就绪，先拿一个核心服务试点即可。', 'Deploy on an existing dev cluster or single-node k3s — console and cluster components become ready in stages. Pilot with one service first.') }}</p>
          </div>

          <div class="kb-steps-grid">
            <article v-for="s in quicksteps" :key="s.num" class="kb-step-card">
              <span class="step-num">{{ s.num }}</span>
              <h3>{{ s.title }}</h3>
              <p>{{ s.desc }}</p>
            </article>
          </div>

          <div class="kb-install-box">
            <div class="kb-install-top">
              <div class="kb-install-tabs kb-install-path-tabs" role="tablist" :aria-label="t('选择使用路径', 'Choose install path')">
                <button
                  v-for="(tab, idx) in installPathTabs"
                  :key="tab.id"
                  :id="`install-path-tab-${tab.id}`"
                  type="button"
                  role="tab"
                  :data-testid="`install-path-${tab.id}`"
                  :aria-selected="installPath === tab.id"
                  :tabindex="installPath === tab.id ? 0 : -1"
                  :class="{ active: installPath === tab.id }"
                  @click="selectInstallPath(tab.id)"
                  @keydown="onInstallPathKeydown($event, idx)"
                >
                  {{ tab.label }}
                </button>
              </div>
              <span v-if="installPath === 'trial'" class="kb-install-tag" data-testid="trial-preview-badge">
                {{ t('试用', 'Trial') }}
              </span>
            </div>

            <div
              :id="`install-panel-${installPath}`"
              role="tabpanel"
              :aria-labelledby="`install-path-tab-${installPath}`"
              class="kb-install-panel"
            >
              <template v-if="installPath === 'trial'">
                <p class="kb-install-lead">
                  {{ t('在自己的电脑运行，按提示连接空白 Linux 服务器。', 'Run on your computer and connect to a fresh Linux server when prompted.') }}
                </p>

                <div class="kb-trial-actions">
                  <button
                    type="button"
                    class="kb-trial-copy-btn"
                    data-testid="btn-copy-install"
                    :class="{ copied }"
                    @click="copyInstall"
                  >
                    <svg v-if="!copied" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                    <span>{{ copied ? t('已复制安装命令', 'Copied command') : t('复制安装命令', 'Copy install command') }}</span>
                  </button>

                  <label class="kb-trial-select-wrap">
                    <span class="sr-only">{{ t('下载源', 'Download source') }}</span>
                    <select v-model="trialRegion" class="kb-trial-select" data-testid="trial-source-select" @change="copied = false">
                      <option value="cn">{{ t('国内源 (CNB)', 'China (CNB)') }}</option>
                      <option value="global">{{ t('国际源 (GitHub)', 'Global (GitHub)') }}</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    class="kb-install-link-btn"
                    data-testid="btn-toggle-trial-cmd"
                    :aria-expanded="showTrialCmd"
                    @click="showTrialCmd = !showTrialCmd"
                  >
                    {{ showTrialCmd ? t('收起命令', 'Hide command') : t('查看命令', 'View command') }}
                  </button>
                </div>

                <p class="kb-install-meta">
                  {{ t('将安装 K3s 和 KubeBerth，保持终端连接即可访问。', 'Installs K3s and KubeBerth. Keep the terminal open to access.') }}
                </p>

                <pre v-if="showTrialCmd" class="kb-trial-cmd-pre" data-testid="trial-cmd-pre"><code data-testid="install-cmd-text">{{ installCmd }}</code></pre>

                <details class="kb-trial-details" data-testid="trial-details">
                  <summary>{{ t('要求与重连说明', 'Requirements & reconnect') }}</summary>
                  <ul>
                    <li>{{ t('适用于全新 Linux 主机（需 SSH 与 sudo 权限），在自己的 Mac / Linux / WSL 终端运行。', 'For a fresh Linux host (requires SSH and sudo access); run from your Mac, Linux, or WSL terminal.') }}</li>
                    <li>{{ t('不开放控制台公网端口，就绪后打开 http://127.0.0.1:18080；按 Ctrl+C 仅关闭本地隧道、不卸载服务，可用开始时打印的重连命令恢复。', 'No public console port is opened; open http://127.0.0.1:18080 once ready. Press Ctrl+C to close the tunnel without uninstalling, and use the reconnect command printed at start.') }}</li>
                    <li>{{ t('复制不会执行任何操作；下载或 SHA-256 校验失败即中止。已有集群、离线或生产请切换至自定义安装。', 'Copying does not run anything; aborts on download or SHA-256 mismatch. Use Custom Install for existing clusters, offline hosts, or production.') }}</li>
                  </ul>
                </details>
              </template>

              <template v-else>
                <div class="kb-install-tabs" role="tablist" :aria-label="t('选择安装来源', 'Choose install source')">
                  <button
                    v-for="(tab, idx) in installTabs"
                    :key="tab.id"
                    :id="`install-tab-${tab.id}`"
                    type="button"
                    role="tab"
                    :data-testid="`install-src-${tab.id}`"
                    :aria-selected="installMode === tab.id"
                    :tabindex="installMode === tab.id ? 0 : -1"
                    :class="{ active: installMode === tab.id }"
                    @click="selectInstallMode(tab.id)"
                    @keydown="onInstallTabKeydown($event, idx)"
                  >
                    {{ tab.label }}
                  </button>
                </div>

                <p v-if="installMode === 'cn'" class="kb-install-note">
                  {{ t(`使用 CNB 国内源在线安装 ${INSTALL_VERSION}，先下载并校验 install.sh，再安装到用户目录并输出版本。`, `Install ${INSTALL_VERSION} via CNB China mirror: download and verify install.sh, install to your user dir, and print version.`) }}
                </p>
                <p v-else-if="installMode === 'global'" class="kb-install-note">
                  {{ t(`使用 GitHub 官方源在线安装 ${INSTALL_VERSION}，先下载并校验 install.sh，再安装到用户目录并输出版本。`, `Install ${INSTALL_VERSION} via GitHub Releases: download and verify install.sh, install to your user dir, and print version.`) }}
                </p>
                <div v-else class="kb-install-offline-meta">
                  <p class="kb-install-note">
                    {{ t(`将以下 3 个同版 ${INSTALL_VERSION} 文件放入同一目录后执行（仅安装平台控制面）：`, `Place these 3 matching ${INSTALL_VERSION} files in the same directory and run (control plane only):`) }}
                  </p>
                  <ul class="kb-install-files">
                    <li v-for="f in installOfflineFiles" :key="f"><code>{{ f }}</code></li>
                  </ul>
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
                  {{ t('查看国内在线、国际在线与离线安装详单 →', 'China online, Global online & offline details →') }}
                </a>
              </template>
            </div>
          </div>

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
        </div>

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
