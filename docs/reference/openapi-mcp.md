# AI OpenAPI & MCP 协议参考

每一个签发给产品经理或开发者的 **AI 接入包（Access Pack）**，其 Bearer Token 同时兼容 3 套入口：
1. **受控 K8s API Proxy**：`/k8s-proxy/{clusterID}/t/{token}/*`（写入 `kubeconfig.yaml`）
2. **AI 自助 OpenAPI**：`/openapi/v1/*`（标准 REST JSON，适配任何能跑 `curl` 的 AI 工具）
3. **Streamable HTTP MCP Server**：`/mcp`（JSON-RPC 2.0，原生接入 Cursor / Claude Code / Antigravity）

## 核心 OpenAPI 接口

所有请求携带 `Authorization: Bearer <KUBEBERTH_TOKEN>`：

| 方法与路径 | 说明 |
|---|---|
| `GET /openapi/v1/space` | 获取当前授权空间配额、集群架构、护栏规则、已批存储与路由、绑定镜像仓及审批联系人 |
| `GET /openapi/v1/secrets` | 获取密钥保险箱元数据（**仅返回 Secret 名与字段 Key 列表，绝不返回明文 Value**） |
| `POST /openapi/v1/requests` | 提交资源申请（`storage` / `route` [http/tcp] / `quota`），命中绿灯/黄灯 0 秒自动批，命中红灯返回单号与审批人 |
| `GET /openapi/v1/requests` | 查询当前空间所有申请单状态与审批结果（含 `claimName` / `accessUrl` / 驳回原因） |
| `GET /openapi/v1/space/diagnose` | 一键聚合排障：返回异常 Pod、Warning Events、脱敏后最近 50 行崩溃日志与 Service 健康状态 |
| `POST /openapi/v1/builds` | 触发集群内免本地 Docker 的 Kaniko 源码构建 Job |
| `GET /openapi/v1/readiness` | 交付前规范自检（检查 `:latest`、`hostPath`、探针缺失与手工 `exec` 风险） |

## MCP 客户端配置示例（Cursor / Claude Code）

```json
{
  "mcpServers": {
    "kubeberth": {
      "url": "https://kb.yourcompany.com/mcp",
      "headers": {
        "Authorization": "Bearer <你的 KubeBerth Token>"
      }
    }
  }
}
```

> **动态权限裁剪**：`/mcp` 的 `tools/list` 会按当前 Token 的实际权限与过期状态实时过滤，已过期或已吊销 Token 会被立即拒绝。
