<script setup lang="ts">
import { computed, ref } from 'vue'
import DeliveryDiagram from './DeliveryDiagram.vue'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => en.value ? english : zh
const link = (path: string) => (en.value ? '/en/' : '/') + path

const features = computed(() => [
  {
    title: t('限定部署范围', 'Set deployment boundaries'),
    text: t('按项目分配资源，限制应用能使用的密钥和服务账号，控制网络出口。', 'Allocate resources per project, restrict which secrets and service accounts applications can use, and control outbound connections.'),
    path: 'guardrail-proxy',
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Zm-4 9.5 2.8 2.8L16 9',
  },
  {
    title: t('审批资源申请', 'Review resource requests'),
    text: t('开发者申请存储或公网访问。配额内的小额申请可自动批准，超过自动审批额度则需人工确认。', 'Developers request storage or public access. Small requests within quota can be approved automatically; requests above the automatic approval threshold need a reviewer.'),
    path: 'tri-color-approvals',
    icon: 'M8 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M8 3h8v4H8zM8 14l3 3 5-6',
  },
  {
    title: t('追踪每次变更', 'Follow changes'),
    text: t('按任务查看 AI 做了什么、哪些操作被拦下、谁批准了申请。', 'See what AI did for a task, which operations were blocked, and who approved each request.'),
    path: 'control-scope',
    icon: 'M12 3a9 9 0 1 1-6.36 2.64M3 3v5h5M12 7v5l3 2',
  },
  {
    title: t('查看资源用量', 'Understand resource usage'),
    text: t('按团队、空间和负责人查看 CPU、内存及申请的存储容量，找到需要检查的闲置资源。', 'Review CPU, memory and requested storage by team, space and owner. Find idle resources that need a closer look.'),
    path: 'control-scope#resource-round3',
    icon: 'M4 3v18h17M8 16v-4M13 16V8M18 16V5',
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
          <p class="kb-label">{{ t('开源 Kubernetes 部署管控平台', 'Open source Kubernetes deployment control') }}</p>
          <h1><span class="kb-title-intro"><span class="kb-title-full">{{ t('让 AI 部署到 Kubernetes', 'Let AI deploy to Kubernetes') }}</span><span class="kb-title-short">{{ t('让 AI 部署到 K8s', 'Let AI deploy to K8s') }}</span></span><span class="kb-title-focus">{{ t('不必给它集群管理员权限', 'without cluster-admin access.') }}</span></h1>
          <p class="kb-lead">{{ t('开发者在 Cursor 或 Claude Code 里发起部署。管理员用 KubeBerth 指定 AI 能在哪些环境部署、能用多少资源、哪些操作需要审批。', 'Developers start deployments in Cursor or Claude Code. Administrators use KubeBerth to choose where AI can deploy, set resource limits, and decide which operations need approval.') }}</p>
          <div class="kb-actions">
            <a class="kb-button kb-primary" :href="link('guide/quickstart')">{{ t('快速开始', 'Get started') }} <span aria-hidden="true">→</span></a>
            <a class="kb-button" :href="link('experience')">{{ t('在线体验', 'Try it online') }} <span aria-hidden="true">→</span></a>
          </div>
          <p class="kb-version"><a class="kb-link" :href="link('guide/changelog')">{{ t('v1.1.0 正式版 · 查看版本说明', 'v1.1.0 stable · Release notes') }} →</a></p>
        </div>
        <DeliveryDiagram :english="en" />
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
          <h2>{{ t('AI 要一块数据盘，谁来批？', 'Who approves a storage request?') }}</h2>
          <p>{{ t('假设开发空间的配额充足，单次申请不超过 10 GiB 可以自动批准。切换容量，看看 AI 下一步能做什么。', 'This development space has enough quota. Its policy allows automatic approval up to 10 GiB per volume. Try both sizes to see what the agent can do next.') }}</p>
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
                <small>{{ t('挂载获批的 pg-data 后，检查 Pod 是否就绪。', 'Mount pg-data, then check Pod readiness.') }}</small>
              </div>
            </li>
          </ol>
          <button v-if="decision" class="kb-link kb-retry" @click="decision = null">{{ t('重新审批', 'Try again') }} ↺</button>
        </div>
      </section>

      <section class="kb-section kb-start">
        <div>
          <p class="kb-label">Apache 2.0</p>
          <h2>{{ t('接入团队的 Kubernetes 集群', 'Connect your team’s Kubernetes cluster') }}</h2>
          <p>{{ t('管理员接入集群并创建项目空间，开发者领取接入包后，就能从熟悉的 AI 助手开始部署。已有集群可以继续沿用。', 'An administrator connects a cluster and creates project spaces. Developers claim an access pack and deploy from the AI tools they already use. Keep your existing cluster.') }}</p>
          <a class="kb-button kb-primary" :href="link('guide/quickstart')">{{ t('查看安装步骤', 'Install KubeBerth') }} →</a>
        </div>
        <div class="kb-paths">
          <a :href="link('guide/admin-handbook')">{{ t('管理员 · 邀请团队并设置规则', 'Invite your team and set policies') }} <span>→</span></a>
          <a :href="link('guide/ai-workflow')">{{ t('已收到邀请 · 接入 AI 助手', 'Join a team and connect your AI agent') }} <span>→</span></a>
          <a :href="link('guide/control-scope')">{{ t('了解权限范围与使用限制', 'Understand access and limits') }} <span>→</span></a>
          <a :href="link('reference/openapi-mcp')">OpenAPI &amp; MCP <span>→</span></a>
          <a :href="link('guide/china-install')">{{ t('国内网络 · 下载与离线安装', 'Restricted networks · Downloads and offline setup') }} <span>→</span></a>
          <a :href="link('guide/plugins')">{{ t('插件目录与离线安装', 'Plugins and offline installation') }} <span>→</span></a>
        </div>
      </section>
    </div>
  </main>
</template>
