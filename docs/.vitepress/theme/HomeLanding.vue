<script setup lang="ts">
import { computed, ref } from 'vue'
import DeliveryDiagram from './DeliveryDiagram.vue'
import { demoFilm } from './demoFilm'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => en.value ? english : zh
const link = (path: string) => (en.value ? '/en/' : '/') + path

const features = computed(() => [
  {
    title: t('权限管控', 'Access control'),
    text: t('允许更新测试环境的应用，拦下直接把服务开放到公网的请求。', 'Allow application updates in test and block requests that directly expose a service to the public internet.'),
    path: t('guardrail-proxy#代理检查什么', 'guardrail-proxy#what-the-proxy-checks'),
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Zm-4 9.5 2.8 2.8L16 9',
  },
  {
    title: t('资源管理', 'Resource management'),
    text: t('查看项目空间的 CPU、内存申请量与实际用量，增加配额前先提交申请。', 'Compare requested CPU and memory with actual usage for the project space, and request approval before increasing its quota.'),
    path: t('control-scope#资源用量与闲置排查', 'control-scope#resource-usage-and-idle-investigation'),
    icon: 'M8 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M8 3h8v4H8zM8 14l3 3 5-6',
  },
  {
    title: t('操作审计', 'Audit trail'),
    text: t('给部署任务加上标识，回看谁提交了申请、谁批准、哪些操作被拦下。', 'Add a task ID to a deployment, then inspect recorded requests, approvals and blocked operations.'),
    path: t('control-scope#显式任务与审批记录', 'control-scope#explicit-tasks-and-approval-records'),
    icon: 'M12 3a9 9 0 1 1-6.36 2.64M3 3v5h5M12 7v5l3 2',
  },
  {
    title: t('生产变更', 'Production changes'),
    text: t('上线前核对变更。上线后由值班人员查实例、预览重启或调整副本，并验证服务。', 'Review releases, inspect live workloads, preview restarts or scaling, and verify service availability.'),
    path: 'production',
    icon: 'M3 8l9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5',
  },
])

const size = ref(20)
const decision = ref<'approve' | 'reject' | null>(null)
const pending = computed(() => size.value === 20 && !decision.value)
function chooseSize(value: number) {
  size.value = value
  decision.value = null
}
</script>

