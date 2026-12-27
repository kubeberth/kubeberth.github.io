# OpenAPI v1 与 MCP 参考

本文介绍 KubeBerth **v0.1.0-beta.6** 的 OpenAPI / MCP。可用 `kubeberth version` 核对本地程序版本。

**选入口**。脚本用 OpenAPI，AI 客户端通过 MCP 发现和调用工具，Kubernetes 原生资源清单通过接入包的 `kubeconfig.yaml` 提交给[护栏代理](../guide/guardrail-proxy.md)。

**一次典型交付**

确认空间和权限 → 查询可用资源 → 提交申请 → 查询结果 → 使用获批资源

## 验证接入

在本地设置 `KB_API`（平台地址加 `/openapi/v1`）和 `KB_TOKEN`（接入包授权）。用下面的只读请求验证配置。请勿将接入包、实际凭据或包含它们的配置文件提交到仓库。

```bash
curl -sS "$KB_API/space" -H "Authorization: Bearer $KB_TOKEN"
```

成功时返回 HTTP 200。先检查 `space.namespace`、`permissions.allowWrite` 和 `space.directWritesRestricted`。若空间限制直接写入，请核对 `space.frozen` 与 `space.productionReasons`。资源申请还需遵守 `cluster.approvalPolicy` 和生产空间的审批要求。

## OpenAPI v1 接口

下表路径均相对于 `/openapi/v1`。POST 使用 `Content-Type: application/json`。提交申请和启动构建使用写权限，空间冻结期间暂停这两类操作。

| 方法与路径 | 用途和返回字段 |
| --- | --- |
| `GET /space` | 查看空间、集群、团队、配额、护栏、审批联系人、`aiKit` 能力包摘要（beta.6 新增）及已分配的 `allocated.volumes`、`allocated.routes` |
| `GET /ai-kit` | **（beta.6 新增）** 拉取当前空间所属团队的 Skill 列表、外部 MCP 零明文模板（`mcpTemplateJson`）、`kitHash` 与纯规则同步归档（`syncPackB64`），不含任何私密凭据 |
| `GET /space/diagnose` | 汇总异常 Pod、近期日志、Warning 事件和服务端点健康度，详见[脱敏范围](../guide/secret-vault.md) |
| `GET /secrets` | 在 `items` 中返回 Secret 元数据，省略字段值 |
| `POST /requests` | 提交存储、路由、配额或应急 NodePort 申请 |
| `GET /requests` | 在 `items` 中返回空间申请单，支持 `?status=pending` |
| `GET /requests/{id}` | 获取 `status`、`riskTier`、`nextAction` 和 `request` 详情 |
| `POST /builds` | 启动集群内 Kaniko 源码构建，返回 `build` |
| `GET /builds` | 在 `items` 中返回空间构建任务 |
| `GET /builds/{id}` | 获取 `build` 和 `logs` |
| `GET /readiness` | 交付前检查。`ready` 表示没有错误，仍需查看 `warningCount` 和 `hazards` |

### 提交和跟踪资源申请

以下是 `POST /requests` 的 HTTP 路由申请示例。集群须启用网关，`servicePort` 填写 Service 的端口。需要临时预览时可增加 `leaseHours`。

```json
{
  "type": "route",
  "protocol": "http",
  "serviceName": "crm-api",
  "servicePort": 8080,
  "subdomain": "crm-dev",
  "reason": "Preview the CRM API"
}
```

- `route` 需要服务名、端口和用途。HTTP 还需要 `subdomain`，TCP 需指定 `protocol: "tcp"` 并走人工审批。
- `storage` 使用 `volumeName` 和 `size`。参见[存储申请和响应示例](../guide/guardrail-proxy.md)。
- `quota` 在 `targetQuota` 中至少指定 `cpuLimit`、`memoryLimit`、`storageLimit` 或 `maxPods` 之一。
- `nodeport` 仅在启用应急端口时可用，需要 `serviceName`、`servicePort` 和 `reason`。

新申请返回 HTTP 201，重复的待审批申请可能返回 HTTP 200 和已有申请单。根据 `status` 决定下一步。

