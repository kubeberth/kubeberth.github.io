# OpenAPI v1 与 MCP 参考

**选入口**。脚本用 OpenAPI，AI 客户端通过 MCP 发现和调用工具，Kubernetes 原生资源清单通过接入包的 `kubeconfig.yaml` 提交给[护栏代理](../guide/guardrail-proxy.md)。

**一次典型交付**

确认空间和权限 → 查询可用资源 → 提交申请 → 查询结果 → 使用获批资源

## 验证接入

在本地设置 `KB_API`（平台地址加 `/openapi/v1`）和 `KB_TOKEN`（接入包授权）。用下面的只读请求验证配置。请勿将接入包、实际凭据或包含它们的配置文件提交到仓库。

```bash
curl -sS "$KB_API/space" -H "Authorization: Bearer $KB_TOKEN"
```

成功时返回 HTTP 200。先检查 `space.namespace`、`space.frozen` 和 `permissions.allowWrite`，再按 `cluster.approvalPolicy` 判断哪些资源需要人工审批。

## OpenAPI v1 接口

下表路径均相对于 `/openapi/v1`。POST 使用 `Content-Type: application/json`。提交申请和启动构建使用写权限，空间冻结期间暂停这两类操作。

| 方法与路径 | 用途和返回字段 |
| --- | --- |
| `GET /space` | 查看空间、集群、团队、配额、护栏、审批联系人和已分配的 `allocated.volumes`、`allocated.routes` |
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
| `approved` | 使用 `request.claimName` 或 `request.accessUrl`，再验证工作负载或路由。临时租约查看 `request.expiresAt` |
| `rejected` | 查看 `request.rejectReason` |
| `expired` | 临时租约已到期，需要继续使用时重新申请 |

### 启动源码构建

先为空间绑定镜像仓库。将示例仓库替换为集群可访问的 Git 地址，以此为请求体调用 `POST /builds`。也可以将这些字段传给当前源码中的 `start_source_build`。

```json
{
  "appName": "crm-api",
  "gitUrl": "https://git.example.com/team/crm-api.git",
  "gitRef": "main",
  "dockerfilePath": "Dockerfile",
  "imageTag": "v1.2.0"
}
```

使用 `build.id` 查询 `GET /builds/{id}`，确认构建状态及目标镜像。提交成功只表示任务已经启动。

## MCP 工具

按[客户端接入指南](../guide/ai-workflow.md)连接平台地址下的 `/mcp`。服务使用 Streamable HTTP 和 JSON-RPC 2.0，初始化返回协议版本 `2024-11-05`。通过 `tools/list` 确认当前授权可发现的工具。过期或撤销的授权返回 JSON-RPC 错误 `-32001`。

### 基础工具（6 个）

| 工具 | 作用 |
| --- | --- |
| `get_space_context` | 查看命名空间、集群架构、配额、护栏、审批策略、镜像仓和网关配置 |
| `inspect_space_resources` | 查看工作负载、Pod、Service、路由、PVC 和就绪状态 |
| `diagnose_space` | 查看异常、日志、事件和服务端点 |
| `list_vault_secrets` | 在 `secrets` 中返回 Secret 元数据 |
| `list_resource_requests` | 在 `requests` 中返回空间申请单 |
| `get_request_status` | 传入 `requestId`，查询单个申请的状态和结果 |

### 开启 AllowWrite 后额外列出（5 个）

| 工具 | 作用 |
| --- | --- |
| `request_storage` | 传入 `volumeName` 和 `size` 申请存储 |
| `request_route` | 按上述路由参数申请 HTTP 或 TCP 访问，省略 `type` |
| `start_source_build` | 根据 Git 源码启动镜像构建 |
| `list_space_builds` | 查看空间中的构建任务 |
| `check_delivery_readiness` | 查看交付风险和 `readyForHelmExport`。后者要求风险项总数为零 |

::: info v1.0.2 兼容说明
v1.0.2 的 MCP 构建工具声明 `imageName`、`dockerfile`，与 REST 请求体字段有差异。使用该版本时优先按上面的 REST 示例发起构建。路由申请仍需提供用途，HTTP 还需提供子域名。该版本的 REST 资源申请与 MCP 写权限校验也存在差异，部署时请核对所用版本和授权策略。
:::

继续阅读 [CLI 命令行参考](./cli.md)。

## 显式任务审计（v1.1.0-rc.1，候选版）

