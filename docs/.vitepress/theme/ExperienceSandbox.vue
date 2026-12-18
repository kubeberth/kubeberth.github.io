<script setup lang="ts">
import { computed, ref } from 'vue'
const props = defineProps<{ locale: 'zh' | 'en' }>()
const en = computed(() => props.locale === 'en')
const t = (zh: string, english: string) => en.value ? english : zh
const page = (slug: string) => `${en.value ? '/en' : ''}/guide/${slug}`
const stage = ref(0)
const capacity = ref(20)
const request = ref<'none' | 'pending' | 'approved' | 'rejected'>('none')
const deployed = ref(false)
const inspected = ref(false)
const probe = ref(false)
const checked = ref(false)
const qa = ref(false)
const production = ref<'none' | 'pending' | 'approved' | 'rejected'>('none')
const verified = ref(false)
const events = ref<{ actor: string; zh: string; en: string }[]>([])
const tabs = computed(() => [t('空间与权限', 'Scope'), t('资源审批', 'Resources'), t('部署与检查', 'Deploy & inspect'), t('发布晋级', 'Promote'), t('审计记录', 'Audit')])
const status = (v: string) => ({ none: t('尚未提交', 'Not submitted'), pending: t('等待人工审批', 'Awaiting review'), approved: t('已批准', 'Approved'), rejected: t('已驳回', 'Rejected') }[v])
function log(actor: string, zh: string, english: string) { events.value.push({ actor, zh, en: english }) }
function reset() {
 stage.value = 0; capacity.value = 20; request.value = 'none'; deployed.value = false; inspected.value = false; probe.value = false; checked.value = false; qa.value = false; production.value = 'none'; verified.value = false; events.value = []
}
function attempt() { log('AI', '直接创建 PVC 被护栏拒绝；改用资源申请。', 'Direct PVC creation blocked by the guardrail; use a resource request.'); stage.value = 1 }
function submit() {
 request.value = capacity.value <= 10 ? 'approved' : 'pending'
 log('AI', `提交 pg-data ${capacity.value} GiB 申请。`, `Requested ${capacity.value} GiB for pg-data.`)
 log('Policy', request.value === 'approved' ? '开发空间小额存储自动批准（示例规则）。' : '超过示例自动批准阈值，等待人工审批。', request.value === 'approved' ? 'Small dev volume auto-approved (example policy).' : 'Exceeds the example auto-approval threshold; waiting for review.')
}
function decide(approve: boolean) { request.value = approve ? 'approved' : 'rejected'; log('Reviewer', approve ? '批准存储申请，AI 可继续部署。' : '驳回存储申请，未分配存储。', approve ? 'Storage request approved; the agent may continue.' : 'Storage request rejected; no storage allocated.') }
function deploy() { deployed.value = true; log('AI', '在 crm-dev 挂载获批 pg-data 并提交应用清单（模拟）。', 'Mounted approved pg-data and applied manifests in crm-dev (simulated).') }
function inspect() { inspected.value = true; log('AI', probe.value ? '开发空间检查通过（模拟）。' : '检查发现缺少 readinessProbe；暂停定版。', probe.value ? 'Dev checks passed (simulated).' : 'Missing readinessProbe found; release cut paused.') }
function fix() { probe.value = true; inspected.value = false; log('AI', '补充 readinessProbe，等待重新检查。', 'Added readinessProbe; recheck required.') }
function freeze() { checked.value = true; stage.value = 3; log('Developer', '定版 crm v1.0.0 并推送到 Test（模拟）；尚未上线。', 'Cut crm v1.0.0 and promoted to Test (simulated); not in production.') }
function verifyQA() { qa.value = true; log('QA', '完成测试验收（模拟）；允许申请生产发布。', 'Test acceptance recorded (simulated); production request enabled.') }
function askProd() { production.value = 'pending'; log('Developer', '核对生产 Diff 后申请发布，等待人工审批。', 'Requested production after reviewing the diff; awaiting manual approval.') }
function decideProd(approve: boolean) { production.value = approve ? 'approved' : 'rejected'; log('Reviewer', approve ? '批准生产发布，清单已下发（模拟）；仍需检查应用。' : '驳回生产申请；生产保持原状态。', approve ? 'Production approved; manifests applied (simulated). Application checks still required.' : 'Production request rejected; production state unchanged.') }
function verifyProd() { verified.value = true; log('Operator', '检查 rollout 与业务入口通过（模拟）；不代表真实可用性。', 'Rollout and business endpoint checks passed (simulated); no real availability claim.') }
</script>

