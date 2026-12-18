<script setup lang="ts">
import { computed, ref } from 'vue'
import DeliveryDiagram from './DeliveryDiagram.vue'

const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => en.value ? english : zh
const link = (path: string) => (en.value ? '/en/' : '/') + path

const features = computed(() => [
  {
    title: t('管住工作负载', 'Constrain workloads'),
    text: t('按空间限制 Secret 引用、服务账号与自动挂载；出口策略结合 CNI 验证。', 'Scope Secret references, service accounts and automount. Verify egress policies with your CNI.'),
    path: 'control-scope#rc-cluster-check',
    icon: 'M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5L12 2Zm-4 9.5 2.8 2.8L16 9',
  },
  {
    title: t('按任务核对证据', 'Trace explicit tasks'),
    text: t('用显式任务标识关联受控操作、申请与审批，按真实记录核对证据。', 'Link controlled operations, requests and reviews with explicit task labels and recorded evidence.'),
    path: 'control-scope#rc-cluster-check',
    icon: 'M15.5 15a6.5 6.5 0 1 0-6.3-5L2 17.2V22h5v-3h3v-2l2.7-2.7a6.5 6.5 0 0 0 2.8.7ZM17 7h.01',
  },
  {
    title: t('看清实际用量', 'Inspect actual usage'),
    text: t('分列实际 CPU/内存与请求量，按团队、空间和负责人排查 PVC 申请容量与闲置线索。', 'Separate actual CPU/memory from requests. Review PVC requested capacity and idle clues by team, space and owner.'),
    path: 'control-scope#resource-round3',
    icon: 'M8 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M8 3h8v4H8zM8 14l3 3 5-6',
  },
  {
    title: t('保护重复与并发操作', 'Coordinate repeated operations'),
    text: t('重复申请可复用，审批与资源分配协调处理；已有隔离库并发回归证据。', 'Reuse duplicate requests and coordinate approvals and allocation. See the bounded concurrency checks.'),
    path: 'control-scope#integration-evidence',
    icon: 'M3 8l9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5',
  },
])

const comparison = computed(() => en.value ? [
  ['Agent access', 'Kubeconfig and roles', 'Platform API or CLI', 'Scoped kubectl, MCP and OpenAPI'],
  ['Storage', 'PVC manifests', 'Service catalog', 'Policy checks and approval status'],
  ['Secrets', 'Kubernetes Secrets', 'Platform variables', 'Key references and log masking'],
  ['Releases', 'Apply manifests', 'Platform pipeline', 'Production approval and Helm export'],
] : [
  ['AI 怎么接入', '配发集群凭据和角色', '平台 API 或命令行', '受控 kubectl、MCP 和 OpenAPI'],
  ['怎么申请存储', '提交存储卷清单', '从服务目录申请', '按规则审批，AI 可查询结果'],
  ['怎么使用密钥', '引用 Kubernetes Secret', '配置平台变量', '按键名引用，日志按值脱敏'],
  ['怎么交付应用', '下发资源清单', '使用平台流水线', '生产审批或导出 Helm 包'],
])
const columns = computed(() => [t('任务', 'Task'), 'kubectl + RBAC', t('常见 PaaS', 'Typical PaaS'), 'KubeBerth'])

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
          <p class="kb-label">{{ t('开源 Kubernetes 交付与治理平台', 'Open source Kubernetes delivery & governance') }}</p>
          <h1>{{ t('让 AI 部署应用', 'AI deploys apps.') }}<br><span>{{ t('权限由你掌控', 'You set the rules.') }}</span></h1>
          <p class="kb-lead">{{ t('用 Cursor 或 Claude Code 部署到 Kubernetes。你指定项目空间，决定哪些资源自动分配、哪些变更需要审批。', 'Let Cursor or Claude Code deploy to a Kubernetes namespace you choose. Decide what runs automatically and what needs approval.') }}</p>
          <div class="kb-actions">
            <a class="kb-button kb-primary" :href="link('guide/quickstart')">{{ t('快速开始', 'Get started') }} <span aria-hidden="true">→</span></a>
            <a class="kb-button" href="https://github.com/kubeberth/kubeberth"><span class="vpi-social-github" aria-hidden="true"></span>GitHub</a>
          </div>
          <p><a class="kb-link" :href="link('guide/changelog')">{{ t('v1.1.0-rc.1 候选版已发布 · 稳定版 v1.0.2', 'v1.1.0-rc.1 candidate published · Stable v1.0.2') }} →</a></p>
          <p><a class="kb-link" :href="link('guide/control-scope')">{{ t('查看新版管控范围与实测边界', 'Explore candidate controls and test boundaries') }} →</a></p>
          <p><a class="kb-link" :href="link('experience')">{{ t('无需安装，体验完整交付流程', 'Explore the delivery workflow without installing') }} →</a></p>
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

      <section class="kb-section kb-compare">
        <h2 id="compare">{{ t('三种交付方式怎么选？', 'How do the workflows compare?') }}</h2>
        <p>{{ t('下表比较常见做法。已有 GitOps 流程的团队也可以继续使用原有流水线，接收 KubeBerth 导出的 Helm 包。', 'These are typical workflows. If you already use GitOps, your pipeline can take a Helm chart exported by KubeBerth.') }}</p>
        <table aria-labelledby="compare">
          <thead><tr><th v-for="col in columns" :key="col" scope="col">{{ col }}</th></tr></thead>
          <tbody>
            <tr v-for="row in comparison" :key="row[0]">
              <th scope="row">{{ row[0] }}</th>
              <td v-for="(cell, i) in row.slice(1)" :key="i" :data-label="columns[i+1]">{{ cell }}</td>
            </tr>
          </tbody>
        </table>
      </section>
      <section class="kb-section kb-start">
        <div>
          <p class="kb-label">Apache 2.0</p>
          <h2>{{ t('从一个开发空间开始', 'Start with one dev space') }}</h2>
          <p>{{ t('单个二进制文件，内置 SQLite。接入已有集群，或在空白 Linux 主机上初始化 k3s。', 'One binary with built-in SQLite. Connect a cluster or bootstrap k3s on a fresh Linux host.') }}</p>
          <a class="kb-button kb-primary" :href="link('guide/quickstart')">{{ t('查看安装步骤', 'Install KubeBerth') }} →</a>
        </div>
        <div class="kb-paths">
          <a :href="link('guide/admin-handbook')">{{ t('管理员 · 邀请团队并设置规则', 'Invite your team and set policies') }} <span>→</span></a>
          <a :href="link('guide/ai-workflow')">{{ t('已收到邀请 · 接入 AI 助手', 'Join a team and connect your AI agent') }} <span>→</span></a>
          <a :href="link('guide/control-scope')">{{ t('候选版 · 管控范围与验证清单', 'Release candidate · Control scope and checklist') }} <span>→</span></a>
          <a :href="link('reference/openapi-mcp')">OpenAPI &amp; MCP <span>→</span></a>
          <a :href="link('guide/china-install')">{{ t('国内网络 · 下载与离线安装', 'Restricted networks · Downloads and offline setup') }} <span>→</span></a>
          <a :href="link('guide/plugins')">{{ t('插件目录与离线安装', 'Plugins and offline installation') }} <span>→</span></a>
        </div>
      </section>
    </div>
  </main>
</template>
