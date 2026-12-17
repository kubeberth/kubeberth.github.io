# OpenAPI v1 与 MCP 协议规范

每个签发给成员的 **AI 接入包（Access Pack）** 所包含的 Bearer Token，统一认证并作用于三套接口入口：

1. **受控 K8s API Proxy**：`/k8s-proxy/{clusterID}/t/{token}/*`（自动写入 `kubeconfig.yaml`）
2. **AI 自助 OpenAPI**：`/openapi/v1/*`（标准 REST JSON，适用于所有能执行 HTTP 请求的 AI 工具与脚本）
3. **Streamable HTTP MCP Server**：`/mcp`（标准 JSON-RPC 2.0，协议版本 `2024-11-05`）

所有请求均在 Header 中携带：`Authorization: Bearer <KUBEBERTH_TOKEN>`。

---

## 1. OpenAPI v1 完整接口清单

| 方法与路径 | 说明 |
|---|---|
| `GET /openapi/v1/space` | 返回当前授权空间的集群架构、配额、4 项护栏状态、冻结/休眠状态、默认镜像仓、基础域名与审批联系人 |
| `GET /openapi/v1/space/diagnose` | 一键排障聚合：返回异常 Pod（`CrashLoopBackOff` / `ImagePullBackOff` / `OOMKilled` / `Pending`）、Warning Events、**已脱敏**的最近 50 行容器日志及 Service 端点状态 |
| `GET /openapi/v1/secrets` | 查询空间密钥保险箱元数据（**仅返回 Secret 名称与字段 Key 列表，绝不返回明文 Value**） |
| `POST /openapi/v1/requests` | 提交受控资源申请（`storage` / `route` [http/tcp] / `quota`），命中绿灯/黄灯自动下发，命中红灯返回申请单号与审批人 |
| `GET /openapi/v1/requests` | 查询当前空间的全部申请单列表与审批状态 |
| `GET /openapi/v1/requests/{id}` | 查询指定申请单的最新状态、`claimName`、`accessUrl` 或驳回原因 |
| `POST /openapi/v1/builds` | 触发集群内免本地 Docker 的 Kaniko 源码构建任务，自动按集群目标架构构建并推送至绑定镜像仓 |
| `GET /openapi/v1/builds` | 查询当前空间的构建任务列表 |
| `GET /openapi/v1/builds/{id}` | 查询指定构建任务的状态与构建日志 |
| `GET /openapi/v1/readiness` | 执行交付前合规扫描（检测 `:latest` 镜像标签、`hostPath`、缺失健康探针与有状态服务无 PVC 风险） |

### 典型请求示例：`POST /openapi/v1/requests`

**申请存储卷（Storage）：**

```json
{
  "type": "storage",
  "volumeName": "pg-data",
  "size": "10Gi",
  "reason": "PostgreSQL persistence for crm-dev"
}
```

**申请原生 Gateway API HTTP 路由（Route）：**

```json
{
  "type": "route",
  "protocol": "http",
  "serviceName": "crm-api",
  "servicePort": 8080,
  "subdomain": "crm-dev",
  "reason": "Expose dev preview API"
}
```

---

## 2. Streamable HTTP MCP 服务端（`/mcp`）

### 客户端配置示例（Cursor / Claude Code）

```json
{
  "mcpServers": {
    "kubeberth": {
      "url": "https://kb.yourcompany.com/mcp",
      "headers": {
        "Authorization": "Bearer <KUBEBERTH_TOKEN>"
      }
    }
  }
}
```

### 内置 MCP 工具列表（`tools/list`）

| 工具名 | 权限要求 | 功能说明 |
|---|---|---|
| `get_space_context` | 只读即可 | 获取授权空间配额、集群架构、护栏、冻结/休眠状态、Gateway 状态、默认镜像仓与审批联系人 |
| `inspect_space_resources` | 只读即可 | 列出当前空间内全部工作负载、Pod、Service、Gateway 路由、PVC 及镜像就绪状态 |
| `diagnose_space` | 只读即可 | 聚合异常 Pod、已脱敏日志、Warning Events 与 Service 端点健康度 |
| `list_vault_secrets` | 只读即可 | 列出空间密钥保险箱中的 Secret 名称与字段 Key（不含明文 Value） |
| `list_resource_requests` | 只读即可 | 查询当前空间的存储、路由与配额申请单状态 |
| `list_space_builds` | 需 `AllowWrite` | 查询当前空间的集群内 Kaniko 构建任务 |
| `check_delivery_readiness` | 需 `AllowWrite` | 执行交付前规范自检并输出修复建议 |

::: info 动态权限裁剪
`/mcp` 端点会根据当前 Bearer Token 的实际权限（如 `AllowWrite`）动态裁剪 `tools/list`；Token 一旦过期或被管理员吊销，所有 JSON-RPC 请求将被立即拒绝（错误码 `-32001`）。
:::

下一步：[CLI 命令行参考](./cli.md)
