# 密钥盲引用与日志脱敏

部署应用时，AI 只需知道 Secret 的名称和字段名。管理员在集群中保存实际值，AI 生成引用，Kubernetes 在容器启动时注入对应的值。

**管理员录入 → AI 查询字段名 → 工作负载引用 → 排障日志按规则脱敏**

## 1. 管理员录入 Secret

在 **项目空间 → 存储与配置 → 密钥保险箱** 中选择目标空间，创建名为 `vault-app-secrets` 的 Secret，添加 `DATABASE_URL` 字段。仅在控制台录入实际值，描述中也应避免包含敏感信息。

保险箱直接在目标命名空间创建或更新 Kubernetes `Opaque` Secret。平台数据库对集群配置等敏感字段使用 AES-256-GCM，这与集群内 Secret 的存储保护是两项独立配置。请单独核实集群的静态加密和访问策略。

## 2. AI 查询可引用的字段

`readonly`、`deploy`、`edit` 预设默认关闭 `AllowSecrets`。此时通过护栏代理直接读取或修改 Secret 会被拒绝。可以让 AI 使用 `list_vault_secrets`，也可以在本地通过 OpenAPI 查看元数据。

将 `KB_API` 设为平台地址加 `/openapi/v1`，由本地环境提供接入包的 `KB_TOKEN`。

```bash
curl -sS "$KB_API/secrets" -H "Authorization: Bearer $KB_TOKEN"
```

OpenAPI 的列表字段是 `items`，MCP 工具用 `secrets`。两者都返回名称、字段名等元数据，省略字段值。以下是 OpenAPI 响应节选。

```json
{
  "items": [
    {
      "name": "vault-app-secrets",
      "keys": ["DATABASE_URL"],
      "managed": true
    }
  ]
}
```

## 3. 在工作负载中引用

将以下片段添加到 Deployment 的 `spec.template.spec.containers[]` 中对应的容器。`name` 指向同一命名空间的 Secret，`key` 必须与查询结果一致。

```yaml
env:
  - name: DATABASE_URL
    valueFrom:
      secretKeyRef:
        name: vault-app-secrets
        key: DATABASE_URL
```

空间开启 `restrictSecrets` 时，管理员还需将该 Secret 名称加入 `allowedSecrets`；能查看元数据不等于允许引用。启用严格工作负载规则后，使用完整原生清单执行 `kubectl create` 或 `kubectl replace`。

部署后检查 Pod 就绪状态和应用连接情况，无需输出环境变量。如果容器提示找不到 Secret 或字段，先对照目标空间的元数据检查名称和大小写。

[跨环境晋级](./releases.md)前，先在目标空间准备相应的 Secret。两边名称不同时，可以通过环境配置中的 `vaultSecretMap` 映射 Secret 名称。映射只改引用，字段名需要保持一致，也不会把开发环境的值复制到生产环境。

## 日志脱敏覆盖哪些内容

| 入口 | 处理范围 |
| --- | --- |
| `diagnose_space` 或 `GET /openapi/v1/space/diagnose` | 处理异常信息、Warning 事件和容器日志。对前 5 个异常 Pod 中非 Pending 的 Pod，尝试读取相关容器最近 50 行日志 |
| 通过代理执行 `kubectl logs` 或 `kubectl logs -f` | 未授予 `AllowSecrets` 时，对返回的 Pod 日志流执行替换 |

平台收集当前命名空间中可读取的 Secret 值，排除服务账号令牌和 Helm 发布记录。去除首尾空白后，至少 6 字节的值会按原文精确匹配，命中内容替换为 `***REDACTED***`。例如，日志中匹配到完整连接串时，仍可看到应用提供的错误类型。

```text
Database connection failed for ***REDACTED*** (connection refused)
```

::: warning 保护范围
未收集到的值、短值、部分内容或编码后的文本可能保留在日志中。应用应避免记录敏感信息。工作负载本身可以使用注入的凭据，请按需授予部署、容器执行和 Secret 访问权限。
:::

继续阅读 [三色审批与 Gateway API](./tri-color-approvals.md)。