<template>
  <div class="kb-sandbox">
    <div class="sx-bar"><span class="sx-badge">{{ t('示例数据 · 仅在本页模拟，重置或刷新后清空', 'Example data · Page-only simulation; reset or refresh to clear') }}</span><button @click="reset">{{ t('重置体验', 'Reset walkthrough') }}</button></div>
    <div class="sx-mobile-step"><label for="sx-step">{{ t('体验步骤', 'Step') }}</label><select id="sx-step" v-model.number="stage"><option v-for="(tab, i) in tabs" :key="i" :value="i">{{ i + 1 }} / 5 · {{ tab }}</option></select></div>
    <nav class="sx-tabs" :aria-label="t('体验步骤，可随时切换', 'Walkthrough steps; switch at any time')"><button v-for="(tab, i) in tabs" :key="i" :aria-current="stage === i ? 'step' : undefined" @click="stage = i"><span>{{ i + 1 }}</span>{{ tab }}</button></nav>
    <section class="sx-panel" :aria-label="tabs[stage]">
      <template v-if="stage === 0">
        <p class="sx-eyebrow">{{ t('开发者视角', 'Developer view') }}</p><h2>{{ t('给 AI 一个明确的工作范围', 'Give the agent a clear scope') }}</h2>
        <p>{{ t('AI 已获授权管理 crm-dev 的应用。先试着申请一块数据盘。无需安装或账号。', 'The agent can manage apps in crm-dev. Start by requesting storage. No installation or account needed.') }}</p>
        <button class="sx-primary" @click="attempt">{{ t('尝试让 AI 创建数据卷', 'Try creating storage as the agent') }} →</button>
        <div class="sx-split"><div class="sx-card"><h3>{{ t('允许', 'Allowed') }}</h3><p>crm-dev · Deployment / Service</p><p>{{ t('按名称引用密钥；查看空间内状态', 'Reference secrets by name; inspect space status') }}</p></div><div class="sx-card"><h3>{{ t('需要申请', 'Request approval') }}</h3><p>PVC · Gateway route · Prod</p><p>{{ t('申请资源；检查配额后自动批准或交由负责人确认', 'Request resources; check quota, then approve automatically or ask a reviewer') }}</p></div></div>


      </template>
      <template v-if="stage === 1">
        <p class="sx-eyebrow">{{ t('AI 申请 → 规则判断 → 管理员审批', 'Agent request → Policy → Reviewer') }}</p><h2>{{ t('让资源分配经过规则', 'Allocate resources through policy') }}</h2>
        <p>{{ t('假设空间总配额充足：5 GiB 自动批准，20 GiB 需要人工审批。这是本场景的示例规则，不是所有安装的默认设置。', 'Assume sufficient space quota: 5 GiB is automatic, 20 GiB requires review. This is an example policy for this scenario, not a universal installation default.') }}</p>
        <p v-if="events.some(e => e.actor === 'AI' && e.en.startsWith('Direct PVC'))" class="sx-result" role="status"><strong>403 · {{ t('护栏已拦截直接创建 PVC', 'Direct PVC creation blocked') }}</strong><br>{{ t('改走下方资源申请，批准后才能部署。', 'Use the resource request below; approval is required to deploy.') }}</p>
        <label for="sx-capacity">{{ t('pg-data 容量', 'pg-data capacity') }}</label>
        <select id="sx-capacity" v-model.number="capacity" :disabled="request !== 'none'"><option :value="5">5 GiB</option><option :value="20">20 GiB</option></select>
        <button :disabled="request !== 'none'" class="sx-primary" @click="submit">{{ t('提交资源申请', 'Submit storage request') }}</button>
        <p><code>POST /openapi/v1/requests</code> · {{ t('仅示意真实接口路径，不发送请求', 'Real interface path for reference; no request sent') }}</p>
        <div class="sx-result" role="status"><strong>{{ status(request) }}</strong><p v-if="request === 'pending'">{{ t('切换为模拟审批人：核对 20 GiB 用途和配额后作出决定。AI 等待结果，不能跳过。', 'Act as the example reviewer: check the 20 GiB request and quota. The agent must wait for the decision.') }}</p><p v-if="request === 'rejected'">{{ t('未创建 PVC。可调整申请再提交。', 'No PVC created. Revise and resubmit the request.') }}</p></div>
        <div class="sx-actions" v-if="request === 'pending'"><button class="sx-primary" @click="decide(true)">{{ t('模拟管理员：批准', 'Reviewer: approve') }}</button><button @click="decide(false)">{{ t('模拟管理员：驳回', 'Reviewer: reject') }}</button></div>
        <button v-if="request === 'rejected'" @click="request = 'none'">{{ t('修改申请', 'Revise request') }}</button>
        <button v-if="request === 'approved'" class="sx-primary" @click="stage = 2">{{ t('AI 查询获批结果，继续部署', 'Agent reads approval and continues') }} →</button>
      </template>
      <template v-if="stage === 2">
        <p class="sx-eyebrow">{{ t('开发空间 · 模拟检查', 'Dev space · Simulated checks') }}</p><h2>{{ t('下发清单后还要检查', 'Check after applying manifests') }}</h2>
        <p v-if="request !== 'approved'">{{ t('先在资源审批步骤获得 pg-data，再部署应用。', 'Obtain pg-data approval in Resources before deployment.') }}</p>
        <div class="sx-actions"><button :disabled="request !== 'approved' || deployed" class="sx-primary" @click="deploy">{{ t('模拟部署 CRM', 'Simulate CRM deployment') }}</button><button :disabled="!deployed || inspected" @click="inspect">{{ t('检查交付就绪', 'Check delivery readiness') }}</button></div>
        <p><code>GET /openapi/v1/readiness</code> · {{ t('示意真实检查入口，结果由本页场景生成', 'Real check entry point; results generated by this scenario') }}</p>
        <div class="sx-result" role="status"><p>{{ t('应用清单', 'Manifests') }}: {{ deployed ? t('已提交（模拟）', 'Applied (simulated)') : t('未提交', 'Not applied') }}</p><p>{{ t('健康探针', 'Readiness probe') }}: {{ probe ? t('已配置', 'Configured') : t('尚未检查 / 缺少配置', 'Unchecked / missing') }}</p><p v-if="inspected">{{ probe ? t('检查通过，可定版。', 'Checks passed; ready to cut a release.') : t('发现风险：缺少 readinessProbe。先修复再重新检查。', 'Hazard: readinessProbe missing. Fix and check again.') }}</p></div>
        <button v-if="inspected && !probe" @click="fix">{{ t('模拟 AI 补充健康探针', 'Simulate adding a readiness probe') }}</button>
        <button :disabled="!inspected || !probe || checked" class="sx-primary" @click="freeze">{{ t('定版 v1.0.0 并推送到 Test', 'Cut v1.0.0 and promote to Test') }} →</button>
      </template>
      <template v-if="stage === 3">
        <p class="sx-eyebrow">Dev → Test → Prod</p><h2>{{ t('测试验收与生产审批各有一步', 'Verify in Test, approve in Prod') }}</h2>
        <p v-if="!checked">{{ t('先在部署步骤完成检查和定版。', 'Complete checks and cut a release in Deploy & inspect first.') }}</p>
        <div class="sx-split"><div class="sx-card"><h3>{{ t('生产 Diff · 示例', 'Production diff · Example') }}</h3><pre><code>crm v1.0.0
