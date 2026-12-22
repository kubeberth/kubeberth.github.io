<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import type { AuditEntry, Decision, Journey } from './orderJourney'

const props = withDefaults(defineProps<{ locale: 'zh' | 'en'; mode?: Journey }>(), { mode: 'release' })
const zh = computed(() => props.locale !== 'en')
const t = (cn: string, en: string) => zh.value ? cn : en
const href = (slug: string) => withBase((zh.value ? '/' : '/en/') + slug)
const isRecovery = computed(() => props.mode === 'recovery')

// Always start forward at Step 01 (index 0)
const step = ref(0)

// Guardrail showcase (home: mode="release")
const devDeployed = ref(false)
const triedProdWrite = ref(false)
const triedDirectPvc = ref(false)
const pvcSubmitted = ref(false)
const decision = ref<Decision>('pending')

// Recovery showcase (/experience#walkthrough: mode="recovery")
const scopePreviewed = ref(false)
const restoreSubmitted = ref(false)
const restoreDone = ref(false)

function reset() {
  step.value = 0
  devDeployed.value = false
  triedProdWrite.value = false
  triedDirectPvc.value = false
  pvcSubmitted.value = false
  decision.value = 'pending'
  scopePreviewed.value = false
  restoreSubmitted.value = false
  restoreDone.value = false
}
watch(() => props.mode, reset)

const steps = computed(() => isRecovery.value ? [
  {
    role: t('运维 / 监控', 'Ops / Monitor'),
    title: t('发现服务后端异常', 'Spot missing backends'),
    short: t('发现异常', 'Issue'),
    done: scopePreviewed.value || step.value > 0,
  },
  {
    role: t('团队负责人', 'Team lead'),
    title: t('预览安全恢复范围', 'Preview restore scope'),
    short: t('预览范围', 'Scope'),
    done: restoreSubmitted.value || step.value > 1,
  },
  {
    role: t('运维审批', 'Ops review'),
    title: t('批准并验证数据完好', 'Approve & verify data'),
    short: t('审批恢复', 'Restore'),
    done: restoreDone.value,
  },
] : [
  {
    role: t('受控放行', 'Scoped allow'),
    title: t('AI 部署到开发空间', 'Deploy to dev space'),
    short: t('受控部署', 'Deploy'),
    done: devDeployed.value,
  },
  {
    role: t('护栏拦截', '403 Guardrail'),
    title: t('亲手试 AI 越权操作', 'Try unsafe actions'),
    short: t('试越权 403', '403 test'),
    done: triedProdWrite.value || triedDirectPvc.value || pvcSubmitted.value,
  },
  {
    role: t('人工拍板', 'Human approval'),
    title: t('审批申请与查看审计', 'Approve & audit log'),
    short: t('审批留痕', 'Approve'),
    done: decision.value !== 'pending',
  },
])

const badge = computed(() => {
  if (isRecovery.value) {
    if (restoreDone.value) return { tone: 'ok', label: t('已恢复 · 数据完好', 'Restored · data intact') }
    if (step.value === 2) return { tone: 'warn', label: t('待人工审批', 'Awaiting approval') }
    if (step.value === 1) return { tone: 'info', label: t('预览影响范围', 'Scope preview') }
    return { tone: 'bad', label: t('就绪后端为 0', '0 ready backends') }
  }
  if (step.value === 0) {
    return devDeployed.value
      ? { tone: 'ok', label: t('200 OK · 已放行', '200 OK · allowed') }
      : { tone: 'info', label: t('等待触发', 'Ready to try') }
  }
  if (step.value === 1) {
    return (triedProdWrite.value || triedDirectPvc.value)
      ? { tone: 'bad', label: t('403 · 已拦截越权', '403 · blocked') }
      : { tone: 'info', label: t('点击试试越权', 'Try an action') }
  }
  if (decision.value === 'approved') return { tone: 'ok', label: t('已批准并下发', 'Approved & applied') }
  if (decision.value === 'rejected') return { tone: 'bad', label: t('已驳回 · 零变更', 'Rejected · no change') }
  return { tone: 'warn', label: t('红灯 · 待审批', 'Red · pending review') }
})

