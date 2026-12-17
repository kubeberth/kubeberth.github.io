<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{ locale?: 'zh' | 'en' }>(), { locale: 'zh' })

const copied = ref(false)
const activeTab = ref<'guardrail' | 'vault' | 'release'>('guardrail')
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
      badge: 'v1.0 GA · Apache 2.0 Open Source · Single Static Binary',
      h1Prefix: 'Give AI Agents Kubernetes Access',
      h1Highlight: 'Without Giving Up Control',
      lead: 'Let teams deploy directly from Cursor, Claude Code, and MCP while KubeBerth enforces per-token RBAC guardrails, blind Secret Vault injection, native Gateway API routing, and immutable Dev → Test → Prod releases.',
      ctaPrimary: 'Quickstart',
      ctaPrimaryLink: '/en/guide/quickstart',
      ctaSecondary: 'Why KubeBerth?',
      ctaSecondaryLink: '/en/guide/what-is-kubeberth',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
      proofTabs: [
        {
          id: 'guardrail' as const,
          label: 'Guardrail Self-Correction',
          badge: '403 → OpenAPI',
          title: 'Block Risky kubectl Writes & Guide AI Automatically',
          desc: 'When Cursor or Claude Code attempts to create an unauthorized PVC, NodePort, or hostPath, KubeBerth intercepts the call at the proxy layer and returns a structured 403 message containing the exact OpenAPI request schema. The AI corrects itself in seconds.',
          points: [
            'Per-token isolated Kubernetes Impersonation & RBAC',
            '4 toggleable guardrails: PVC, External Exposure, hostPath, Stateful DELETE',
            'Compliant Dev requests auto-approve in 0s; non-Dev routes to IM approvers',
          ],
          link: '/en/guide/guardrail-proxy',
          linkText: 'Read Guardrail Proxy Deep Dive →',
          lines: [
            { cls: 'kb-term-dim', text: '# 1. Claude Code tries to apply a raw PVC directly via scoped kubeconfig' },
            { cls: 'kb-term-cmd', text: '$ kubectl apply -f pg-pvc.yaml' },
            { cls: 'kb-term-err', text: 'Error from server (Forbidden): KubeBerth guardrail: direct PersistentVolumeClaim creation is disabled in this Space. Request managed storage via POST https://kb.example.com/openapi/v1/requests with {"type":"storage","volumeName":"<name>","size":"20Gi","reason":"..."} and mount the approved claimName.' },
            { cls: 'kb-term-dim', text: '# 2. AI reads the 403 guidance and calls KubeBerth OpenAPI automatically' },
            { cls: 'kb-term-cmd', text: '$ curl -X POST https://kb.example.com/openapi/v1/requests -H "Authorization: Bearer $KB_TOKEN" -d \'{"type":"storage","volumeName":"pg-data","size":"10Gi","reason":"PostgreSQL data"}\'' },
            { cls: 'kb-term-ok', text: '201 Created  {"id":"req-8f2a","tier":"green","status":"auto_approved","claimName":"kb-crm-dev-pg-data","provisionedMs":42}' },
          ],
        },
        {
          id: 'vault' as const,
          label: 'Blind Secret Vault',
          badge: 'Zero LLM Leakage',
          title: 'Deploy With Production Secrets That AI Can Never Read',
          desc: 'Credentials never enter an AI prompt or chat history. KubeBerth blocks raw Secret reads, exposes only key metadata for secretKeyRef wiring, and automatically redacts vaulted values from pod logs and diagnostics.',
          points: [
            'AES-256-GCM encrypted metadata store at rest',
            'AI inspects Secret names & key schemas only — never plaintext values',
            'Automatic ***REDACTED*** masking in /openapi/v1/space/diagnose logs',
          ],
          link: '/en/guide/secret-vault',
          linkText: 'Read Blind Secret Vault Model →',
          lines: [
            { cls: 'kb-term-dim', text: '# 1. Direct Secret read is blocked by Guardrail Proxy' },
            { cls: 'kb-term-cmd', text: '$ kubectl get secret prod-db -o yaml' },
            { cls: 'kb-term-err', text: 'Error from server (Forbidden): KubeBerth Secret Vault guard: direct Secret plaintext reads/writes are disabled to prevent credential leaks to external LLMs.' },
            { cls: 'kb-term-dim', text: '# 2. AI fetches key schema via OpenAPI / MCP to wire valueFrom.secretKeyRef' },
            { cls: 'kb-term-cmd', text: '$ curl -H "Authorization: Bearer $KB_TOKEN" https://kb.example.com/openapi/v1/secrets' },
            { cls: 'kb-term-ok', text: '{"secrets":[{"name":"vault-prod-db","keys":["DATABASE_URL","OPENAI_API_KEY"]}]}' },
            { cls: 'kb-term-dim', text: '# 3. Crash diagnostics automatically mask any leaked secret string' },
            { cls: 'kb-term-warn', text: '[diagnose_space] pod/api-7d9f: FATAL connect postgres://***REDACTED***@10.96.4.12:5432 timeout' },
          ],
        },
        {
          id: 'release' as const,
          label: 'Immutable Promotion',
          badge: 'Dev → Test → Prod',
          title: 'Confine AI Experimentation to Dev. Promote Locked Releases.',
          desc: 'Let AI iterate fast inside Dev sandboxes. Before promotion, run readiness audits, lock container images to sha256 digests, apply per-environment Vault overlays, enforce Production Freeze, or export a standard white-box Helm v3 Chart.',
          points: [
            'Pre-delivery audit flags :latest tags, missing probes, and hostPath risks',
            'Prod promotions require red-tier Feishu/DingTalk/WeCom approval & auto-freeze',
            '10-second snapshot rollback + standalone kubeberth deliver offline Helm installer',
          ],
          link: '/en/guide/releases',
          linkText: 'Read Release Promotions & Helm Delivery →',
          lines: [
            { cls: 'kb-term-dim', text: '# 1. Pre-delivery compliance audit in Dev space' },
            { cls: 'kb-term-cmd', text: '$ curl -H "Authorization: Bearer $KB_TOKEN" https://kb.example.com/openapi/v1/readiness' },
            { cls: 'kb-term-ok', text: '{"score":100,"passed":true,"checks":{"noLatestTag":"ok","probesConfigured":"ok","noHostPath":"ok"}}' },
            { cls: 'kb-term-dim', text: '# 2. Cut digest-locked Release v1.0.0 & promote across environments' },
            { cls: 'kb-term-ok', text: '[RELEASE] Cut v1.0.0 from crm-dev  (image locked @sha256:9f82c1...e4b1)' },
            { cls: 'kb-term-ok', text: '[PROMOTE] crm-dev → crm-test       (Vault overlay applied · Verified ✓)' },
            { cls: 'kb-term-warn', text: '[GATE]    crm-test → crm-prod      (🔴 Feishu approval #APR-1042 approved by @ops-lead)' },
            { cls: 'kb-term-ok', text: '[FROZEN]  crm-prod live on v1.0.0  (Production Lock enabled · Snapshot #18 saved · Helm .tgz ready)' },
          ],
        },
      ],
      metrics: [
        { val: '< 0.5s', lbl: 'Single Binary Startup' },
        { val: 'Zero-DB', lbl: 'SQLite Built-in · PG/MySQL Ready' },
        { val: '100%', lbl: 'Pure Gateway API (HTTP & TCP)' },
        { val: 'Apache 2.0', lbl: 'Open-Core Ecosystem' },
      ],
      compareKicker: 'SOLVE YOUR EXACT CONCERNS',
      compareTitle: 'Raw kubectl vs. Heavy PaaS vs. KubeBerth',
      compareSub: 'See immediately whether KubeBerth fits your infrastructure boundary and team workflow.',
      compareCols: ['Engineering Concern', 'Raw kubectl / Native RBAC', 'Traditional Heavy PaaS', 'KubeBerth'],
      compareRows: [
        {
          concern: 'Cursor / Claude Code / MCP native deployment',
          raw: 'Works, but zero self-correcting guardrails or OpenAPI request flow',
          paas: 'Forces developers into web forms and proprietary app models',
          kb: 'Native kubeconfig + OpenAPI v1 + Streamable HTTP MCP out of the box',
        },
        {
          concern: 'Prevent DB/API secret leaks to external LLMs',
          raw: 'If AI can read Secrets or crash logs, plaintext enters LLM context',
          paas: 'Secrets managed in UI, rarely designed for AI blind-reference',
          kb: 'Blocks raw Secret reads, exposes keys only for secretKeyRef + auto-redacts logs',
        },
        {
          concern: 'Stop rogue PVCs, NodePorts & stateful DELETEs',
          raw: 'Hard 403 stalls AI; manual tickets slow down every iteration',
          paas: 'Controlled via heavy UI workflows; disconnects from standard K8s YAML',
          kb: '4 toggleable guardrails + structured 403 → 0s Green auto-approval in Dev',
        },
        {
          concern: 'Modern Kubernetes Gateway API routing',
          raw: 'Manual CRD & Envoy/GatewayClass setup per namespace',
          paas: 'Mostly coupled to legacy Ingress controllers or custom gateways',
          kb: '100% native GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2',
        },
        {
          concern: 'Control-plane footprint & operational overhead',
          raw: 'None, but zero governance, audit attribution, or approval UI',
          paas: 'Heavy multi-pod control plane, external DB/etcd/registry required',
          kb: '1 static Go binary (< 0.5s start) + embedded SQLite (optional PG/MySQL)',
        },
        {
          concern: 'Dev AI iteration → Prod immutable delivery',
          raw: 'Manual manifest copying & config drift between clusters',
          paas: 'Proprietary export formats; hard to hand off to standard Helm/GitOps',
          kb: 'Digest-locked Dev → Test → Prod releases, Prod Freeze, 10s rollback & Helm v3 .tgz',
        },
        {
          concern: 'Onboarding 100+ developers & offboarding',
          raw: 'Manual kubeconfig/RBAC generation & tedious revocation',
          paas: 'Admin-managed user provisioning inside complex RBAC trees',
          kb: 'Space Templates + /portal & kubeberth login + 1-click offboarding revocation',
        },
      ],
      rolesKicker: 'START BY ROLE',
      rolesTitle: 'Jump Straight to What You Need to Solve',
      rolesSub: 'Structured following Diátaxis — separate concepts, step-by-step guides, and exact API/CLI references.',
      roles: [
        {
          tag: 'PLATFORM / SRE',
          title: 'Govern Clusters & Onboard Teams at Scale',
          q: '“How do I let 50+ engineers deploy with AI without handing out cluster-admin or getting paged for rogue PVCs?”',
          cta: 'Open Admin & Governance Guide →',
          link: '/en/guide/admin-handbook',
        },
        {
          tag: 'DEVELOPER / PM',
          title: 'Ship From Cursor & Claude Code in Minutes',
          q: '“How do I claim a sandbox, connect MCP, build images without local Docker, and get an HTTPS URL?”',
          cta: 'Open AI Integration Tutorial →',
          link: '/en/guide/ai-workflow',
        },
        {
          tag: 'ARCHITECT / CTO',
          title: 'Audit Security Boundaries & Prod Delivery',
          q: '“How does blind secret injection work under the hood, and how do we promote locked releases to Prod or air-gapped clients?”',
          cta: 'Inspect Security & Release Model →',
          link: '/en/guide/guardrail-proxy',
        },
      ],
      bottomTitle: 'Verify the Full Governance Loop in Minutes',
      bottomSub: 'Attach an existing cluster or bootstrap a clean Linux host with k3s, Gateway API, and Envoy Gateway in one command.',
      bottomPrimary: 'Start Quickstart',
      bottomSecondary: 'OpenAPI & MCP Reference',
      bottomSecondaryLink: '/en/reference/openapi-mcp',
    }
  }

  return {
    badge: 'v1.0 GA · Apache 2.0 开源 · 单二进制轻量架构',
    h1Prefix: '把 Kubernetes 交给 AI 部署',
    h1Highlight: '把安全边界牢牢握在手里',
    lead: '研发与产品团队继续在 Cursor、Claude Code 与 MCP 中高效交付；KubeBerth 在底层提供按 Token 隔离的透明护栏代理、密钥盲引用与日志脱敏、原生 Gateway API 路由以及不可变 Dev → Test → Prod 发布晋级。',
    ctaPrimary: '快速开始',
    ctaPrimaryLink: '/guide/quickstart',
    ctaSecondary: '为什么选择 KubeBerth',
    ctaSecondaryLink: '/guide/what-is-kubeberth',
    copyLabel: '复制命令',
    copiedLabel: '已复制',
    proofTabs: [
      {
        id: 'guardrail' as const,
        label: '护栏拦截与 AI 自纠错',
        badge: '403 → OpenAPI',
        title: '拦截越权 kubectl 写入，并驱动 AI 自动走合规申请',
        desc: '当 Cursor 或 Claude Code 试图私建 PVC、NodePort 或 hostPath 时，KubeBerth 代理层实时返回带标准 OpenAPI 载荷指引的 403 响应。AI 读懂报错后自动提交规范申请，无需人工介入即可闭环。',
        points: [
          '每个 Token 独立 Kubernetes Impersonation 与 RBAC 角色隔离',
          '4 项可按空间独立开关的护栏：PVC、公网暴露、hostPath、防误删有状态服务',
          'Dev 配额内绿灯 0 秒自动批复；非 Dev 或超配额自动路由至飞书/钉钉/企微审批',
        ],
        link: '/guide/guardrail-proxy',
        linkText: '深入阅读：透明护栏代理与自纠错协议 →',
        lines: [
          { cls: 'kb-term-dim', text: '# 1. Claude Code 尝试使用受控 kubeconfig 直接创建 PVC' },
          { cls: 'kb-term-cmd', text: '$ kubectl apply -f pg-pvc.yaml' },
          { cls: 'kb-term-err', text: 'Error from server (Forbidden): KubeBerth guardrail: direct PersistentVolumeClaim creation is disabled in this Space. Request managed storage via POST https://kb.example.com/openapi/v1/requests with {"type":"storage","volumeName":"<name>","size":"20Gi","reason":"..."} and mount the approved claimName.' },
          { cls: 'kb-term-dim', text: '# 2. AI 读取 403 内的结构化指引，自动转调 KubeBerth OpenAPI 提交存储申请' },
          { cls: 'kb-term-cmd', text: '$ curl -X POST https://kb.example.com/openapi/v1/requests -H "Authorization: Bearer $KB_TOKEN" -d \'{"type":"storage","volumeName":"pg-data","size":"10Gi","reason":"PostgreSQL data"}\'' },
          { cls: 'kb-term-ok', text: '201 Created  {"id":"req-8f2a","tier":"green","status":"auto_approved","claimName":"kb-crm-dev-pg-data","provisionedMs":42}' },
        ],
      },
      {
        id: 'vault' as const,
        label: '密钥盲引用与日志脱敏',
        badge: '零明文泄露',
        title: 'AI 能正确挂载生产密钥，但永远接触不到明文',
        desc: '从源头杜绝数据库密码、API Key 进入外部大模型上下文。KubeBerth 禁止直接读取 Secret 明文，仅向 AI 暴露键名结构用于编排 secretKeyRef，并在排障日志中自动掩码脱敏。',
        points: [
          '元数据采用 AES-256-GCM 落盘加密，支持自定义加密主密钥',
          'AI 仅可查询 Secret 名称与字段 Key，明文值绝不下发',
          '/openapi/v1/space/diagnose 诊断日志自动将命中密钥替换为 ***REDACTED***',
        ],
        link: '/guide/secret-vault',
        linkText: '深入阅读：密钥盲引用与防泄露安全模型 →',
        lines: [
          { cls: 'kb-term-dim', text: '# 1. 代理层直接拦截明文读取 Secret 的尝试' },
          { cls: 'kb-term-cmd', text: '$ kubectl get secret prod-db -o yaml' },
          { cls: 'kb-term-err', text: 'Error from server (Forbidden): KubeBerth Secret Vault guard: direct Secret plaintext reads/writes are disabled to prevent credential leaks to external LLMs.' },
          { cls: 'kb-term-dim', text: '# 2. AI 通过 OpenAPI / MCP 查询键名结构，自动生成 valueFrom.secretKeyRef' },
          { cls: 'kb-term-cmd', text: '$ curl -H "Authorization: Bearer $KB_TOKEN" https://kb.example.com/openapi/v1/secrets' },
          { cls: 'kb-term-ok', text: '{"secrets":[{"name":"vault-prod-db","keys":["DATABASE_URL","OPENAI_API_KEY"]}]}' },
          { cls: 'kb-term-dim', text: '# 3. 发生崩溃排障时，诊断接口自动对日志中的密钥明文脱敏' },
          { cls: 'kb-term-warn', text: '[diagnose_space] pod/api-7d9f: FATAL connect postgres://***REDACTED***@10.96.4.12:5432 timeout' },
        ],
      },
      {
        id: 'release' as const,
        label: '不可变发布晋级',
        badge: 'Dev → Test → Prod',
        title: '把 AI 试错关在开发环境，把不可变版本推进生产',
        desc: '开发空间支持 AI 高频迭代；交付前执行合规自检并锁定镜像 sha256 摘要，经分环境密钥覆写、红灯人工审批与生产只读锁安全推进，同时支持 10 秒快照回滚与白盒 Helm v3 离线交付。',
        points: [
          '交付前自动检测 :latest 标签、探针缺失与 hostPath 风险',
          'Prod 晋级强制触发飞书/钉钉/企微红灯审批，发布后自动锁定只读',
          '内置 10 秒回滚 + 独立 kubeberth deliver 离线 Helm 安装模式',
        ],
        link: '/guide/releases',
        linkText: '深入阅读：多环境发布晋级与 Helm 交付 →',
        lines: [
          { cls: 'kb-term-dim', text: '# 1. 交付前执行空间合规自检' },
          { cls: 'kb-term-cmd', text: '$ curl -H "Authorization: Bearer $KB_TOKEN" https://kb.example.com/openapi/v1/readiness' },
          { cls: 'kb-term-ok', text: '{"score":100,"passed":true,"checks":{"noLatestTag":"ok","probesConfigured":"ok","noHostPath":"ok"}}' },
          { cls: 'kb-term-dim', text: '# 2. 定版锁定镜像 Digest 并按轨道推进' },
          { cls: 'kb-term-ok', text: '[RELEASE] 已从 crm-dev 定版 v1.0.0  (镜像锁定 @sha256:9f82c1...e4b1)' },
          { cls: 'kb-term-ok', text: '[PROMOTE] crm-dev → crm-test       (自动应用测试密钥覆写 · 已验收 ✓)' },
          { cls: 'kb-term-warn', text: '[GATE]    crm-test → crm-prod      (🔴 飞书审批单 #APR-1042 已由 @运维负责人 批准)' },
          { cls: 'kb-term-ok', text: '[FROZEN]  crm-prod 已上线 v1.0.0   (生产锁已开启 · 快照 #18 已留存 · Helm .tgz 就绪)' },
        ],
      },
    ],
    metrics: [
      { val: '< 0.5s', lbl: '单二进制极速启动' },
      { val: 'Zero-DB', lbl: '内嵌 SQLite · 可选 PG/MySQL' },
      { val: '100%', lbl: '原生 Gateway API (HTTP/TCP)' },
      { val: 'Apache 2.0', lbl: 'Open Core 插件生态' },
    ],
    compareKicker: '直击核心顾虑',
    compareTitle: '原生 kubectl、重型 PaaS 与 KubeBerth 怎么选？',
    compareSub: '通过 7 个真实落地维度，一眼判断 KubeBerth 是否能解决你当前最关心的问题。',
    compareCols: ['团队真实关注点', '直接分发 kubectl / RBAC', '传统重型 PaaS 平台', 'KubeBerth'],
    compareRows: [
      {
        concern: 'Cursor / Claude Code / MCP 原生部署体验',
        raw: '可直连，但缺少护栏引导与标准化资源申请接口',
        paas: '以人工点选表单为主，应用抽象模型割裂 AI 编程工作流',
        kb: '原生提供受控 kubeconfig + OpenAPI v1 + Streamable HTTP MCP',
      },
      {
        concern: '防止数据库密码 / API Key 泄露给外部大模型',
        raw: 'AI 可读 Secret 或崩溃日志，极易将明文带入模型上下文',
        paas: '密钥托管在控制台内，缺少面向 AI 的盲引用与日志脱敏机制',
        kb: '禁止明文读取 Secret，仅暴露键名供 secretKeyRef 挂载，排障日志自动脱敏',
      },
      {
        concern: '管控私建 PVC、公网暴露与误删有状态服务',
        raw: '生硬的 403 会卡死 AI；每次申请都要人工提工单',
        paas: '依赖重型 Web 流程管控，难以保留标准 Kubernetes 原生资源',
        kb: '4 项独立护栏 + 403 自纠错引导，Dev 绿灯 0 秒自动批复',
      },
      {
        concern: '新一代 Kubernetes Gateway API 路由规范',
        raw: '需团队自行维护 CRD、Envoy 控制器与各命名空间权限',
        paas: '多数仍绑定历史 Ingress 控制器或私有网关实现',
        kb: '100% 原生 GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2',
      },
      {
        concern: '平台自身资源占用与部署维护成本',
        raw: '无额外组件，但缺少统一审计、配额治理与审批闭环',
        paas: '通常需部署十余个控制面组件、独立数据库与消息队列',
        kb: '单个 Go 静态二进制（< 0.5s 启动）+ 内置 SQLite（生产可切 PG/MySQL）',
      },
      {
        concern: 'Dev 高频试错与 Test/Prod 稳定发布的隔离',
        raw: '依赖手工拷贝 YAML，极易出现环境配置漂移与误操作',
        paas: '多采用私有应用包格式，难以无缝对接标准 Helm / GitOps',
        kb: '不可变 Digest 锁定晋级、生产只读锁、10 秒回滚与白盒 Helm v3 导出',
      },
      {
        concern: '百人团队自助接入与成员离职权限回收',
        raw: '管理员逐一签发/回收 kubeconfig，维护成本随人数线性增长',
        paas: '账号与权限模型复杂，新成员上手周期长',
        kb: '空间模板 + 自助门户 / kubeberth login + 离职一键秒级吊销全部 Token',
      },
    ],
    rolesKicker: '按角色切入',
    rolesTitle: '带着你的问题，直接进入对应文档',
    rolesSub: '参考国际开源基础设施文档标准（Diátaxis），将原理机制、实操指南与协议参考清晰拆解。',
    roles: [
      {
        tag: '集群管理员 / SRE',
        title: '建立集群护栏与百人团队自助接入',
        q: '“如何在不交出 cluster-admin 的前提下，让几十名研发和产品安全用 AI 部署，且不担心删库或失控扩容？”',
        cta: '查看集群治理与接入指南 →',
        link: '/guide/admin-handbook',
      },
      {
        tag: 'AI 研发 / 产品经理',
        title: '接入 Cursor / Claude Code 快速交付',
        q: '“如何自助领取沙箱与接入包、配置 MCP、在没有本地 Docker 时完成构建并拿到可访问域名？”',
        cta: '查看 AI 助手接入实战 →',
        link: '/guide/ai-workflow',
      },
      {
        tag: '技术负责人 / 架构师',
        title: '审查安全边界与生产级发布链路',
        q: '“护栏代理和密钥盲引用底层如何实现？如何确保开发试错不污染生产，并支持向私有化客户交付 Helm 包？”',
        cta: '深入阅读安全机制与发布体系 →',
        link: '/guide/guardrail-proxy',
      },
    ],
    bottomTitle: '用单个静态二进制验证完整的 AI 部署治理闭环',
    bottomSub: '支持秒级接入现有 Kubernetes 集群，或在空白 Linux 主机一键初始化 k3s + Gateway API + Envoy Gateway。',
    bottomPrimary: '开始安装部署',
    bottomSecondary: '查看 OpenAPI & MCP 规范',
    bottomSecondaryLink: '/reference/openapi-mcp',
  }
})

