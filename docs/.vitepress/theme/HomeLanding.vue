<script setup lang="ts">
import { computed } from 'vue'
import ExperienceSandbox from './ExperienceSandbox.vue'
import { cutLength } from './demoFilm'
import DeliveryDiagram from './DeliveryDiagram.vue'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => en.value ? english : zh
const link = (path: string) => (en.value ? '/en/' : '/') + path

const features = computed(() => [
  {
    title: t('限定操作范围', 'Limit access'),
    text: t('按成员和项目空间发放权限。默认支持本地 port-forward 自测，高危与生产写入默认禁止。', 'Scope access by member and space. Allow local port-forward self-testing while blocking risky and prod writes.'),
    path: t('guardrail-proxy#代理检查什么', 'guardrail-proxy#what-the-proxy-checks'),
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Zm-4 9.5 2.8 2.8L16 9',
  },
  {
    title: t('护栏拦截与三色审批', 'Guardrails & approvals'),
    text: t('直建大存储、NodePort 或公网路由会被 403 拦截并返回申请路径，获批后凭原申请单继续。', 'Direct large PVCs, NodePort, or public routes return 403 with a clear request path; resume after approval.'),
    path: 'tri-color-approvals',
    icon: 'M8 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M8 3h8v4H8zM8 14l3 3 5-6',
  },
  {
    title: t('密钥盲引用与任务追溯', 'Vault & task tracing'),
    text: t('密钥保险箱只向 AI 暴露字段名而不透传明文；所有发起、拦截与审批均可按任务编号追溯。', 'The Secret Vault exposes key names without plaintext values; trace requests, blocks, and approvals by task ID.'),
    path: t('control-scope#显式任务与审批记录', 'control-scope#explicit-tasks-and-approval-records'),
    icon: 'M12 3a9 9 0 1 1-6.36 2.64M3 3v5h5M12 7v5l3 2',
  },
  {
    title: t('生产保护与安全恢复', 'Production controls'),
    text: t('三环境发布通道固定镜像摘要；运维可预览重启、扩缩容和配置恢复范围，不动数据库卷数据。', 'Release tracks pin image digests across dev, test, and prod; preview config restores without touching PVC data.'),
    path: 'production',
    icon: 'M3 8l9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5',
  },
])
</script>

<template>
  <main class="kb-home" :class="{ 'kb-english': en }">
    <div class="kb-intro">
      <section class="kb-width kb-hero">
        <div class="kb-pitch">
          <p class="kb-label">{{ t('KubeBerth · Apache 2.0 开源', 'KubeBerth · Open source · Apache 2.0') }}</p>
          <h1><span class="kb-title-intro">{{ t('面向 AI Agent 的', 'Kubernetes governance') }}</span><span class="kb-title-focus">{{ t('Kubernetes 管控与应用交付平台', 'and delivery for AI agents') }}</span></h1>
          <p class="kb-lead">{{ t('团队共用一个集群，也能让 Cursor、Claude Code 或 Codex 部署和验证应用。只授权开发空间，无需交出集群管理员权限。生产发布由团队审批，操作记录可按任务查询。', 'Let Cursor, Claude Code, or Codex deploy and test on a shared cluster with access to one dev space. Keep cluster-admin credentials private, review production releases, and trace work by task.') }}</p>
          <div class="kb-actions">
            <a class="kb-button kb-primary" href="#demo">{{ t('体验发布审批', 'Review a release') }} <span aria-hidden="true">↓</span></a>
            <a class="kb-button" :href="link('experience#demo-film')">
              <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4 3 Q4 .7 6 2L17 9 Q18.2 10 17 11L6 18 Q4 19.3 4 17Z"/></svg>
              {{ t('看演示', 'Watch demo') }} · {{ cutLength(locale) }}
            </a>
          </div>
          <a class="kb-link kb-install-jump" :href="link('guide/first-deployment')">{{ t('首次部署指南', 'First deployment guide') }} →</a>
          <p class="kb-version"><a class="kb-link" href="https://github.com/kubeberth/kubeberth">GitHub</a><span aria-hidden="true"> · </span><a class="kb-link" :href="link('guide/changelog#beta-3')">{{ t('v0.1.0-beta.3 · 版本说明', 'v0.1.0-beta.3 · Release notes') }} →</a></p>
        </div>
        <div class="kb-hero-visual">
          <DeliveryDiagram :english="en" />
        </div>
      </section>
    </div>

    <div class="kb-width">
      <ExperienceSandbox id="demo" :locale="locale" mode="release" />
      <nav class="kb-features" :aria-label="t('核心能力', 'Features')">
        <a v-for="f in features" :key="f.path" :href="link('guide/' + f.path)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="f.icon" /></svg>
          <strong>{{ f.title }}<span aria-hidden="true">&nbsp;→</span></strong>
          <p>{{ f.text }}</p>
        </a>
      </nav>

      <section class="kb-section kb-start">
        <div>
          <p class="kb-label">{{ t('适合我的团队吗？', 'Is this a fit?') }}</p>
          <h2>{{ t('先试一个应用', 'Start with one app') }}</h2>
          <p>{{ t('如果多名开发者共用集群，生产变更又要单独审核，可以先拿一个内部服务试用。已有 GitOps 流程的团队，建议先从开发空间接入。', 'Start with an internal service if developers share a cluster and operations reviews production changes. Already using GitOps? Begin in development.') }}</p>
          <p class="kb-scope-note">{{ t('管控范围限于经 KubeBerth 发起的请求。请隔离 Agent 工作区里的其他集群凭据。', 'KubeBerth governs requests routed through it. Isolate other cluster credentials from the agent workspace.') }}</p>
          <p><a class="kb-link" :href="link('guide/china-install')">{{ t('国内下载与离线安装', 'Domestic downloads and offline installation') }} →</a></p>
        </div>
        <div class="kb-paths">
          <a :href="link('experience#walkthrough')">{{ t('服务异常 · 体验配置恢复', 'Service incident · Try a restore') }} <span>→</span></a>
          <a :href="link('guide/pilot')">{{ t('团队试点 · 复现订单服务', 'Team pilot · Reproduce the demo') }} <span>→</span></a>
          <a :href="link('guide/first-deployment')">{{ t('第一次使用 · 从安装到访问应用', 'First deployment · From install to a working app') }} <span>→</span></a>
          <a :href="link('guide/admin-handbook')">{{ t('管理员 · 策略设置与邀请成员', 'Administrators · Policies and member invites') }} <span>→</span></a>
          <a :href="link('guide/ai-workflow')">{{ t('开发者 · 领取空间并连接工具', 'Developers · Claim a space and connect your tools') }} <span>→</span></a>
          <a :href="link('guide/production')">{{ t('值班人员 · 核对生产变更与恢复范围', 'Operators · Review production and restore scope') }} <span>→</span></a>
          <a :href="link('guide/control-scope')">{{ t('管控范围', 'Control scope') }} <span>→</span></a>
          <a :href="link('reference/openapi-mcp')">OpenAPI &amp; MCP <span>→</span></a>
          <a :href="link('guide/plugins')">{{ t('集群组件与插件中心', 'Cluster components & Plugin Center') }} <span>→</span></a>
        </div>
      </section>
    </div>
  </main>
</template>