| 状态 | 处理方式 |
| --- | --- |
| `pending` | 保存 `request.id`，通过 `GET /requests/{id}` 或 `get_request_status` 查询进度 |
| `approved` | 申请已批准并下发执行：使用 `request.claimName` 或 `request.accessUrl`，并在项目空间确认工作负载或路由就绪；临时租约查看 `request.expiresAt` |
| `rejected` | 查看 `request.rejectReason` |
| `expired` | 临时租约已到期，需要继续使用时重新申请 |

### 启动源码构建

先在控制台 **平台设置 → 镜像仓库** 维护仓库并为空间绑定镜像仓库。将示例仓库替换为集群可访问的 Git 地址，以此为请求体调用 `POST /builds`。也可以将这些字段传给 `start_source_build`。示例中的 `imageTag` 指应用镜像的标签。

```json
{
  "appName": "crm-api",
  "gitUrl": "https://git.example.com/team/crm-api.git",
  "gitRef": "main",
  "dockerfilePath": "Dockerfile",
  "imageTag": "demo-20261219"
}
```

使用 `build.id` 查询 `GET /builds/{id}`，确认构建状态及目标镜像。提交成功只表示任务已经启动。

## MCP 工具

按[客户端接入指南](../guide/ai-workflow.md)配置可信客户端，通过 Streamable HTTP 向 `/mcp` 发送 JSON-RPC 2.0 请求。远程访问使用 HTTPS。MCP 客户端需单独信任平台证书。

1. 用接入包对应的空间授权发起 `initialize`。服务端支持 `2024-11-05`、`2025-03-26`、`2025-06-18` 和 `2025-11-25`，按客户端请求协商协议版本。若后续发送 `MCP-Protocol-Version` 请求头，请使用协商结果。服务端拒绝不支持的请求头版本，返回 HTTP 400。
2. 用 `tools/list` 核对当前授权可发现的工具。先调用 `get_space_context`，确认 `member`、`space`、`namespace`、`permissions` 和 `directWritesRestricted`。成员身份来自空间授权。授权失效、撤销、过期或成员被停用时，服务端返回 JSON-RPC 错误 `-32001`。
3. 调用 `tools/call` 后检查 `result.isError` 和返回内容。若写操作结果不明，先查原申请或构建记录再决定是否重试。

客户端若发送 `Origin`，请确保它与平台配置的公开地址一致，包括协议、主机和端口。来源不匹配会返回 HTTP 403。

### 基础只读工具（8 个）

以下工具对所有有效空间授权（含 `readonly`）开放（注：在旧版 `v0.1.0-beta.3` 中，`list_space_builds` 与 `check_delivery_readiness` 仅在开启 `AllowWrite` 时列出； beta.6 已将其调整为只读基础工具）：

| 工具 | 作用 |
| --- | --- |
| `get_space_context` | 查看命名空间、集群架构、配额、护栏、审批策略、镜像仓和网关配置 |
| `inspect_space_resources` | 查看工作负载、Pod、Service、路由、PVC 和就绪状态 |
| `diagnose_space` | 查看异常、日志、事件和服务端点 |
| `list_vault_secrets` | 在 `secrets` 中返回 Secret 元数据（不含明文值） |
| `list_resource_requests` | 在 `requests` 中返回空间申请单 |
| `list_space_builds` | 查看空间中的集群内源码构建任务 |
| `check_delivery_readiness` | 查看交付风险（`hazards`）和交付体检提示 |
| `get_request_status` | 传入 `requestId`，查询单个申请的状态和结果 |

### 开启 AllowWrite 后额外列出（3 个）

| 工具 | 作用 |
| --- | --- |
| `request_storage` | 传入 `volumeName` 和 `size` 申请受管存储卷 |
| `request_route` | 按上述路由参数申请 HTTP 或 TCP 访问，省略 `type` |
| `start_source_build` | 根据 Git 源码启动集群内 Kaniko 镜像构建 |

::: info 路由申请
提交路由申请时需说明用途。申请 HTTP 路由还需提供子域名。
:::

继续阅读 [CLI 命令行参考](./cli.md)。

<span id="显式任务审计-v1-1-0-正式版"></span>

## 显式任务审计 {#task-audit}

任务标识是用户主动提供的非敏感短标签：`[A-Za-z0-9][A-Za-z0-9._-]{0,63}`。不要填写提示词、凭据、个人信息或业务正文；平台不会从内容或时间推测任务，也不会据此将操作者标为 AI。历史无标识记录保留。

