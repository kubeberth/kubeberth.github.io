# OpenAPI 与 MCP 协议参考

每个签发给成员的 **AI 接入包（Access Pack）** 所包含的 Bearer Token，统一认证并作用于以下三个接口入口：

1. **受控 K8s API Proxy**：`/k8s-proxy/{clusterID}/t/{token}/*`（自动写入 `kubeconfig.yaml`）
2. **AI 自助 OpenAPI**：`/openapi/v1/*`（标准 REST JSON 接口，适用于各类自动化脚本与 AI Agent）
3. **Streamable HTTP MCP Server**：`/mcp`（标准 JSON-RPC 2.0 协议，原生支持 Cursor、Claude Code、Antigravity 等客户端）

## 核心 OpenAPI 接口

所有请求均需携带认证请求头 `Authorization: Bearer <KUBEBERTH_TOKEN>`：

| 方法与路径 | 功能说明 |
|---|---|
| `GET /openapi/v1/space` | 查询当前授权空间配额、集群架构、护栏策略、已批存储与路由、绑定镜像仓及审批人信息 |
| `GET /openapi/v1/secrets` | 查询密钥保险箱元数据（仅返回 Secret 名称与 Key 列表，绝不返回明文 Value） |
| `POST /openapi/v1/requests` | 提交资源申请（`storage` / `route` [http/tcp] / `quota`）；命中绿灯或黄灯自动审批下发，命中红灯返回单号与审批联系人 |
| `GET /openapi/v1/requests` | 查询当前空间的申请单状态与审批结果（含 `claimName`、`accessUrl` 或驳回原因） |
| `GET /openapi/v1/space/diagnose` | 聚合空间诊断数据：返回异常 Pod、Warning 事件、脱敏后的容器日志与 Service 端点健康状态 |
| `POST /openapi/v1/builds` | 触发集群内 Kaniko 源码镜像构建任务（无需本地 Docker 环境） |
| `GET /openapi/v1/readiness` | 执行交付前合规检查（检测 `:latest` 镜像标签、`hostPath`、健康探针缺失与手工 `exec` 风险） |

## MCP 客户端配置示例

在支持 Streamable HTTP MCP 的 AI 客户端（如 Cursor、Claude Code）中添加如下配置：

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

::: info 动态工具权限裁剪
`/mcp` 端点的 `tools/list` 响应会根据当前 Token 的实际授权角色与有效期实时动态裁剪；已过期或已吊销的 Token 将被立即拦截拒绝。
:::