任务标识是用户主动提供的非敏感短标签：`[A-Za-z0-9][A-Za-z0-9._-]{0,63}`。不要填写提示词、凭据、个人信息或业务正文；平台不会从内容或时间推测任务，也不会据此将操作者标为 AI。历史无标识记录保留。

- OpenAPI 的 `POST /requests`、`POST /builds` 可传 `X-KubeBerth-Task-ID: task-42`。
- MCP 所有工具可选 `arguments.taskId`；写工具将其传至 OpenAPI。HTTP 标头与参数同时存在时必须相同，否则拒绝。读工具接受标签，但不产生写操作时间线。
- 代理接受上述标头，或独立的 User-Agent 字段 `kubeberth-task/task-42`；冲突或格式错误返回 400。原生 kubectl 没有通用的 `--user-agent` 参数，不要添加该参数。

普通 kubectl 子命令可使用受控 server 路径，复用已有接入包的认证与 CA。`KUBEBERTH_PROXY_URL` 是**不含凭据**的 `https://平台地址/k8s-proxy/集群ID`，`TASK_ID` 是非敏感标签：

```bash
kubectl --kubeconfig="$KUBEBERTH_KUBECONFIG" \
  --server="$KUBEBERTH_PROXY_URL/tasks/$TASK_ID" \
  -n "$SPACE_NAMESPACE" create configmap audit-check --from-literal=check=ok
```

代理剥离 `/tasks/<taskId>` 再转发，不更改 Kubernetes 对象。正常 `create` 子命令已做真实 kubectl 回归。`--raw` 请求忽略 server 的路径前缀，不属于这一用法；需要 raw API 时使用可显式设置标头的 HTTP 客户端。不要为任务关联关闭 TLS 验证，也不要把凭据放进 URL。

控制台接口相对于 `/api/v1`，沿用登录会话与审计权限：管理员/运维可访问，团队负责人只能访问本团队；普通开发/测试角色不能访问任务审计接口。

| 接口 | 契约 |
| --- | --- |
| `GET /audit`、`GET /audit/export` | 可按 `taskId`、`tokenId`（凭据记录 ID，非凭据值）、`spaceId` 和已有过滤项精确筛选；返回范围仍受团队权限限制 |
| `GET /audit/task?spaceId=…&tokenId=…&taskId=…` | 三项必填。关联键为**空间 + 具体凭据记录 ID + 标签**，校验团队和成员；不同成员或凭据的同名任务不合并 |

任务详情返回 `items`（真实代理/申请复用审计）、`timeline`（真实申请和构建的最少字段投影）、`auditLimit: 500`、`buildLimit: 100`。`timeline.kind` 为 `request`、`approval`、`lease_expiry` 或 `build`，含真实记录 `id`、`status`、`actor`、`createdAt`。创建事件为 `submitted`，`currentStatus` 单列申请当前状态；审批依据 `reviewedAt` 显示曾批准/被拒。真实 `expiresAt` 已到期时单列 `lease_elapsed_not_reclamation`，不表示资源已回收。缺少时间的不造事件。构建状态为持久化记录在 `updatedAt` 时的状态快照，不提供未保存的逐步构建历史。

同目标申请仍幂等去重。复用响应含 `reused: true`、`requestId`、本次 `taskId`；原申请及其审批不改绑。当前任务留下 `verb: reuse`、`resource: requests`、`name: <真实申请ID>` 的独立审计事件，不复制原审批。任务详情不额外返回原因正文、仓库 URL 或构建错误原文。

持久化为现有 JSON payload 的可选字段，无 DDL 迁移，SQLite/MySQL/PostgreSQL 共用读写路径；旧 payload 无字段时解码为空。SQLite 重开及历史记录兼容已回归，任务专项 MySQL/PostgreSQL 实库集成尚无本页可引用结论。另有 PostgreSQL、MySQL 8.4 隔离库双 Store 申请/审批并发各连续三次通过，不覆盖任务持久化或全平台外部库上线，见[有边界的证据](../guide/compatibility.md#integration-evidence)。按标签/凭据的审计过滤在应用层先过滤再截断，数据量大时会扫描授权范围的历史记录；列表最多显示最近 200 条，详情最多 500 条审计，SQL 构建来源为该空间最近 100 条。当前没有跨凭据合并、完整不可变审批历史或资源回收证明。