- OpenAPI 的 `POST /requests`、`POST /builds` 可传 `X-KubeBerth-Task-ID: task-42`。
- 所有 MCP 工具都接受可选参数 `arguments.taskId`。同时提供 HTTP 标头时，两处标识必须一致。读写工具调用都可按任务标识查询审计记录，写工具还会将标识传给 OpenAPI。
- 代理接受上述标头，或独立的 User-Agent 字段 `kubeberth-task/task-42`；冲突或格式错误返回 400。原生 kubectl 没有通用的 `--user-agent` 参数，不要添加该参数。

审计中的 `source: mcp` 表示调用渠道。授权成员和任务标识无法证明是哪个人或哪款助手发起调用。写工具调用先记录开始状态 `102`，随后记录结果，两条记录共用 `requestId`。调用状态 `200` 表示工具已返回，仍需另查申请、构建或业务结果。审计记录不包含工具参数、返回正文或提示词。

普通 kubectl 子命令可使用受控 server 路径，复用已有接入包的认证与 CA。`KUBEBERTH_PROXY_URL` 是**不含凭据**的 `https://平台地址/k8s-proxy/集群ID`，`TASK_ID` 是非敏感标签：

```bash
kubectl --kubeconfig="$KUBEBERTH_KUBECONFIG" \
  --server="$KUBEBERTH_PROXY_URL/tasks/$TASK_ID" \
  -n "$SPACE_NAMESPACE" create configmap audit-check --from-literal=check=ok
```

代理剥离 `/tasks/<taskId>` 再转发，不更改 Kubernetes 对象。`--raw` 请求忽略 server 的路径前缀，不属于这一用法；需要 raw API 时使用可显式设置标头的 HTTP 客户端。不要为任务关联关闭 TLS 验证，也不要把凭据放进 URL。

控制台管理接口相对于 `/api/v1`，沿用登录会话与角色权限：平台管理员与运维（`admin` / `ops`）可在控制台左侧全局 **操作审计**（`#/audit`）查看全平台流水；团队管理员（`lead`）只能访问本团队范围的审计接口（控制台界面可在 **项目空间 → 安全与治理 → 操作记录** 查看）；普通团队成员角色不能访问任务审计接口。

| 接口 | 说明 |
| --- | --- |
| `GET /audit`、`GET /audit/export` | 可按 `taskId`、`tokenId`（凭据记录 ID，非凭据值）、`spaceId` 和已有过滤项精确筛选；返回范围仍受团队权限限制 |
| `GET /audit/task?spaceId=…&tokenId=…&taskId=…` | 三项必填。关联键为**空间 + 具体凭据记录 ID + 标签**，校验团队和成员；不同成员或凭据的同名任务不合并 |

任务详情返回 `items`（代理操作、MCP 工具调用和申请复用的审计记录）、`timeline`（真实申请和构建的最少字段投影）、`auditLimit: 500`、`buildLimit: 100`。`timeline.kind` 为 `request`、`approval`、`lease_expiry` 或 `build`，含真实记录 `id`、`status`、`actor`、`createdAt`。创建事件为 `submitted`，`currentStatus` 单列申请当前状态；审批依据 `reviewedAt` 显示曾批准/被拒。真实 `expiresAt` 已到期时单列 `lease_elapsed_not_reclamation`，不表示资源已回收。缺少时间的不造事件。构建状态为持久化记录在 `updatedAt` 时的状态快照，不提供未保存的逐步构建历史。

同目标申请仍幂等去重。复用响应含 `reused: true`、`requestId`、本次 `taskId`；原申请及其审批不改绑。当前任务留下 `verb: reuse`、`resource: requests`、`name: <真实申请ID>` 的独立审计事件，不复制原审批。任务详情不额外返回原因正文、仓库 URL 或构建错误原文。

任务标签随申请、构建或审计记录保存。没有标签的记录保持未关联。审计列表和导出先按条件过滤再截断，较大的历史记录可能需要更长扫描时间。列表最多返回 200 条匹配审计，任务详情最多 500 条，并使用空间最近 100 条构建记录。这些视图不跨凭据合并，也不提供每个构建步骤的不可变完整历史。另见[环境验证范围](../guide/compatibility.md#integration-evidence)。
