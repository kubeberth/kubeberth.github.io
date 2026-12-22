<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import { nextPhase, releaseState, type Action, type Journey, type Phase } from './orderJourney'

const props = withDefaults(defineProps<{ locale: 'zh' | 'en'; mode?: Journey }>(), { mode: 'recovery' })
const t = (zh: string, en: string) => props.locale === 'en' ? en : zh
const href = (slug: string) => withBase((props.locale === 'en' ? '/en/' : '/') + slug)
const restore = computed(() => props.mode === 'recovery')
const phase = ref<Phase>('review')
const panel = ref(restore.value ? 0 : 2)
const reason = ref(0)
const title = ref<HTMLElement>()
const info = computed(() => releaseState(props.mode, phase.value))
const reasons = computed(() => restore.value
  ? [t('需要复核快照时间', 'Confirm the snapshot time'), t('请核对受影响的应用', 'Review affected applications')]
  : [t('发布窗口还没到', 'Outside the release window'), t('请补充回退方案', 'Add a rollback plan')])
const stateTitle = computed(() => {
  if (panel.value < 2) {
    if (!restore.value) return t('已完成', 'Completed')
    if (info.value.done || info.value.changed) return t('故障回顾', 'Incident history')
    return panel.value === 0 ? t('业务异常', 'Service issue') : t('恢复预览', 'Preview')
  }
  if (phase.value === 'rejected') return t('已驳回', 'Rejected')
  if (phase.value === 'deployed') return t('待验证', 'Check required')
  if (phase.value === 'verified') return t('已验证', 'Verified')
  return t('待审批', 'Pending review')
})
const stages = computed(() => restore.value ? [
  [t('运维', 'Operations'), t('核对服务异常', 'Check service health'), t('服务异常', 'Incident')],
  [t('团队负责人', 'Team lead'), t('预览恢复范围', 'Preview the restore'), t('恢复预览', 'Preview')],
  [t('运维', 'Operations'), t('审核恢复申请', 'Review the restore'), t('恢复审批', 'Review')],
] : [
  [t('开发者与 Codex', 'Developer & Codex'), t('限定开发权限', 'Scope the deployment'), t('开发权限', 'Access')],
  [t('测试与团队负责人', 'Tester & lead'), t('用订单验证版本', 'Verify a test order'), t('测试验收', 'Testing')],
  [t('运维', 'Operations'), t('决定是否上线', 'Decide what ships'), t('生产审批', 'Release')],
])
const headline = computed(() => {
  if (panel.value < 2) return stages.value[panel.value][1]
  switch (phase.value) {
    case 'reason': return t('选择驳回原因', 'Choose a reason')
    case 'rejected': return restore.value ? t('已退回，服务仍需排查', 'Returned for investigation') : t('已退回，线上版本未变', 'Production stays on the current version')
    case 'deployed': return restore.value ? t('配置已恢复，订单还在吗？', 'Restored. Did the orders survive?') : t('配置已下发，能下单吗？', 'Deployed. Can customers order?')
    case 'verified': return restore.value ? t('两笔订单都能查到', 'Both orders are still there') : t('新版本已拦住重复订单', 'Duplicate order prevented')
    default: return restore.value ? t('恢复生产配置', 'Restore production configuration') : t('生产发布申请', 'Production release request')
  }
})
const requested = ref(!restore.value)
const finalStep = computed(() => panel.value === 2 && phase.value !== 'review')
const running = computed(() => panel.value === 2 ? info.value.current : info.value.before)
const entries = computed(() => {
  const rows = restore.value ? [
    t('运维发现服务没有就绪后端', 'Operations found no ready backends'),
  ] : [
    t('开发成员用受限授权部署订单服务', 'A developer deployed Order Desk with a scoped grant'),
    t('测试人员核实订单，负责人确认验收', 'The tester checked the order and the lead signed off'),
    t('负责人提交生产发布申请', 'The lead requested production release'),
  ]
  if (restore.value && requested.value) rows.push(t('负责人申请恢复两个配置对象', 'The lead requested a restore of two objects'))
  if (phase.value === 'rejected') rows.push(t('运维驳回申请', 'Operations rejected the request') + ' · ' + reasons.value[reason.value])
  if (info.value.changed) rows.push(restore.value ? t('运维批准并恢复配置', 'Operations approved the restore') : t('运维批准发布', 'Operations approved the release'))
  if (info.value.checked) rows.push(restore.value ? t('已核对原卷和两笔订单', 'The original volume and both orders were checked') : t('同一编号提交两次，只生成一笔订单', 'The same ID was submitted twice and created one order'))
  return rows
})
function reset() {
  panel.value = restore.value ? 0 : 2
  requested.value = !restore.value
  phase.value = 'review'
  reason.value = 0
}
watch(() => props.mode, reset)
async function focusPanel() {
  await nextTick()
  title.value?.focus({ preventScroll: true })
  const bounds = title.value?.closest('article')?.getBoundingClientRect()
  if (bounds && (bounds.top < 74 || bounds.top > window.innerHeight * 0.44))
    title.value?.closest('article')?.scrollIntoView({ block: 'start' })
}
function view(n: number) {
  if (n < 0 || n > 2 || (n === 2 && !requested.value)) return
  panel.value = n
  if (phase.value === 'reason') phase.value = 'review'
  void focusPanel()
}
function step(action: Action) {
  if (action === 'reset') reset()
  else if (panel.value === 2 && requested.value) phase.value = nextPhase(phase.value, action)
  void focusPanel()
}
function requestRestore() {
  if (!restore.value || panel.value !== 1 || requested.value) return
  requested.value = true
  view(2)
}
</script>

