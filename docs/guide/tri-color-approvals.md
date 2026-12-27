# 三色审批与 Gateway API

同一个开发空间里，申请 5Gi 存储和申请 20Gi 存储，结果可能不同。假设集群自动审批上限是 10Gi，空间剩余容量充足，前者可以自动创建 PVC，后者需要审批人确认。

**提交申请 → 匹配集群策略 → 自动创建或等待审批 → 验证资源**

## 哪些申请需要人工审批

通过 `POST /openapi/v1/requests` 申请资源时，请使用具有写权限的接入包，并确认空间未冻结。默认策略要求非 Dev **集群**的资源申请走人工审批，管理员可调整这项策略。下表以 Dev 集群为例。

| 风险等级 | 典型申请 | 处理方式 |
|---|---|---|
| 自动审批（绿灯 `green`） | 存储不超过单次自动审批上限且空间配额充足，或开启 HTTP 自动审批后，服务健康且使用普通子域名 | 尝试直接创建资源 |
| 临时开放（黄灯 `yellow`） | 普通子域名的 HTTP 预览申请指定了正数 `leaseHours`，或开启 HTTP 自动审批后服务未就绪且配置了默认租期 | 尝试创建临时路由，到期后后台定期清理 |
| 需人工审批（红灯 `red`） | 大额存储、配额调整、TCP 路由、带点的自定义域名、允许申请的应急 NodePort | 进入审批中心，等待人工决定 |

自动创建失败时，申请会转为人工审批。即使审批人同意，集群仍需具备足够配额、可用存储或网关资源。团队负责人可在本团队审批非生产空间的资源申请。生产空间的资源申请、[生产发布](./releases.md)和[生产变更](./production.md)申请由管理员或运维审批。

## 示例一 · 跟踪一笔存储申请 {#storage-example}

假设上限为 10Gi，AI 通过 MCP 工具 `request_storage` 申请 20Gi。对应的 OpenAPI 请求体如下。

```json
{
  "type": "storage",
  "volumeName": "pg-data",
  "size": "20Gi",
  "reason": "PostgreSQL development database"
}
```

首次提交成功后，响应中会包含以下字段。`riskTier` 说明审批方式，`status` 才表示当前结果。

```json
{
  "riskTier": "red",
  "status": "pending",
  "nextAction": "wait_for_approval",
  "request": { "id": "req-0123456789" }
}
```

下图是控制台 **审批中心 → 待审批** 中的待审队列视图。审批前请核对申请人、目标空间、版本或资源规格及预检提示。

![审批中心待审批队列视图（beta.6 示例数据）](/media/console/approvals.webp)

*beta.6 示例数据：生产发布申请执行时，审批单会先进入 `executing` 状态等待副本就绪，全部就绪后转为 `approved`，失败或超时转为 `failed`；若因目标空间配额不足触发拦截，可取消或驳回，待扩容后重新批准。*

1. 申请人记下 `request.id`，按 `approver` 中的联系方式把申请编号、目标空间和用途交给审批人。审批人在 **审批中心 → 待审批** 按编号查找，核对申请人、空间、卷名和容量。
2. 同意时点 **批准并下发**，核对存储类型和分配方式，点 **确认批准并下发**。需要退回时点 **驳回**，填写原因后点 **确认驳回**。
3. 申请人将实际的 `request.id` 传给 `get_request_status`，或查询 `GET /openapi/v1/requests/{id}`。等待期间无需重复提交。状态变为 `approved` 后，在工作负载中引用 `request.claimName`，再检查 PVC 绑定和 Pod 就绪情况。若为 `rejected`，查看 `request.rejectReason`。
4. 在 **审批中心 → 申请记录** 展开 **查看处理过程**，核对审批和执行结果。管理员或运维可在已批准的存储申请上点 **核对资源状态**，检查对应存储卷声明是否已绑定。

绿灯申请的完整命令和挂载步骤见[护栏代理示例](./guardrail-proxy.md)。

## 示例二 · 开放两小时的 HTTP 预览

先在 **集群管理 → 集群组件** 启用网关并初始化默认网关，确保 `crm` Service 在端口 `80` 提供可公开预览的内容，并将测试域名指向网关。在本地设置 `KB_API`（平台地址加 `/openapi/v1`）和 `KB_TOKEN`（接入包授权）。

**运行以下命令会提交外部访问申请，获批后服务可能从公网访问。**

```bash
curl -sS "$KB_API/requests" \
  -H "Authorization: Bearer $KB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"route","protocol":"http","serviceName":"crm","servicePort":80,"subdomain":"crm-preview","leaseHours":2,"reason":"QA preview"}'
```

命中黄灯并创建成功后，检查 `request.accessUrl` 与 `request.expiresAt`。默认租期为 24 小时，显式申请的时长可能受策略限制。平台每 5 分钟扫描一次过期租约，请在到期后确认外部入口已关闭。

## 检查网关与通知

- **HTTP** 使用 `HTTPRoute`（`v1`）按域名转发。检查 DNS、网关端口和路由的 `Accepted`、`ResolvedRefs` 状态，再实际访问返回的地址。创建路由成功时，后端服务仍可能尚未就绪。
- **TCP** 使用 `TCPRoute`（`v1alpha2`）。审批通过时，平台默认从端口池分配端口并同步网关监听配置。上面的 HTTP 预览租期规则只适用于 HTTP。
- **通知** 可在 **审批中心 → 审批通知渠道 → 添加群机器人通知** 配置飞书、钉钉或企业微信群机器人。点 **发送测试消息** 并确认群内收到消息。申请结果以 **申请记录** 为准。

继续阅读 [Cursor、Claude Code 与 MCP 实战](./ai-workflow.md)。