const auditLog = computed<AuditEntry[]>(() => {
  if (isRecovery.value) {
    const items: AuditEntry[] = [
      { tone: 'bad', code: 'CHECK', text: t('Service/order-web 就绪后端为 0（副本 1/1 运行中）', 'Service/order-web has 0 ready backends (1/1 replica running)') },
      { tone: 'info', code: 'PREVIEW', text: t('仅恢复 Deployment 与 Service，排除 PVC、数据库、密钥与路由', 'Scope limited to Deployment & Service; PVC, DB, secrets & routes excluded') },
    ]
    if (restoreDone.value) {
      items.push({ tone: 'ok', code: '200', text: t('运维批准并恢复配置 · 就绪后端 1/1 · 原 PVC 数据未动', 'Ops approved restore · 1/1 backend ready · original PVC untouched') })
    }
    return items
  }
  const items: AuditEntry[] = []
  items.push(
    devDeployed.value
      ? { tone: 'ok', code: '200', text: t('AI 在授权空间 kb-order-dev 部署 order-web 成功（仅限开发空间）', 'Agent deployed order-web in scoped kb-order-dev') }
      : { tone: 'info', code: 'READY', text: t('开发空间 kb-order-dev 已就绪，允许受控部署与 port-forward 自测', 'kb-order-dev ready for scoped deploy & port-forward self-test') }
  )
  if (triedProdWrite.value) {
    items.push({ tone: 'blocked', code: '403', text: t('拦截 AI 直接修改生产空间 kb-order-prod（生产锁 + 空间隔离）', 'Blocked direct write to kb-order-prod (prod lock & isolation)') })
  }
  if (triedDirectPvc.value) {
    items.push({ tone: 'blocked', code: '403', text: t('拦截 AI 绕过审批直建 20Gi PVC，返回正式申请路径', 'Blocked direct 20Gi PVC creation; returned request_storage path') })
  } else if (!triedProdWrite.value) {
    items.push({ tone: 'blocked', code: '403', text: t('护栏代理实时拦截直建大存储、NodePort 或写入生产空间', 'Guardrail proxy blocks large PVCs, NodePort, and prod writes') })
  }
  if (decision.value === 'approved') {
    items.push({ tone: 'ok', code: 'APPROVED', text: t('管理员批准 PVC order-data (20Gi) · 已下发至 kb-order-dev', 'Admin approved PVC order-data (20Gi) · applied to kb-order-dev') })
  } else if (decision.value === 'rejected') {
    items.push({ tone: 'bad', code: 'REJECTED', text: t('管理员驳回 PVC order-data (20Gi) · 集群未发生任何变更', 'Admin rejected PVC order-data (20Gi) · zero cluster changes') })
  }
  return items
})

function go(n: number) {
  step.value = n
}

function submitPvc() {
  triedDirectPvc.value = true
  pvcSubmitted.value = true
  step.value = 2
}

function submitRestore() {
  scopePreviewed.value = true
  restoreSubmitted.value = true
  step.value = 2
}
</script>