<template>
  <section class="order-tour" :class="{ recovery: restore }" :aria-label="t('订单服务交互演练', 'Interactive Order Desk walkthrough')">
    <div class="narrative">
      <div class="tagline"><i></i>{{ t('浏览器演练 · 无需账号', 'Interactive demo · No sign-in') }}</div>
      <h2 v-if="!restore">{{ t('Codex 部署之后，谁来决定上线？', 'Codex deployed to dev. Who decides what ships?') }}</h2>
      <h2 v-else-if="locale === 'zh'">副本就绪，<span class="keep">为什么还下不了单？</span></h2>
      <h2 v-else>The replica is ready. Why are orders failing?</h2>
      <p v-if="!restore">{{ t('新版本要防止重复下单。作为值班运维，先查看 Codex 的开发权限和测试结果，再决定是否发布。', 'This update prevents duplicate orders. You’re on call. Review the grant and test results before you decide.') }}</p>
      <p v-else>{{ t('模拟一次发布后的故障。先看服务后端，再和团队一起决定要恢复哪些配置。', 'Work through a simulated incident. Inspect the service backends and review exactly what the team wants to restore.') }}</p>
      <div class="role-rail" role="group" :aria-label="t('查看各环节', 'Explore the stages')">
        <button type="button" v-for="(stage, i) in stages" :key="i" @click="view(i)"
          :disabled="i === 2 && !requested" :aria-pressed="panel === i">
          <span class="step-number">0{{ i + 1 }}</span>
          <span><small>{{ stage[0] }}</small><b class="full-step">{{ stage[1] }}</b><b class="brief-step">{{ stage[2] }}</b></span>
          <span aria-hidden="true" class="arrow">→</span>
        </button>
      </div>
    </div>
    <article class="console" :class="{ result: finalStep }">
      <header>
        <svg viewBox="0 0 36 36" width="36" height="36" fill="none" aria-hidden="true">
          <rect x="1" y="1" width="34" height="34" rx="10" fill="currentColor" fill-opacity=".1"/>
          <path d="m18 7 10 5.7v10.6L18 29 8 23.3V12.7L18 7Zm-10 6 10 5.6L28 13M18 18.6V29m-5-19 10 5.5v4" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>
        </svg>
        <span class="app">order-desk</span>
        <span class="status" :class="{ warn: panel < 2 ? restore && panel === 0 && !info.done && !info.changed : phase === 'rejected', ok: panel < 2 ? !restore : phase === 'verified' }">
          {{ stateTitle }}
        </span>
      </header>
      <div class="sheet">
        <div class="context">{{ stages[panel][0] }}<span> / </span>{{ restore || panel === 2 ? 'orders-prod' : panel === 0 ? 'orders-dev' : 'orders-test' }}</div>
        <h3 ref="title" tabindex="-1" aria-live="polite">{{ headline }}</h3>
        <template v-if="panel === 0 && !restore">
          <blockquote>{{ t('“把订单服务部署到我的开发空间，下一笔测试单，再查回来。”', '“Deploy Order Desk in my dev space. Place a test order and read it back.”') }}</blockquote>
          <dl>
            <div><dt>{{ t('允许', 'Allowed') }}</dt><dd>{{ t('部署应用、查看运行状态', 'Deploy apps and check status') }}</dd></div>
            <div><dt>{{ t('未授权', 'Outside scope') }}</dt><dd>{{ t('容器内执行命令、直接写入生产', 'Container commands and production writes') }}</dd></div>
            <div><dt>{{ t('开发验证', 'Dev check') }}</dt><dd class="good">KB-1042 · {{ t('读回 1 笔', '1 match') }}</dd></div>
          </dl>
          <details class="request-hint">
            <summary>{{ t('如果还需要公网访问呢？', 'What if the app needs public access?') }}</summary>
            <p>{{ t('先查已有申请。没有待处理的申请时，Codex 可以提交路由申请，凭原编号查询审批和配置结果，再验证地址是否可达。', 'Check existing requests first. If none is pending, Codex can request a route. Use its ID to check approval and provisioning, then test the address.') }}</p>
            <a :href="href('guide/tri-color-approvals')">{{ t('查看资源申请流程', 'See the request workflow') }} →</a>
          </details>
          <button class="action" type="button" @click="view(1)">{{ t('查看测试结果', 'See test results') }} →</button>
        </template>
        <template v-else-if="panel === 1 && !restore">
          <div class="receipt"><small>{{ t('测试环境 · 独立订单', 'Test space · Separate order') }}</small><strong>QA-201</strong>
            <span class="good">{{ t('首次提交成功，再次提交被拦截', 'First order accepted, duplicate blocked') }}</span></div>
          <p>{{ t('测试人员用同一个订单号提交两次，再按编号查询，只查到一笔。团队负责人确认验收，提交了生产发布申请。', 'A tester submitted the same ID twice and found exactly one order. The team lead signed off and requested a production release.') }}</p>
          <button class="action" type="button" @click="view(2)">{{ t('查看发布申请', 'Review the request') }} →</button>
        </template>
        <template v-else-if="panel === 0 && restore">
          <div class="signals">
            <div><small>{{ t('就绪副本', 'Ready replicas') }}</small><strong class="good">1 / 1</strong></div>
            <div><small>{{ t('就绪后端', 'Ready backends') }}</small><strong class="bad">0</strong></div>
          </div>
          <p>{{ t('本次演练中，Service 选错了后端。应用实例正在运行，服务却无法把请求转给它。此时不能登记验证通过。', 'The Service selector in this drill does not match the running Pod. Requests cannot reach it. A passing check cannot be recorded.') }}</p>
          <button class="action" type="button" @click="view(1)">{{ t('预览恢复范围', 'Preview restore scope') }} →</button>
        </template>
        <template v-else-if="panel === 1 && restore">
          <dl>
            <div><dt>{{ t('恢复目标', 'Restore point') }}</dt><dd>{{ info.before }} → {{ info.after }}</dd></div>
            <div><dt>{{ t('涉及对象', 'In scope') }}</dt><dd>Deployment / order-desk<br>Service / order-desk</dd></div>
            <div><dt>{{ t('不包含', 'Excluded') }}</dt><dd>{{ t('数据库、卷数据、密钥、路由', 'Database, volume data, secrets and routes') }}</dd></div>
          </dl>
          <p>{{ t('申请原因是订单服务没有可用后端。恢复前先核对快照中的全部对象，范围可能涵盖同一空间的其他应用。', 'Orders have no available backends. Review every object in the snapshot. Other apps in the space may be affected.') }}</p>
          <button class="action" v-if="!requested" type="button" @click="requestRestore">{{ t('提交恢复申请', 'Request a restore') }} →</button>
          <button class="action" v-else type="button" @click="view(2)">{{ t('查看恢复申请', 'View request') }} →</button>
        </template>
        <template v-else-if="phase === 'review'">
          <div class="versions">
            <div><small>{{ t('生产当前版本', 'In production') }}</small><strong>{{ running }}</strong></div>
            <span class="version-arrow" aria-hidden="true">→</span>
            <div><small>{{ restore ? t('快照对应版本', 'Snapshot version') : t('申请发布版本', 'Requested version') }}</small><strong>{{ info.after }}</strong></div>
          </div>
          <dl v-if="!restore">
            <div><dt>{{ t('申请人', 'Requested by') }}</dt><dd>{{ t('林昕 · 团队负责人', 'Lin · Team lead') }}</dd></div>
            <div><dt>{{ t('测试结果', 'Test result') }}</dt><dd><button class="inline-check" type="button" @click="view(1)">{{ t('QA-201 已验收', 'QA-201 verified') }} ↗</button></dd></div>
            <div><dt>{{ t('本次变更', 'Change') }}</dt><dd>{{ t('拦截订单号相同的重复请求', 'Block duplicate order IDs') }}</dd></div>
          </dl>
          <dl v-else>
            <div><dt>{{ t('申请原因', 'Reason') }}</dt><dd>{{ t('Service 没有可用后端，订单请求失败', 'No backends available to serve order requests') }}</dd></div>
            <div><dt>{{ t('核对范围', 'Scope') }}</dt><dd>{{ t('仅恢复工作负载和服务配置', 'Restore Deployment and Service only') }}</dd></div>
          </dl>
          <div class="buttons">
            <button class="action" type="button" @click="step('approve')">{{ restore ? t('批准并执行', 'Approve restore') : t('批准并发布', 'Approve release') }}</button>
            <button class="secondary" type="button" @click="step('explain')">{{ t('驳回', 'Reject') }}</button>
          </div>
        </template>
        <template v-else-if="phase === 'reason'">
          <p>{{ t('选择示例原因。驳回后保留当前配置，申请人可查看原因。', 'Choose a sample reason. The current configuration stays in place, and the requester can see why.') }}</p>
          <fieldset>
            <legend>{{ t('驳回原因', 'Reason for rejection') }}</legend>
            <label v-for="(r, i) in reasons" :key="r"><input v-model="reason" type="radio" :value="i" name="decision-note">{{ r }}</label>
          </fieldset>
          <div class="buttons">
            <button class="danger" type="button" @click="step('reject')">{{ t('确认驳回', 'Confirm rejection') }}</button>
            <button class="secondary" type="button" @click="step('cancel')">{{ t('取消', 'Cancel') }}</button>
          </div>
        </template>
        <template v-else-if="phase === 'deployed'">
          <dl>
            <div><dt>{{ t('当前版本', 'Current version') }}</dt><dd>{{ running }}</dd></div>
            <div><dt>{{ t('就绪副本', 'Ready replicas') }}</dt><dd class="good">1 / 1</dd></div>
            <div><dt>{{ t('就绪后端', 'Ready backends') }}</dt><dd class="good">1</dd></div>
          </dl>
          <p>{{ restore ? t('再查一次原卷上的两笔订单，确认发布前后的记录都还在。', 'Check both orders on the original volume, including the one placed after the release.') : t('服务已经就绪。再用同一个订单号提交两次，看看新版本能否拦住重复订单。', 'The service is ready. Submit the same order twice to check whether the new version prevents duplicates.') }}</p>
          <button class="action" type="button" @click="step('check')">{{ restore ? t('模拟查询原订单', 'Check both sample orders') : t('模拟重复下单', 'Submit an order twice') }} →</button>
        </template>
        <template v-else>
          <div class="receipt" v-if="info.checked">
            <small>{{ t('生产验证', 'Production check') }} · {{ running }}</small>
            <strong>{{ restore ? 'PR-8841 · PR-8842' : 'PR-8842' }}</strong>
            <span class="good">{{ restore ? t('原卷保留 · 已查到两笔订单', 'Same volume · Both orders found') : t('提交两次，按编号只查到一笔订单', 'Two submissions, exactly one order') }}</span>
          </div>
          <template v-else>
            <blockquote>{{ reasons[reason] }}</blockquote>
            <p>{{ t('生产仍运行', 'Production is still on') }} {{ running }}{{ restore ? t('，故障尚未恢复。', '. The issue is unresolved.') : t('。申请人可以调整后重新提单。', '. The requester can revise and resubmit.') }}</p>
          </template>
          <details open>
            <summary>{{ t('演练记录', 'Demo history') }}</summary>
            <ol><li v-for="(event, i) in entries" :key="i">{{ event }}</li></ol>
          </details>
          <div class="buttons">
            <a v-if="!restore && info.checked" class="action" :href="href('experience#walkthrough')">{{ t('体验故障恢复', 'Try recovery') }} →</a>
            <a v-else class="action" :href="href(restore ? 'guide/production' : 'guide/releases')">{{ restore ? t('查看生产手册', 'Production guide') : t('查看发布流程', 'Release guide') }} →</a>
            <button type="button" class="secondary" @click="step('reset')">{{ t('重新体验', 'Start over') }}</button>
          </div>
        </template>
      </div>
      <footer>
        <span>{{ t('模拟数据 · 不连接集群', 'Simulated data · No cluster connection') }}</span>
        <button v-if="!info.done || panel < 2" type="button" @click="step('reset')">{{ t('重置演练', 'Reset') }} ↺</button>
      </footer>
    </article>
  </section>