<template>
  <main class="kb-home" :class="{ 'kb-english': en }">
    <div class="kb-intro">
      <section class="kb-width kb-hero">
        <div class="kb-pitch">
          <p class="kb-label">{{ t('KubeBerth · 开源基础设施', 'KubeBerth · Open source') }}</p>
          <h1><span class="kb-title-intro">{{ t('面向 AI Agent 的', 'Kubernetes governance') }}</span><span class="kb-title-focus">{{ t('Kubernetes 管控与应用交付平台', 'and delivery for AI agents') }}</span></h1>
          <p class="kb-lead">{{ t('无需交出集群管理员权限，Codex、Claude Code 就能部署应用、申请资源。团队可审批生产发布，追溯平台内的变更。', 'Give coding agents like Codex and Claude Code scoped access to deploy apps without cluster admin privileges. Review resource requests, approve production releases and trace changes made through KubeBerth.') }}</p>
          <div class="kb-actions">
            <a class="kb-button kb-primary" :href="link('guide/first-deployment')">{{ t('首次部署指南', 'Deploy your first app') }} <span aria-hidden="true">→</span></a>
            <a v-if="demoFilm.ready" class="kb-button" :href="link('experience#demo-film')">{{ t('观看演示', 'Watch demo') }} <span aria-hidden="true">→</span></a>
          </div>
          <p class="kb-version"><a class="kb-link" href="https://github.com/kubeberth/kubeberth">GitHub</a><span aria-hidden="true"> · </span><a class="kb-link" :href="link('guide/changelog')">{{ t('v0.1.0-beta.1 测试版 · 版本说明', 'v0.1.0-beta.1 · Beta release notes') }} →</a></p>
        </div>
        <div class="kb-hero-visual">
          <DeliveryDiagram :english="en" />
        </div>
      </section>
    </div>

    <div class="kb-width">
      <nav class="kb-features" :aria-label="t('核心能力', 'Features')">
        <a v-for="f in features" :key="f.path" :href="link('guide/' + f.path)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="f.icon" /></svg>
          <strong>{{ f.title }}<span aria-hidden="true">&nbsp;→</span></strong>
          <p>{{ f.text }}</p>
        </a>
      </nav>

      <section id="demo" class="kb-demo kb-section">
        <div>
          <p class="kb-label">{{ t('交互示例 · 不连接集群', 'Interactive example · No live cluster') }}</p>
          <h2>{{ t('Agent 申请存储，谁来批准？', 'Who approves a storage request?') }}</h2>
          <p>{{ t('这是浏览器内的模拟，不连接集群。假设开发空间配额充足，单次申请不超过 10 GiB 可以自动批准。', 'This browser simulation makes no cluster changes. A development space with sufficient quota approves requests up to 10 GiB automatically.') }}</p>
          <div class="kb-choices" role="group" :aria-label="t('申请容量', 'Volume size')">
            <button v-for="n in [5, 20]" :key="n" :aria-pressed="size === n" @click="chooseSize(n)">{{ n }} GiB</button>
          </div>
          <a class="kb-link" :href="link(size === 5 ? 'guide/guardrail-proxy#storage-example' : 'guide/tri-color-approvals#storage-example')">
            {{ size === 5 ? t('查看自动批准示例', 'See the automatic approval example') : t('查看审批界面和请求示例', 'See the console and request example') }} →
          </a>
        </div>
        <div class="kb-case">
          <div class="kb-case-header"><strong>PostgreSQL</strong><code>crm-dev / pg-data</code></div>
          <ol aria-live="polite" aria-atomic="true">
            <li><b>1</b><div>{{ t('护栏拦下直接创建存储卷的操作', 'The proxy blocks direct volume creation') }}
              <small>{{ t('403 · 提示改走存储申请', '403 · Use the storage request API') }}</small></div></li>
            <li><b>2</b><div>{{ t('AI 提交存储申请', 'The agent requests storage') }} · {{ size }} GiB
              <small>{{ size === 5 ? t('符合规则，自动批准', 'Within policy · Automatically approved') : t('超过自动批准上限，转交管理员', 'Over the limit · Sent to an administrator') }}</small></div></li>
            <li :class="pending ? 'waiting' : decision === 'reject' ? 'denied' : 'approved'">
              <b>3</b>
              <div v-if="pending">{{ t('模拟管理员审批', 'Act as the reviewer') }}
                <div class="kb-review">
                  <button class="kb-primary" @click="decision = 'approve'">{{ t('批准', 'Approve') }}</button>
                  <button @click="decision = 'reject'">{{ t('驳回', 'Reject') }}</button>
                </div>
              </div>
              <div v-else-if="decision === 'reject'">{{ t('申请已驳回，停止部署', 'Rejected · Deployment paused') }}
                <small>{{ t('未创建存储卷。调整容量或联系审批人。', 'No volume created. Resize the request or contact the reviewer.') }}</small>
              </div>
              <div v-else>{{ t('AI 查询到申请已批准，继续部署', 'The agent sees approval and can deploy') }}
                <small>{{ t('挂载 pg-data 后，检查卷是否已绑定、实例是否就绪。', 'Mount pg-data, then verify volume binding and Pod readiness.') }}</small>
              </div>
            </li>
          </ol>
          <button v-if="decision" class="kb-link kb-retry" @click="decision = null">{{ t('重新审批', 'Try again') }} ↺</button>
        </div>
      </section>

      <section class="kb-section kb-start">
        <div>
          <p class="kb-label">Apache 2.0</p>
          <h2>{{ t('从开发环境开始', 'Start in development') }}</h2>
          <p>{{ t('先接入开发集群，再邀请团队成员使用各自的项目空间。', 'Connect a development cluster, then invite team members to their own project spaces.') }}</p>
          <p><a class="kb-link" :href="link('guide/china-install')">{{ t('国内下载与离线安装', 'Domestic downloads and offline installation') }} →</a></p>
        </div>
        <div class="kb-paths">
          <a :href="link('guide/first-deployment')">{{ t('第一次使用 · 从安装到访问应用', 'First deployment · From install to a working app') }} <span>→</span></a>
          <a :href="link('guide/admin-handbook')">{{ t('管理员 · 接入集群与邀请成员', 'Administrators · Connect a cluster and invite members') }} <span>→</span></a>
          <a :href="link('guide/ai-workflow')">{{ t('开发者 · 领取空间并连接工具', 'Developers · Claim a space and connect your tools') }} <span>→</span></a>
          <a :href="link('guide/production')">{{ t('值班人员 · 核对生产变更与恢复范围', 'Operators · Review production and restore scope') }} <span>→</span></a>
          <a :href="link('guide/control-scope')">{{ t('管控范围', 'Control scope') }} <span>→</span></a>
          <a :href="link('reference/openapi-mcp')">OpenAPI &amp; MCP <span>→</span></a>
          <a :href="link('guide/plugins')">{{ t('插件文档', 'Plugin documentation') }} <span>→</span></a>
        </div>
      </section>
    </div>
  </main>
</template>
