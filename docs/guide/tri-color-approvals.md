# 三色分级审批与原生 Gateway API

在多团队共享集群中，审批流最怕陷入两个极端：要么“全人工审批”拖垮研发迭代效率，要么“全自动放行”导致公网入口与生产环境失控。

KubeBerth 内置**三色分级审批引擎（Tri-Color Approvals）**，并严格基于 **Kubernetes 原生 Gateway API** 落地所有 HTTP 与 TCP 外部流量治理。

---

## 1. 三色分级审批决策矩阵

每当 AI 通过 `POST /openapi/v1/requests` 提交存储（`storage`）、路由（`route`）或配额（`quota`）申请时，审批引擎按以下规则实时判定风险等级：

| 风险等级 | 典型触发条件 | 执行动作 | 响应延迟 |
|---|---|---|---|
| 🟢 **绿灯（自动放行）** | `Dev` 开发空间内，存储容量 ≤ 管理员设定的自动审批上限（如 `10Gi`）且未超出空间总配额；或 `Dev` 空间内健康 Service 的标准 HTTP 路由申请。 | 引擎即时批准并自动在集群创建 `PVC` 或 `HTTPRoute`，直接返回 `claimName` / `accessUrl`。 | **< 100ms（0 人工等待）** |
| 🟡 **黄灯（限时租约）** | 开发与演示阶段的临时外部访问路由（HTTP 预览或限时暴露）。 | 自动放行并签发带 TTL 租约（默认 24 小时）的资源；到期后由后台 `LeaseSweeper` 自动回收路由与端口，防止公网入口永久残留。 | **自动放行 + 到期自回收** |
| 🔴 **红灯（人工审批）** | 1. 任何非 `Dev` 环境（`Test` / `Staging` / `Prod`）的变更；<br>2. TCP 端口暴露（`TCPRoute`）；<br>3. 超出绿灯上限的大容量存储或空间扩容（`quota`）申请。 | 申请单进入待审批队列，并即时向飞书、钉钉或企业微信发送带 HMAC 加签的审批通知卡片；同时向 AI 返回申请单号与团队审批人联系方式。 | **人工确认后自动下发** |

::: tip 空间配额与健康前置检查
即使命中绿灯规则，路由自动放行仍会实时校验目标 `Service` 是否已有就绪的 `Endpoints`（防止对空服务或崩溃服务盲目暴露路由）；存储申请会实时校验空间剩余容量配额。
:::

---

## 2. 100% 原生 Kubernetes Gateway API

Kubernetes 社区已明确将传统 `Ingress` 冻结并演进至 **Gateway API**。KubeBerth 从底层架构上完全拥抱原生 Gateway API 标准，不回退至历史 Ingress 兼容层：

```text
GatewayClass (例如 eg / Envoy Gateway)
   └── Gateway (由集群管理员统一托管，挂载 80/443 与受控 TCP 端口池)
         ├── HTTPRoute (gateway.networking.k8s.io/v1)        → 域名级 HTTP/HTTPS 流量分发
         └── TCPRoute  (gateway.networking.k8s.io/v1alpha2)  → 受控端口段 TCP 流量转发
```

### 核心自动化能力

1. **自动维护 TCP Listener**：管理员审批通过一条 `TCPRoute` 请求后，KubeBerth 自动从受控端口池分配端口、同步更新 `Gateway` 的 `listeners` 声明并创建对应 `TCPRoute` 资源；租约到期或路由回收时同步清理监听端口。
2. **零 DNS 测试域名支持**：测试集群若暂未配置企业泛域名，可在集群策略将基础域名（`Base Domain`）设为 `<服务器公网IP>.nip.io`，批准后的 HTTP 路由将自动生成可立即访问的二级域名（如 `crm-dev.<公网IP>.nip.io`）。
3. **实时路由状态回显**：工作台四层拓扑直接解析底层 `HTTPRoute` / `TCPRoute` 的 `status.parents[].conditions`，直观反馈路由是否已被 Envoy Gateway 真实 `Accepted` 与 `ResolvedRefs`。

---

## 3. 企业 IM 审批通知集成

在控制台 **审批中心 → 通知渠道**（或安装 `im-notifier` 插件）配置群机器人 Webhook 后，以下事件将实时推送结构化卡片：

- 🔴 红灯资源申请待审批（附申请人、空间、申请理由、目标服务状态与审批直链）；
- 🚀 `Test → Prod` 生产发布审批请求；
- ⚠️ 审批通过 / 驳回结果回执。

支持 **飞书（Feishu/Lark）**、**钉钉（DingTalk）** 与 **企业微信（WeCom）**，内置 HMAC-SHA256 加签校验与一键测试发送。

下一步：[接入 Cursor / Claude Code / MCP 实战](./ai-workflow.md)