</template>

<style scoped>
.order-tour {
  --edge: var(--kb-line);
  --space: var(--kb-wash);
  --accent: var(--vp-c-brand-1);
  display: grid;
  grid-template-columns: minmax(0, .84fr) minmax(0, 1.16fr);
  gap: clamp(36px, 6vw, 88px);
  align-items: center;
  color: var(--kb-ink);
  padding-block: clamp(45px, 5vw, 78px);
  line-height: 1.6;
  scroll-margin-top: 76px;
}
button { cursor: pointer; }
button:disabled { cursor: default; opacity: .57; }
.order-tour :is(a,button,input,summary):focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.narrative h2 { font-weight: 740; font-size: clamp(28px,2.5vw,36px); line-height: 1.32; letter-spacing: -.035em; text-wrap: balance; margin: 16px 0 12px; }
.tagline { color: var(--accent); font-size: 14px; font-weight: 650; display: flex; align-items: center; gap: 10px; }
.tagline i { width: 22px; height: 2px; background: currentColor; }
.narrative p, .sheet p { color: var(--kb-body); font-size: 16px; line-height: 1.8; text-wrap: pretty; }
.role-rail { display: grid; gap: 5px; margin-top: 23px; }
.role-rail button { border-radius: 12px; display: grid; align-items: center; grid-template-columns: 38px 1fr 25px; column-gap: 14px; text-align: start; padding: 10px 15px; border: 1px solid transparent; min-width: 0; line-height: 1.45; }
.role-rail small, .console small { font-size: 13px; color: var(--kb-body); font-weight: 520; display: block; }
.role-rail b { font-weight: 660; display: block; font-size: 16px; }
.role-rail .brief-step { display: none; }
.keep { display: inline-block; }
.request-hint { margin-bottom: 0; }
.request-hint a { display: inline-block; color: var(--accent); margin-top: 8px; }
.step-number { font: 580 14px/1 var(--vp-font-family-mono); color: var(--kb-body); display: grid; place-items: center; width: 35px; height: 35px; background: var(--space); border: 1px solid var(--edge); border-radius: 50%; }
.role-rail .arrow { color: var(--kb-body); opacity: .5; font-size: 20px; }
.role-rail button:enabled:hover { background: var(--space); }
.role-rail button[aria-pressed=true] { background: var(--vp-c-brand-soft); border-color: color-mix(in srgb, var(--accent) 24%, transparent); }
.role-rail button[aria-pressed=true] :is(b, .arrow) { color: var(--accent); opacity: 1; }
.role-rail button[aria-pressed=true] .step-number { border-color: transparent; color: white; background: var(--kb-action); }
.console {
  min-width: 0;
  background: var(--vp-c-bg);
  border-radius: 20px;
  border: 1px solid var(--edge);
  box-shadow: 0 18px 55px -28px #303e8261, 0 2px 5px #0d334706;
  overflow: hidden;
  scroll-margin-top: 88px;
  text-align: start;
  font-size: 15px;
}
.console header,.console footer { padding: 14px clamp(20px,2.2vw,30px); display:flex; align-items: center; flex-wrap: wrap; gap:8px 12px; }
.console header { background: var(--space); border-bottom: 1px solid var(--edge); }
.console header svg { color: var(--accent); }
.app { font: 600 16px/1.4 var(--vp-font-family-mono); }
.status { font-weight: 620; font-size: 13px; border-radius: 999px; padding: 3px 10px; margin-inline-start: auto; color: var(--kb-orange); background: color-mix(in srgb, var(--kb-orange) 10%, transparent); }
.status::before { content: ''; width: 6px; height: 6px; border-radius: 50%; display: inline-block; margin-right: 6px; vertical-align: 2px; background: currentColor; }
.status.ok { color: var(--kb-green); background: color-mix(in srgb, var(--kb-green) 10%, transparent); }
.status.warn { color: var(--kb-red); background: color-mix(in srgb, var(--kb-red) 10%, transparent); }
.sheet { min-height: 387px; padding: 22px clamp(20px,2.2vw,30px) 24px; }
.sheet h3 { font-size: clamp(20px,1.9vw,26px); line-height: 1.35; letter-spacing: -.02em; font-weight: 710; margin: 5px 0 16px; outline: none; }
.context { font-size: 13px; color: var(--kb-body); font-weight: 550; }
.context span { margin-inline: 6px; color: var(--accent); }
.versions,.signals { display:grid; grid-template-columns: 1fr auto 1fr; gap: 9px; padding: 13px 18px; border-radius: 12px; border: 1px solid var(--edge); background: var(--space); align-items: center; }
.versions div:last-child, .signals div:last-child { text-align: end; color: var(--accent); }
.signals { grid-template-columns:repeat(2,1fr); }
.versions strong, .signals strong, .receipt strong { display:block; font: 650 clamp(19px,1.65vw,24px)/1.43 var(--vp-font-family-mono); letter-spacing:-.035em; }
.signals strong { font-size: 30px; }
.version-arrow { color: var(--accent); font-size: 23px; }
.console dl { margin: 9px 0 0; }
.console dl > div { display:grid; grid-template-columns: minmax(96px,.46fr) minmax(0,1.54fr); gap: 5px; padding: 10px 0; align-items:baseline; }
.console dl > div + div { border-top: 1px solid var(--edge); }
.console dt { color: var(--kb-body); font-size: 14px; }
.console dd { font-weight: 540; overflow-wrap: anywhere; }
.inline-check, .console footer button { color: var(--accent); font-weight: 600; }
.inline-check:hover, .console footer button:hover { text-decoration: underline; text-underline-offset: 3px; }
.good { color: var(--kb-green); }
.bad { color: var(--kb-red); }
.buttons { display:flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.console .action, .console .secondary, .console .danger { display: inline-flex; align-items: center; justify-content: center; border: 1px solid transparent; border-radius: 9px; font-weight: 620; min-height: 43px; line-height: 1.46; padding: 9px 18px; font-size: 15px; text-decoration: none; }
.console .action { background: var(--kb-action); color: white; }
.console .action:hover { background: #4036bc; }
.console .secondary { border-color: var(--edge); color: var(--kb-body); }
.console .secondary:hover { border-color: var(--accent); color: var(--accent); }
.console .danger { color: white; background: #ad293e; }
.console .danger:hover { background: #8e1f30; }
.sheet > .action { margin-top: 20px; }
.sheet p { margin-top: 17px; font-size: 15px; }
.console footer { color: var(--kb-body); justify-content:space-between; font-size:13px; border-top: 1px solid var(--edge); }
.console footer button { min-height: 27px; }
blockquote,.receipt { padding: 15px 18px; border-radius: 4px 12px 12px 4px; background: var(--space); border-left: 3px solid var(--accent); margin: 16px 0; }
.receipt strong { margin: 4px 0; }
.receipt { border-color: var(--kb-green); }
fieldset { min-width: 0; border: 0; padding: 0; margin-top: 15px; }
legend { font-weight: 630; padding: 0; }
label { display:flex; gap: 10px; align-items: center; padding: 9px; margin: 8px 0; border: 1px solid var(--edge); border-radius: 9px; cursor:pointer; }
input { accent-color: var(--kb-action); }
summary { font-weight: 650; cursor: pointer; }
details { margin-block: 15px; }
ol { padding: 0 0 0 21px; list-style: decimal; color: var(--kb-body); font-size:14px; line-height: 1.5; }
li { margin-top: 6px; }
li::marker { color: var(--accent); }
@media(max-width:900px) {
  .order-tour { gap:25px; }
  .role-rail button { padding-inline: 10px; gap:9px; }
}
@media(max-width:780px) {
  .order-tour { display:block; padding-block: 30px 42px; }
  .role-rail { grid-template-columns: repeat(3, minmax(0,1fr)); margin: 18px 0 12px; gap: 5px; }
  .role-rail button { display: flex; flex-direction:column; justify-content: center; gap: 7px; padding: 9px 5px; text-align:center; border-color: var(--edge); }
  .role-rail small, .role-rail .full-step, .arrow { display:none; }
  .role-rail .brief-step { display:block; }
  .role-rail b { font-size: 14px; line-height: 1.35; text-wrap:balance; }
  .step-number { height: 23px; width: 23px; font-size: 11px; }
  .narrative h2 { margin-block: 10px; }
  .narrative p { font-size: 15px; }
  .sheet { min-height: 0; }
}
@media(max-width:480px) {
  .narrative h2 { font-size: 25px; }
  .role-rail b { font-size: 13px; }
  .role-rail { margin: 12px 0 10px; }
  .role-rail button { padding: 7px 4px; gap: 5px; }
  .narrative p { line-height: 1.65; }
  .sheet { padding:14px 16px 17px; }
  .sheet h3 { margin: 4px 0 12px; }
  .buttons { margin-top: 12px; }
  .console header,.console footer { padding: 10px 15px; }
  .console dl > div { grid-template-columns: minmax(67px,.65fr) minmax(0,1.35fr); font-size: 14px; }
  .app { font-size:14px; }
  .status { font-size:12px; }
  .versions,.signals { padding: 12px 11px; }
  .console small { font-size: 12px; }
  .receipt { padding-inline: 12px; }
  .receipt strong { font-size: 17px; }
  .console footer { font-size:12px; }
  .console .action,.console .secondary,.console .danger { padding-inline: 12px; font-size:14px; }
  .console footer span { flex: 1; }
}
</style>