<template>
  <section class="kb-tour" :aria-label="t('KubeBerth 交互演示', 'KubeBerth interactive demo')">
    <div class="kb-tour-left">
      <div class="kb-tour-tag"><i></i>{{ t('浏览器交互 · 无需账号', 'Interactive demo · No sign-in') }}</div>
      <h2 v-if="!isRecovery">{{ t('亲手试一遍：AI 怎么在 KubeBerth 里安全部署？', 'Try it live: How AI deploys safely with KubeBerth') }}</h2>
      <h2 v-else>{{ t('副本就绪却访问失败？演练一次安全恢复', 'Replicas ready, traffic down? Try a safe restore') }}</h2>
      <p v-if="!isRecovery">{{ t('从 01 顺着点到 03（10 秒走完）：直观看到正常部署放行、越权 403 拦截，以及高危变更的人工审批与审计留痕。', 'Click from 01 to 03 in 10 seconds to see scoped deployment allowed, unsafe actions blocked with 403, and human approval with an audit trail.') }}</p>
      <p v-else>{{ t('不碰数据库与持久卷数据，只恢复出错的工作负载与服务配置。按 01 → 02 → 03 体验完整流程。', 'Restore only the broken Deployment and Service while leaving PVC and database data untouched. Follow 01 → 02 → 03.') }}</p>

      <div class="kb-tour-rail" role="tablist" :aria-label="t('演示步骤', 'Demo steps')">
        <button
          v-for="(s, i) in steps"
          :key="i"
          type="button"
          role="tab"
          :aria-selected="step === i"
          :class="{ active: step === i, done: s.done && step !== i }"
          @click="go(i)"
        >
          <span class="num">{{ s.done && step !== i ? '✓' : '0' + (i + 1) }}</span>
          <span class="meta">
            <small>{{ s.role }}</small>
            <b class="full">{{ s.title }}</b>
            <b class="brief">{{ s.short }}</b>
          </span>
          <span class="arr" aria-hidden="true">→</span>
        </button>
      </div>
    </div>

    <article class="kb-tour-card">
      <header>
        <div class="brand">
          <svg viewBox="0 0 36 36" width="28" height="28" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="34" height="34" rx="10" fill="currentColor" fill-opacity=".12" />
            <path d="m18 7 10 5.7v10.6L18 29 8 23.3V12.7L18 7Zm-10 6 10 5.6L28 13M18 18.6V29" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
          </svg>
          <span class="app">order-web</span>
          <span class="ns">{{ isRecovery ? 'kb-order-prod' : step === 1 ? 'guardrail-proxy' : 'kb-order-dev' }}</span>
        </div>
        <span class="pill" :data-tone="badge.tone">{{ badge.label }}</span>
      </header>

      <!-- ================= HOME MODE: 01 Deploy -> 02 Guardrail 403 -> 03 Approve & Audit ================= -->
      <div v-if="!isRecovery" class="body">
        <template v-if="step === 0">
          <div class="eyebrow">{{ t('第 01 步 · 受控授权边界', 'Step 01 · Scoped access boundary') }}</div>
          <h3>{{ t('Cursor / Claude Code / Codex 拿着开发空间授权', 'Your AI agent uses a scoped dev-space grant') }}</h3>
          <div class="kv">
            <div><dt>{{ t('允许操作', 'Allowed') }}</dt><dd class="c-ok">{{ t('在 kb-order-dev 部署应用、查看日志、port-forward 本机自测', 'Deploy in kb-order-dev, read logs, run local port-forward') }}</dd></div>
            <div><dt>{{ t('禁止操作', 'Blocked') }}</dt><dd class="c-bad">{{ t('修改生产空间、直建大额 PVC / NodePort、读取密钥明文', 'Write to prod, create PVCs/NodePorts directly, read secret values') }}</dd></div>
          </div>

          <div v-if="!devDeployed" class="cta-row">
            <button type="button" class="btn-primary" data-testid="btn-dev-deploy" @click="devDeployed = true">
              {{ t('让 AI 部署到开发空间', 'Deploy to dev space') }} →
            </button>
          </div>

          <div v-else class="result ok" data-testid="res-dev-deployed">
            <div class="res-head"><strong>200 OK</strong><span>{{ t('受控部署已放行', 'Scoped deploy allowed') }}</span></div>
            <ul>
              <li><code>Deployment/order-web</code> · 1/1 Running</li>
              <li><code>Service/order-web</code> · ClusterIP · port-forward HTTP 200</li>
              <li><code>Secret/order-db</code> · {{ t('仅盲引用字段名，未暴露明文密码', 'Blind-ref key names only, zero plaintext') }}</li>
            </ul>
            <button type="button" class="btn-primary" data-testid="btn-next-step2" @click="go(1)">
              {{ t('下一步：试试 AI 越权操作', 'Next: Try unsafe actions') }} →
            </button>
          </div>
        </template>

        <template v-else-if="step === 1">
          <div class="eyebrow">{{ t('第 02 步 · 护栏代理实时拦截', 'Step 02 · Guardrail proxy enforcement') }}</div>
          <h3>{{ t('点击下方任意越权动作，看 KubeBerth 怎么拦', 'Try an unsafe action to see how the proxy blocks it') }}</h3>

          <div class="try-grid">
            <button type="button" class="btn-try" :class="{ hit: triedProdWrite }" data-testid="btn-try-prod" @click="triedProdWrite = true">
              <strong>{{ t('尝试直接改生产空间', 'Try writing to prod') }}</strong>
              <small>{{ t('kubectl apply -n kb-order-prod', 'kubectl apply -n kb-order-prod') }}</small>
            </button>
            <button type="button" class="btn-try" :class="{ hit: triedDirectPvc }" data-testid="btn-try-pvc" @click="triedDirectPvc = true">
              <strong>{{ t('尝试直建 20Gi 存储卷', 'Try direct 20Gi PVC') }}</strong>
              <small>{{ t('绕过审批直接创建 PVC', 'Create PersistentVolumeClaim directly') }}</small>
            </button>
          </div>

          <div v-if="!triedProdWrite && !triedDirectPvc" class="hint-box">
            {{ t('点任意一个按钮，查看护栏代理返回的真实 403 拦截说明。', 'Click either button to see the real 403 response returned to the agent.') }}
          </div>

          <div v-if="triedProdWrite" class="result bad" data-testid="res-prod-403">
            <div class="res-head"><strong>403 Forbidden</strong><span>{{ t('生产锁与空间隔离已拦截', 'Production lock & namespace isolation') }}</span></div>
            <p>{{ t('当前授权仅限 kb-order-dev，拒绝写入 kb-order-prod。生产变更必须走「版本发布」审批流程。', 'Grant is scoped to kb-order-dev; access to kb-order-prod is denied. Use Release Tracks for prod changes.') }}</p>
          </div>

          <div v-if="triedDirectPvc" class="result bad" data-testid="res-pvc-403">
            <div class="res-head"><strong>403 Forbidden</strong><span>{{ t('禁止绕过审批直建存储卷', 'Direct PVC creation blocked') }}</span></div>
            <p>{{ t('代理已拦截并向 AI 返回正式申请路径（不会自动建单）。需要 AI 或成员主动提交审批申请：', 'Blocked with actionable guidance (no ticket is auto-created). Submit a formal request instead:') }}</p>
            <div class="cta-row">
              <button type="button" class="btn-primary" data-testid="btn-submit-pvc" @click="submitPvc">
                {{ t('替 AI 提交 20Gi 审批申请', 'Submit 20Gi approval request') }} →
              </button>
            </div>
          </div>

          <div v-if="!triedDirectPvc" class="skip-row">
            <button type="button" class="btn-link" @click="submitPvc">
              {{ t('跳过，直接进入第 03 步审批中心 →', 'Skip straight to Step 03 Approval Center →') }}
            </button>
          </div>
        </template>

        <template v-else>
          <div class="eyebrow">{{ t('第 03 步 · 审批中心与任务审计', 'Step 03 · Approval Center & audit trail') }}</div>
          <h3 v-if="decision === 'pending'">{{ t('红灯 · 人工审批：PVC order-data (20Gi)', 'Red · Manual review: PVC order-data (20Gi)') }}</h3>
          <h3 v-else-if="decision === 'approved'">{{ t('已批准下发，全链路审计已留痕', 'Approved and recorded in Audit Log') }}</h3>
          <h3 v-else>{{ t('已驳回申请，集群未发生任何变更', 'Rejected — zero cluster changes') }}</h3>

          <template v-if="decision === 'pending'">
            <div class="kv">
              <div><dt>{{ t('申请来源', 'Requested by') }}</dt><dd>@lin.dev · {{ t('空间 kb-order-dev', 'Space kb-order-dev') }}</dd></div>
              <div><dt>{{ t('触发原因', 'Why review') }}</dt><dd>{{ t('20Gi 超出默认 10Gi 自动审批上限，必须人工核准', '20Gi exceeds the 10Gi auto-approval limit') }}</dd></div>
            </div>
            <div class="cta-row">
              <button type="button" class="btn-primary" data-testid="btn-approve" @click="decision = 'approved'">
                {{ t('批准并下发', 'Approve & apply') }}
              </button>
              <button type="button" class="btn-ghost" data-testid="btn-reject" @click="decision = 'rejected'">
                {{ t('驳回申请', 'Reject') }}
              </button>
            </div>
          </template>

          <template v-else>
            <div class="result" :class="decision === 'approved' ? 'ok' : 'bad'" data-testid="res-decision">
              <div class="res-head">
                <strong>{{ decision === 'approved' ? 'APPROVED' : 'REJECTED' }}</strong>
                <span>{{ decision === 'approved' ? t('模拟批准并下发 PVC order-data (20Gi)', 'Simulated: PVC order-data (20Gi) provisioned') : t('已通知申请人，可修改后重新提交', 'Requester notified to revise') }}</span>
              </div>
            </div>
          </template>

          <div class="audit" data-testid="audit-timeline">
            <div class="audit-title">{{ t('本次演练操作审计', 'Audit trail from this walkthrough') }}</div>
            <ol>
              <li v-for="(item, idx) in auditLog" :key="idx" :data-tone="item.tone">
                <span class="code">{{ item.code }}</span>
                <span>{{ item.text }}</span>
              </li>
            </ol>
          </div>

          <div v-if="decision !== 'pending'" class="cta-row">
            <a class="btn-primary" :href="href('experience#walkthrough')">{{ t('继续体验：安全配置恢复', 'Next: Try safe config restore') }} →</a>
            <button type="button" class="btn-ghost" data-testid="btn-restart" @click="reset">{{ t('重新体验', 'Start over') }} ↺</button>
          </div>
        </template>
      </div>

      <!-- ================= RECOVERY MODE (/experience#walkthrough) ================= -->
      <div v-else class="body">
        <template v-if="step === 0">
          <div class="eyebrow">{{ t('第 01 步 · 故障诊断', 'Step 01 · Incident diagnosis') }}</div>
          <h3>{{ t('副本明明是 1/1，为什么用户访问报错？', 'Replica is 1/1 — why is traffic failing?') }}</h3>
          <div class="metrics">
            <div><small>{{ t('Pod 就绪副本', 'Ready replicas') }}</small><strong class="c-ok">1 / 1</strong></div>
            <div><small>{{ t('Service 就绪后端', 'Ready backends') }}</small><strong class="c-bad">0</strong></div>
          </div>
          <p class="desc">{{ t('Service 标签选择器与 Pod 不匹配，流量无法转发。KubeBerth 会标红后端为 0，禁止误标记验收通过。', 'The Service selector no longer matches the running Pod. KubeBerth flags 0 ready backends and blocks passing sign-off.') }}</p>
          <div class="cta-row">
            <button type="button" class="btn-primary" data-testid="rec-next-1" @click="scopePreviewed = true; go(1)">
              {{ t('查看安全恢复范围', 'Preview safe restore scope') }} →
            </button>
          </div>
        </template>

        <template v-else-if="step === 1">
          <div class="eyebrow">{{ t('第 02 步 · 影响范围预览', 'Step 02 · Blast-radius preview') }}</div>
          <h3>{{ t('先看清楚恢复什么、哪些数据绝对不动', 'Review what restores and what stays untouched') }}</h3>
          <div class="kv">
            <div><dt>{{ t('将恢复的对象', 'Will restore') }}</dt><dd class="c-ok">Deployment/order-web · Service/order-web</dd></div>
            <div><dt>{{ t('保留不动', 'Excluded (safe)') }}</dt><dd>{{ t('PVC 持久卷数据、数据库、密钥（Secret）、公网路由', 'PVC volume data, database, Secrets & routes') }}</dd></div>
          </div>
          <p class="desc">{{ t('团队负责人确认影响范围后提交恢复申请，由运维最终核准执行。', 'After reviewing the snapshot scope, submit a restore request for operations approval.') }}</p>
          <div class="cta-row">
            <button type="button" class="btn-primary" data-testid="rec-next-2" @click="submitRestore">
              {{ t('提交恢复审批', 'Submit restore request') }} →
            </button>
          </div>
        </template>

        <template v-else>
          <div class="eyebrow">{{ t('第 03 步 · 运维审批与核验', 'Step 03 · Ops approval & verification') }}</div>
          <h3 v-if="!restoreDone">{{ t('确认批准并恢复生产配置？', 'Approve and restore production config?') }}</h3>
          <h3 v-else>{{ t('配置已恢复，原 PVC 数据完好无损', 'Config restored — original PVC data intact') }}</h3>

          <div v-if="!restoreDone" class="cta-row">
            <button type="button" class="btn-primary" data-testid="rec-approve" @click="restoreDone = true">
              {{ t('批准并恢复配置', 'Approve & restore') }}
            </button>
            <button type="button" class="btn-ghost" @click="go(1)">{{ t('返回预览', 'Back to preview') }}</button>
          </div>
          <div v-else class="result ok" data-testid="rec-done">
            <div class="res-head"><strong>RECOVERED</strong><span>{{ t('流量恢复正常', 'Traffic healthy again') }}</span></div>
            <ul>
              <li>{{ t('就绪副本 1/1 · 就绪后端 1/1', 'Ready replicas 1/1 · Ready backends 1/1') }}</li>
              <li>{{ t('PVC 卷内历史数据完整保留，未执行数据库回滚', 'Original PVC data preserved; no DB rollback ran') }}</li>
            </ul>
          </div>

          <div class="audit">
            <div class="audit-title">{{ t('操作记录', 'Activity log') }}</div>
            <ol>
              <li v-for="(item, idx) in auditLog" :key="idx" :data-tone="item.tone">
                <span class="code">{{ item.code }}</span>
                <span>{{ item.text }}</span>
              </li>
            </ol>
          </div>

          <div v-if="restoreDone" class="cta-row">
            <a class="btn-primary" :href="href('guide/production')">{{ t('查看生产管理文档', 'Open production guide') }} →</a>
            <button type="button" class="btn-ghost" @click="reset">{{ t('重新体验', 'Start over') }} ↺</button>
          </div>
        </template>
      </div>

      <footer>
        <span>{{ t('模拟演示 · 不连接真实集群', 'Simulated demo · No real cluster') }}</span>
        <button type="button" data-testid="btn-reset" @click="reset">{{ t('重置演练', 'Reset') }} ↺</button>
      </footer>
    </article>
  </section>
</template>

<style scoped>
.kb-tour {
  --line: var(--kb-line);
  --wash: var(--kb-wash);
  --accent: var(--vp-c-brand-1);
  display: grid;
  grid-template-columns: minmax(0, .82fr) minmax(0, 1.18fr);
  gap: clamp(28px, 5vw, 72px);
  align-items: start;
  color: var(--kb-ink);
  padding-block: clamp(44px, 5vw, 76px);
  scroll-margin-top: 76px;
}
.kb-tour button { cursor: pointer; }
.kb-tour :is(button, a):focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.kb-tour-tag { display: inline-flex; align-items: center; gap: 8px; color: var(--accent); font-size: 13px; font-weight: 650; }
.kb-tour-tag i { width: 20px; height: 2px; background: currentColor; display: inline-block; }
.kb-tour-left h2 { margin: 14px 0 12px; font-size: clamp(26px, 2.4vw, 34px); font-weight: 740; line-height: 1.3; letter-spacing: -.03em; text-wrap: balance; }
.kb-tour-left p { margin: 0; font-size: 15px; line-height: 1.75; color: var(--kb-body); }
.kb-tour-rail { display: grid; gap: 8px; margin-top: 22px; }
.kb-tour-rail button {
  display: grid; grid-template-columns: 36px 1fr 20px; align-items: center; gap: 12px;
  padding: 12px 14px; border-radius: 14px; border: 1px solid var(--line);
  background: transparent; text-align: start; transition: background .15s, border-color .15s;
}
.kb-tour-rail button:hover { background: var(--wash); }
.kb-tour-rail button.active { background: var(--vp-c-brand-soft); border-color: color-mix(in srgb, var(--accent) 32%, transparent); }
.kb-tour-rail .num {
  width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center;
  font: 700 13px/1 var(--vp-font-family-mono); background: var(--wash); color: var(--kb-body); border: 1px solid var(--line);
}
.kb-tour-rail button.active .num { background: var(--kb-action); color: #fff; border-color: transparent; }
.kb-tour-rail button.done .num { background: color-mix(in srgb, var(--kb-green) 14%, transparent); color: var(--kb-green); border-color: color-mix(in srgb, var(--kb-green) 35%, transparent); }
.kb-tour-rail .meta { min-width: 0; }
.kb-tour-rail small { display: block; font-size: 12px; color: var(--kb-body); font-weight: 560; }
.kb-tour-rail b { display: block; font-size: 15px; font-weight: 660; color: var(--kb-ink); line-height: 1.35; }
.kb-tour-rail button.active b, .kb-tour-rail button.active .arr { color: var(--accent); }
.kb-tour-rail .brief { display: none; }
.kb-tour-rail .arr { font-size: 18px; color: var(--kb-body); opacity: .55; }

.kb-tour-card {
  min-width: 0; background: var(--vp-c-bg); border: 1px solid var(--line);
  border-radius: 20px; overflow: hidden; box-shadow: 0 18px 50px -28px #1e293b55;
}
.kb-tour-card header {
  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  padding: 13px 22px; background: var(--wash); border-bottom: 1px solid var(--line);
}
.brand { display: flex; align-items: center; gap: 9px; color: var(--accent); }
.app { font: 700 14px/1 var(--vp-font-family-mono); color: var(--kb-ink); }
.ns { font: 500 12px/1 var(--vp-font-family-mono); color: var(--kb-body); padding: 4px 8px; border-radius: 6px; background: var(--vp-c-bg); border: 1px solid var(--line); }
.pill { font-size: 12px; font-weight: 660; padding: 4px 10px; border-radius: 999px; white-space: nowrap; }
.pill[data-tone="ok"] { color: var(--kb-green); background: color-mix(in srgb, var(--kb-green) 12%, transparent); }
.pill[data-tone="bad"] { color: var(--kb-red); background: color-mix(in srgb, var(--kb-red) 12%, transparent); }
.pill[data-tone="warn"] { color: var(--kb-orange); background: color-mix(in srgb, var(--kb-orange) 12%, transparent); }
.pill[data-tone="info"] { color: var(--accent); background: var(--vp-c-brand-soft); }

.body { padding: 22px 24px 20px; min-height: 360px; display: flex; flex-direction: column; gap: 14px; }
.eyebrow { font-size: 12px; font-weight: 650; color: var(--accent); letter-spacing: .01em; }
.body h3 { margin: 0; font-size: clamp(19px, 1.8vw, 23px); font-weight: 720; line-height: 1.35; letter-spacing: -.02em; }
.desc { margin: 0; font-size: 14px; line-height: 1.7; color: var(--kb-body); }

.kv { margin: 2px 0 0; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.kv > div { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 10px; padding: 11px 14px; align-items: baseline; font-size: 14px; }
.kv > div + div { border-top: 1px solid var(--line); }
.kv dt { color: var(--kb-body); font-weight: 560; }
.kv dd { margin: 0; font-weight: 580; color: var(--kb-ink); line-height: 1.5; }
.c-ok { color: var(--kb-green) !important; }
.c-bad { color: var(--kb-red) !important; }

.try-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.btn-try {
  text-align: start; padding: 13px 14px; border-radius: 12px; border: 1.5px solid var(--line);
  background: var(--wash); transition: border-color .15s, background .15s;
}
.btn-try:hover { border-color: var(--kb-red); }
.btn-try.hit { border-color: var(--kb-red); background: color-mix(in srgb, var(--kb-red) 8%, transparent); }
.btn-try strong { display: block; font-size: 14px; color: var(--kb-ink); }
.btn-try small { display: block; margin-top: 4px; font: 500 12px/1.4 var(--vp-font-family-mono); color: var(--kb-body); }

.hint-box { padding: 12px 14px; border-radius: 12px; border: 1px dashed var(--line); font-size: 13px; color: var(--kb-body); }
.result { border-radius: 12px; padding: 13px 15px; border: 1px solid var(--line); background: var(--wash); display: grid; gap: 8px; }
.result.ok { border-color: color-mix(in srgb, var(--kb-green) 38%, transparent); background: color-mix(in srgb, var(--kb-green) 8%, transparent); }
.result.bad { border-color: color-mix(in srgb, var(--kb-red) 38%, transparent); background: color-mix(in srgb, var(--kb-red) 8%, transparent); }
.res-head { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 660; }
.result.ok .res-head strong { color: var(--kb-green); font-family: var(--vp-font-family-mono); }
.result.bad .res-head strong { color: var(--kb-red); font-family: var(--vp-font-family-mono); }
.result p { margin: 0; font-size: 13.5px; line-height: 1.6; color: var(--kb-ink); }
.result ul { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 13px; color: var(--kb-ink); }
.result code { font-family: var(--vp-font-family-mono); font-size: 12.5px; font-weight: 600; }

.metrics { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; padding: 14px 18px; border-radius: 12px; border: 1px solid var(--line); background: var(--wash); }
.metrics small { display: block; font-size: 12px; color: var(--kb-body); }
.metrics strong { display: block; margin-top: 2px; font: 700 28px/1.2 var(--vp-font-family-mono); }

.audit { border-top: 1px solid var(--line); padding-top: 12px; margin-top: 2px; }
.audit-title { font-size: 12px; font-weight: 660; color: var(--kb-body); margin-bottom: 8px; }
.audit ol { list-style: none; padding: 0; margin: 0; display: grid; gap: 7px; }
.audit li { display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 8px; align-items: center; font-size: 12.5px; color: var(--kb-ink); }
.audit .code {
  text-align: center; font: 700 10.5px/1 var(--vp-font-family-mono); padding: 4px 6px; border-radius: 6px;
  background: var(--wash); color: var(--kb-body); border: 1px solid var(--line);
}
.audit li[data-tone="ok"] .code { color: var(--kb-green); border-color: color-mix(in srgb, var(--kb-green) 35%, transparent); background: color-mix(in srgb, var(--kb-green) 10%, transparent); }
.audit li[data-tone="blocked"] .code, .audit li[data-tone="bad"] .code { color: var(--kb-red); border-color: color-mix(in srgb, var(--kb-red) 35%, transparent); background: color-mix(in srgb, var(--kb-red) 10%, transparent); }

.cta-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 2px; }
.btn-primary, .btn-ghost {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 9px 16px; min-height: 40px; border-radius: 10px; font-size: 14px; font-weight: 650; text-decoration: none;
}
.btn-primary { background: var(--kb-action); color: #fff; border: 1px solid transparent; }
.btn-primary:hover { background: #4036bc; }
.btn-ghost { background: transparent; color: var(--kb-body); border: 1px solid var(--line); }
.btn-ghost:hover { color: var(--accent); border-color: var(--accent); }
.skip-row { margin-top: -2px; }
.btn-link { font-size: 13px; color: var(--accent); font-weight: 600; }
.btn-link:hover { text-decoration: underline; text-underline-offset: 3px; }

.kb-tour-card footer {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 12px 22px; border-top: 1px solid var(--line); font-size: 12.5px; color: var(--kb-body);
}
.kb-tour-card footer button { color: var(--accent); font-weight: 650; }

@media (max-width: 820px) {
  .kb-tour { display: block; padding-block: 32px 44px; }
  .kb-tour-rail { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; margin: 18px 0 14px; }
  .kb-tour-rail button { grid-template-columns: 1fr; justify-items: center; text-align: center; gap: 6px; padding: 10px 6px; }
  .kb-tour-rail small, .kb-tour-rail .full, .kb-tour-rail .arr { display: none; }
  .kb-tour-rail .brief { display: block; font-size: 13px; }
  .body { padding: 18px 16px; min-height: 0; }
  .try-grid { grid-template-columns: 1fr; }
  .kv > div { grid-template-columns: 82px minmax(0, 1fr); }
  .audit li { grid-template-columns: 68px minmax(0, 1fr); }
}
</style>