replicas: 1 → 3
namespace: crm-test → crm-prod
PVC: pg-data → pg-data</code></pre><p>{{ t('目标空间已有数据卷。不会复制开发卷数据。镜像摘要在真实发布中需逐个核对。', 'An existing target PVC is assumed. Dev volume data is not copied. Verify every image digest in a real release.') }}</p></div><div class="sx-card"><h3>{{ t('发布边界', 'Release boundaries') }}</h3><p>{{ t('示例已假设备份和数据初始化就绪。真实发布前需单独验证数据库迁移、Secret、路由和 PVC。', 'The example assumes backups and data initialization are ready. Verify migrations, Secrets, routes and PVCs separately before a real release.') }}</p><a :href="page('releases')">{{ t('查看回滚能恢复什么', 'Read rollback limitations') }} →</a></div></div>
        <div class="sx-actions"><button :disabled="!checked || qa" @click="verifyQA">{{ t('模拟 QA：验收通过', 'QA: accept in Test') }}</button><button :disabled="!qa || production !== 'none'" class="sx-primary" @click="askProd">{{ t('核对 Diff，申请上生产', 'Review diff and request production') }}</button></div>
        <div class="sx-result" role="status">{{ t('测试验收', 'Test acceptance') }}: {{ qa ? t('已完成', 'Complete') : t('未完成', 'Incomplete') }} · {{ t('生产申请', 'Production request') }}: {{ status(production) }}<p v-if="production === 'approved'">{{ verified ? t('业务检查通过（模拟）。', 'Business checks passed (simulated).') : t('清单已下发（模拟），尚未确认业务可用。', 'Manifests applied (simulated); business availability still unchecked.') }}</p></div>
        <div class="sx-actions" v-if="production === 'pending'"><button class="sx-primary" @click="decideProd(true)">{{ t('模拟管理员：批准生产发布', 'Reviewer: approve production') }}</button><button @click="decideProd(false)">{{ t('驳回发布', 'Reject production') }}</button></div>
        <button v-if="production === 'rejected'" @click="production = 'none'">{{ t('重新申请生产发布', 'Request production again') }}</button>
        <button v-if="production === 'approved' && !verified" class="sx-primary" @click="verifyProd">{{ t('模拟检查 rollout 与业务入口', 'Simulate rollout and business checks') }}</button>
        <button v-if="verified" class="sx-primary" @click="stage = 4">{{ t('查看本次审计记录', 'Review this session audit') }} →</button>
      </template>
      <template v-if="stage === 4">
        <p class="sx-eyebrow">{{ t('仅当前体验会话', 'This walkthrough session only') }}</p><h2>{{ t('把动作与决定放在一起看', 'Review actions and decisions together') }}</h2>
        <p>{{ t('下列记录由你在本页的点击生成，不是生产审计日志。序号表示本地操作顺序，不代表真实耗时。', 'These entries come from clicks on this page, not production audit logs. Numbers show local action order, not measured duration.') }}</p>
        <p v-if="events.length === 0">{{ t('暂无记录。返回第一步开始体验。', 'No events yet. Start from Scope.') }}</p>
        <ol class="sx-audit"><li v-for="(event, i) in events" :key="i"><span class="sx-seq">{{ String(i + 1).padStart(2, '0') }}</span><div><strong>{{ event.actor }}</strong><p>{{ en ? event.en : event.zh }}</p></div></li></ol>
        <p>{{ t('接下来可以部署到自己的开发环境，或等待后续有证据的真实案例。此处不展示实测吞吐量、成功率或恢复耗时。', 'Next, try your own development environment or return for future evidence-backed cases. No measured throughput, success rate or recovery duration is presented here.') }}</p>
        <div class="sx-actions"><a :href="page('quickstart')">{{ t('在自己的环境开始', 'Start in your environment') }} →</a><a :href="page('compatibility')">{{ t('查看兼容性与待验证项', 'Compatibility and pending tests') }} →</a></div>
      </template>
    </section>
    <div class="sx-footer"><span>{{ t('本次操作', 'Session events') }}: {{ events.length }}</span><button v-if="stage !== 4" @click="stage = 4">{{ t('查看审计记录', 'View audit') }} →</button><a :href="page('field-test')">{{ t('阅读实测教程', 'Read the field tutorial') }} →</a><a :href="page(stage === 1 ? 'tri-color-approvals' : 'ai-workflow')">{{ t('对应产品文档', 'Related product guide') }} →</a></div>
  </div>
