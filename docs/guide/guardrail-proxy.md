# 护栏代理与 403 处理

AI 可以用接入包里的 `kubeconfig.yaml` 部署应用。遇到受管资源时，代理会说明哪一步被拒绝，以及可以走哪条申请路径。

**以申请存储为例**

直接创建 PVC → 代理返回 403 → AI 提交存储申请 → 策略自动批准或管理员审批 → 工作负载引用获批的卷


代理会按当前[生产目标](./production.md)重新判断范围。即使之前签发了开发授权，也不能直接修改被保护的应用。运行调整可请团队负责人提交申请，已验收的版本走发布审批。空间响应中的 `productionReasons` 和 `directWritesRestricted` 给出当前保护状态，需与最初的授权标志一起判断。

## 代理检查什么

使用接入包时，`kubectl` 访问 KubeBerth 的 `/k8s-proxy/{clusterID}`，由代理转发到 Kubernetes API Server。独立签发的集群凭据不经过这条链路。

1. **身份与范围**。检查授权是否有效、过期或撤销，核对集群和空间命名空间。写入、删除、容器执行、端口转发和 Secret 访问分别授权。
2. **生产锁与资源规则**。冻结的空间拒绝创建、更新、补丁、删除和 `exec`。代理按资源类型和操作应用护栏，对 JSON、YAML 请求体检查相关字段。
3. **集群授权**。代理通过 Kubernetes Impersonation 以每份授权对应的身份访问集群，使用命名空间内独立的 `Role` 和 `RoleBinding`。

::: tip 保护接入包
优先使用 HTTPS 并核对证书验证设置。HTTP 兼容模式会在代理 URL 中包含凭据，切勿分享完整地址、配置文件或未脱敏的访问日志。
:::

## 空间护栏

以下四项默认开启。通过 `GET /openapi/v1/space` 的 `space.guardrails` 查看当前设置。

| 开关 | 触发条件 | 推荐操作 |
| --- | --- | --- |
| `blockDirectPvc` | 直接创建或修改 PVC | 申请存储，使用返回的卷名 |
| `blockDirectExposure` | 直接创建或修改 Ingress、Gateway、HTTPRoute、TCPRoute、TLSRoute，或将 Service 设为 NodePort、LoadBalancer | 使用 ClusterIP 服务，按需申请路由 |
| `blockHostPath` | Pod 或常见工作负载挂载宿主机目录 | 使用受管存储 |
| `blockStatefulDelete` | 删除 PVC 或 StatefulSet | 请管理员核实影响和备份 |

代理还检查 Pod 和常见工作负载中的 `privileged`、`hostNetwork`、`hostPID`、`hostIPC` 等高风险设置。

## 可选的工作负载限制

管理员可按空间配置 Secret、ServiceAccount 名称许可清单，以及禁止 ServiceAccount 自动挂载。开启名称限制后，空清单拒绝全部对应引用；省略账户名时按 `default` 检查。启用这些规则后，使用完整原生清单执行 `kubectl create` 或 `kubectl replace`。PATCH 和 server-side apply 无法可靠检查保留字段时会被拒绝。支持的工作负载及出口策略见[管控范围](./control-scope.md)。

## 示例一 · 申请存储 {#storage-example}

假设开发空间允许写入，禁止直接创建 PVC。通过接入包提交 PVC 清单后，代理返回 HTTP 403。以下是 Kubernetes `Status` 响应示例，域名仅供示意。

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "status": "Failure",
  "code": 403,
  "message": "KubeBerth guardrail: direct PersistentVolumeClaim creation is disabled in this Space. Request managed storage via POST https://kb.example.com/openapi/v1/requests with {\"type\":\"storage\",\"volumeName\":\"<name>\",\"size\":\"20Gi\",\"reason\":\"...\"} and mount the approved claimName."
}
```

先读 `message`。如果提示权限不足或空间冻结，应联系管理员。若提示改走存储申请，可让 AI 调用 `request_storage`，也可按实际需求使用以下命令。两者选一种即可。

在本地设置 `KB_API`（平台地址加 `/openapi/v1`）和 `KB_TOKEN`（接入包授权）。**这条命令会提交申请，获批后会创建存储卷。**

```bash
curl -sS "$KB_API/requests" \
  -H "Authorization: Bearer $KB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"storage","volumeName":"pg-data","size":"5Gi","reason":"PostgreSQL data for development"}'
```

如果容量符合自动审批规则、空间配额充足且卷创建成功，响应包含以下字段。

```json
{
  "status": "approved",
  "riskTier": "green",
  "nextAction": "ready_to_use",
  "request": {
    "id": "req-0123456789",
    "autoApproved": true,
    "claimName": "pg-data"
  }
}
```

- **已批准**。将实际返回的 `request.claimName` 填入 Pod 规格的 `volumes[].persistentVolumeClaim.claimName`。提交工作负载后，用 `inspect_space_resources` 检查 PVC 绑定状态和 Pod 就绪情况。
- **待审批**。如果 `status` 是 `pending`，用 `request.id` 调用 `get_request_status` 或查询 `GET /openapi/v1/requests/{id}`。等待批准，避免重复提交。
- **已驳回**。查看 `request.rejectReason`，按原因调整需求。

## 示例二 · 申请外部路由

如果 `NodePort` 或 `HTTPRoute` 被拦截，先保留 `ClusterIP` 服务。有转发权限时，可用 `kubectl port-forward` 做本地验证。对外提供 HTTP 服务时，确认集群已启用网关，再用 `request_route` 提交服务名、服务端口、子域名和用途。

获批后查看 `request.accessUrl`，实际访问并验证应用响应。具体参数见 [OpenAPI 与 MCP 参考](../reference/openapi-mcp.md)。

## 审计与资源归属

在 **项目空间 → 安全与治理 → 操作记录**（或平台管理员/运维左侧的全局 **操作审计** `#/audit`）中查看写入、删除、容器执行、端口转发及被拒绝的操作。记录包含成员、授权标识、资源、动作、响应状态和耗时，代理拦截时还包含原因。

![全局操作审计视图（beta.6 示例数据）](/media/console/audit.webp)

*beta.6 示例数据：按来源、结果或时间范围筛选操作与拦截记录，用于追踪护栏 403 原因、审批执行结果与生产变更责任人。*

成功创建或更新的具名资源可追溯到操作人。控制台支持导出 CSV，扩展可通过 `ProxyMiddleware` 和 `AuditSink` 接入自定义策略与审计系统。

继续阅读 [密钥盲引用与日志脱敏](./secret-vault.md)。