const currentTab = computed(() => {
  return content.value.proofTabs.find((t) => t.id === activeTab.value) || content.value.proofTabs[0]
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
          {{ content.h1Prefix }}<br />
          <span class="kb-gradient-text">{{ content.h1Highlight }}</span>
        </h1>

        <p class="kb-lead">{{ content.lead }}</p>

        <div class="kb-cta-row">
          <a class="kb-btn-primary" :href="content.ctaPrimaryLink">{{ content.ctaPrimary }} →</a>
          <a class="kb-btn-secondary" :href="content.ctaSecondaryLink">{{ content.ctaSecondary }}</a>
          <a class="kb-btn-secondary" href="https://github.com/kubeberth/kubeberth" target="_blank" rel="noopener">
            GitHub ↗
          </a>
        </div>

        <div class="kb-install-bar">
          <span style="color: var(--vp-c-brand-1); font-weight: 700;">$</span>
          <code class="kb-install-code">{{ installCmd }}</code>
          <button class="kb-copy-btn" type="button" @click="copyCmd">
            {{ copied ? content.copiedLabel : content.copyLabel }}
          </button>
        </div>

        <!-- INTERACTIVE 3-TAB PROTOCOL PROOF -->
        <div class="kb-proof-panel">
          <div class="kb-proof-tabs" role="tablist">
            <button
              v-for="tab in content.proofTabs"
              :key="tab.id"
              type="button"
              role="tab"
              :aria-selected="activeTab === tab.id"
              :class="['kb-proof-tab', { active: activeTab === tab.id }]"
              @click="activeTab = tab.id"
            >
              <span>{{ tab.label }}</span>
              <span class="kb-proof-badge">{{ tab.badge }}</span>
            </button>
          </div>

          <div class="kb-proof-body">
            <div class="kb-proof-explain">
              <div>
                <h3>{{ currentTab.title }}</h3>
                <p>{{ currentTab.desc }}</p>
                <ul class="kb-proof-points">
                  <li v-for="(pt, idx) in currentTab.points" :key="idx">{{ pt }}</li>
                </ul>
              </div>
              <a class="kb-proof-link" :href="currentTab.link">{{ currentTab.linkText }}</a>
            </div>

            <div class="kb-terminal" aria-label="Protocol execution trace">
              <div v-for="(line, idx) in currentTab.lines" :key="idx" :class="['kb-term-line', line.cls]">{{ line.text }}</div>
            </div>
          </div>
        </div>

        <!-- METRICS BAR -->
        <div class="kb-metrics-bar">
          <div v-for="(m, i) in content.metrics" :key="i" class="kb-metric-pill">
            <div class="kb-metric-val">{{ m.val }}</div>
            <div class="kb-metric-lbl">{{ m.lbl }}</div>
          </div>
        </div>
      </section>

      <!-- COMPARISON MATRIX -->
      <section class="kb-section">
        <div class="kb-section-head">
          <div class="kb-section-kicker">{{ content.compareKicker }}</div>
          <h2 class="kb-section-title">{{ content.compareTitle }}</h2>
          <p class="kb-section-sub">{{ content.compareSub }}</p>
        </div>

        <div class="kb-compare-wrap">
          <table class="kb-compare-table">
            <thead>
              <tr>
                <th style="width: 22%;">{{ content.compareCols[0] }}</th>
                <th style="width: 24%;">{{ content.compareCols[1] }}</th>
                <th style="width: 24%;">{{ content.compareCols[2] }}</th>
                <th class="kb-col-hl" style="width: 30%;">{{ content.compareCols[3] }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in content.compareRows" :key="idx">
                <td style="font-weight: 600; color: var(--vp-c-text-1);">{{ row.concern }}</td>
                <td style="color: var(--kb-muted);">{{ row.raw }}</td>
                <td style="color: var(--kb-muted);">{{ row.paas }}</td>
                <td class="kb-col-hl">{{ row.kb }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ROLE-BASED ENTRY -->
      <section class="kb-section">
        <div class="kb-section-head">
          <div class="kb-section-kicker">{{ content.rolesKicker }}</div>
          <h2 class="kb-section-title">{{ content.rolesTitle }}</h2>
          <p class="kb-section-sub">{{ content.rolesSub }}</p>
        </div>

        <div class="kb-steps-grid">
          <a v-for="(r, idx) in content.roles" :key="idx" :href="r.link" class="kb-role-card">
            <div>
              <div class="kb-step-num">{{ r.tag }}</div>
              <h3 class="kb-card-title">{{ r.title }}</h3>
              <p class="kb-role-q">{{ r.q }}</p>
            </div>
            <span class="kb-proof-link">{{ r.cta }}</span>
          </a>
        </div>
      </section>

      <!-- BOTTOM CTA -->
      <section class="kb-bottom-cta">
        <h2 class="kb-section-title" style="margin-bottom: 10px;">{{ content.bottomTitle }}</h2>
        <p class="kb-section-sub" style="max-width: 620px; margin: 0 auto 24px;">{{ content.bottomSub }}</p>
        <div class="kb-cta-row" style="margin-bottom: 0;">
          <a class="kb-btn-primary" :href="content.ctaPrimaryLink">{{ content.bottomPrimary }} →</a>
          <a class="kb-btn-secondary" :href="content.bottomSecondaryLink">{{ content.bottomSecondary }}</a>
        </div>
      </section>
    </div>
  </div>
</template>