</template>

<style scoped>
.kb-sandbox { color: var(--kb-ink); margin-top: 24px; border: 1px solid var(--kb-line); border-radius: 16px; background: var(--vp-c-bg); overflow: hidden; font-size: 15px; }
.kb-sandbox p { color: var(--kb-body); line-height: 1.75; }
.kb-sandbox :is(button,select,a) { transition: background-color .18s, border-color .18s; }
.kb-sandbox :is(button,select,a):focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 3px; }
.kb-sandbox button { cursor: pointer; padding: 9px 14px; min-height: 44px; border: 1px solid var(--kb-line); border-radius: 8px; font-weight: 600; background: var(--vp-c-bg); color: var(--kb-ink); line-height: 1.5; }
.kb-sandbox button:hover:not(:disabled) { background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); }
.kb-sandbox button:disabled { cursor: not-allowed; opacity: .5; }
.kb-sandbox .sx-primary { background: var(--vp-c-brand-3); color: #fff; border-color: var(--vp-c-brand-3); }
.kb-sandbox .sx-primary:hover:not(:disabled) { background: #4138bc; color: #fff; }
.sx-bar,.sx-footer { padding: 16px 24px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; background: var(--kb-wash); }
.sx-badge { font-size: 13px; font-weight: 650; color: var(--vp-c-brand-1); }
.kb-sandbox .sx-boundary { padding: 0 24px; font-size: 14px; }
.sx-context { display: flex; flex-wrap: wrap; gap: 10px 24px; padding: 12px 24px 20px; color: var(--kb-body); font-size: 13px; }
.sx-context b { margin-left: 6px; color: var(--kb-ink); }
.sx-tabs { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); padding: 12px; gap: 6px; border-block: 1px solid var(--kb-line); }
.sx-tabs button { display: flex; flex-direction: row; justify-content: center; align-items: center; gap: 4px; border-color: transparent; font-size: 13px; }
.sx-tabs button span { font-size: 12px; }
.sx-tabs [aria-current] { background: var(--vp-c-brand-soft); border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.sx-panel { padding: 24px; min-height: 340px; }
.kb-sandbox h2 { margin: 0 0 16px; padding: 0; border: 0; font-size: clamp(22px,3vw,28px); line-height: 1.4; }
.kb-sandbox h3 { margin: 0 0 12px; font-size: 16px; }
.kb-sandbox .sx-eyebrow { margin-top: 0; color: var(--vp-c-brand-1); font-size: 13px; font-weight: 650; }
.sx-mobile-step { display: none; }
.sx-split { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0; }
.sx-card,.sx-result { padding: 18px; border: 1px solid var(--kb-line); border-radius: 10px; background: var(--kb-wash); }
.sx-card p { font-size: 14px; }
.sx-result { margin: 20px 0; border-left: 3px solid var(--vp-c-brand-1); }
.sx-result p:first-child { margin-top: 0; }
.sx-result p:last-child,.sx-card p:last-child { margin-bottom: 0; }
.kb-sandbox pre { white-space: pre-wrap; overflow-wrap: anywhere; padding: 16px; background: var(--kb-wash); border-radius: 8px; font-size: 13px; line-height: 1.8; }
.kb-sandbox code { background: transparent; color: var(--vp-c-brand-1); font-size: 13px; overflow-wrap: anywhere; }
.kb-sandbox label { display: block; font-weight: 600; margin: 20px 0 8px; }
.kb-sandbox select { padding: 10px 36px 10px 12px; border: 1px solid var(--kb-line); border-radius: 8px; margin-right: 12px; min-height: 44px; color: var(--kb-ink); background: var(--kb-wash); }
.sx-actions { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin: 20px 0; }
.sx-footer { font-size: 13px; border-top: 1px solid var(--kb-line); }
.kb-sandbox .sx-audit { list-style: none; padding: 0; margin: 24px 0; }
.sx-audit li { display: flex; gap: 16px; padding: 16px 0; border-top: 1px solid var(--kb-line); }
.sx-audit p { margin: 4px 0 0; }
.sx-seq { color: var(--vp-c-brand-1); font-family: monospace; }
@media(max-width:640px) { .sx-mobile-step { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--kb-line); } .kb-sandbox .sx-mobile-step label { margin: 0; white-space: nowrap; font-size: 13px; } .kb-sandbox .sx-mobile-step select { width: 100%; margin: 0; min-width: 0; } .sx-tabs { display: none !important; } .sx-bar { align-items: flex-start; } .sx-badge { max-width: 68%; } .sx-bar button { font-size: 13px; padding-inline: 9px; } .sx-panel { padding: 20px 16px; } .sx-split { grid-template-columns: 1fr; } .sx-bar,.sx-footer { padding: 14px 16px; } .kb-sandbox .sx-boundary { padding: 0 16px; } .sx-context { padding-inline: 16px; } .sx-tabs { grid-template-columns: repeat(2,minmax(0,1fr)); } .sx-tabs button { flex-direction: row; gap: 8px; justify-content: flex-start; } .sx-tabs button:last-child { grid-column: 1 / -1; } }
@media(prefers-reduced-motion:reduce) { .kb-sandbox :is(button,select,a) { transition: none; } }
</style>
