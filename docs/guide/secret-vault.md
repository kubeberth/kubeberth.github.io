# 密钥盲引用与日志脱敏（Blind Secret Vault）

在 AI 辅助研发场景下，敏感凭证泄露不再只发生在代码仓库里，而是出现了两条极易被忽视的**外部模型泄露路径**：

1. **直接读取泄露**：AI 助手为了确认环境变量配置，执行 `kubectl get secret -o yaml`，将数据库密码、第三方支付密钥或云厂商 AK/SK 明文直接读入对话上下文。
2. **排障日志泄露**：应用启动失败打印了带密码的连接串（如 `FATAL connect postgres://admin:Sup3rS3cret@db:5432`），AI 调用 `kubectl logs` 排查故障时将明文带入模型上下文。

KubeBerth 的 **密钥盲引用体系（Blind Secret Vault）** 同时封堵这两条路径：**让 AI 能够准确编排密钥挂载，但全生命周期接触不到任何明文。**

---

## 1. 静态落盘加密（AES-256-GCM）

管理员或项目负责人在控制台「项目空间 → 密钥保险箱」录入敏感凭据后：

- 平台数据库中的密钥元数据与集群 `kubeconfig` 均采用 **AES-256-GCM** 加密落盘；
- 可通过 `--encryption-key` 参数或环境变量 `KUBEBERTH_ENCRYPTION_KEY` 指定企业主密钥；未显式传入时，启动阶段会在数据目录自动生成权限为 `0600` 的 `.kubeberth.key`；
- 加密存储后同步下发至目标 Kubernetes Namespace 中的标准 `Secret` 对象，供工作负载原生命名空间内挂载。

---

## 2. 拦截 Secret 明文读取，仅暴露键名结构

默认情况下，AI Token 的 `AllowSecrets` 权限关闭。任何通过 `kubectl` 直接读写 `Secret` 的请求都会被护栏代理立即拦截：

```bash
$ kubectl get secret vault-prod-db -o yaml
Error from server (Forbidden): KubeBerth Secret Vault guard: direct Secret plaintext reads/writes are disabled to prevent credential leaks to external LLMs. Query available Secret names & keys via GET https://kb.yourcompany.com/openapi/v1/secrets and reference them in your Pod env via valueFrom.secretKeyRef.
```

AI 收到提示后，转而调用 `GET /openapi/v1/secrets`（或 MCP 工具 `list_vault_secrets`）：

```bash
$ curl -H "Authorization: Bearer $KUBEBERTH_TOKEN" \
  https://kb.yourcompany.com/openapi/v1/secrets
```

接口返回**严格剥离 Value 的元数据清单**：

```json
{
  "note": "Plaintext values are intentionally hidden. Reference these keys via env[].valueFrom.secretKeyRef.",
  "secrets": [
    {
      "name": "vault-app-secrets",
      "keys": ["DATABASE_URL", "REDIS_PASSWORD", "OPENAI_API_KEY"]
    }
  ]
}
```

AI 根据返回的 `name` 与 `keys`，即可在 Deployment 中准确写出合规的盲引用配置：

```yaml
env:
  - name: DATABASE_URL
    valueFrom:
      secretKeyRef:
        name: vault-app-secrets
        key: DATABASE_URL
  - name: OPENAI_API_KEY
    valueFrom:
      secretKeyRef:
        name: vault-app-secrets
        key: OPENAI_API_KEY
```

---

## 3. 排障诊断日志自动脱敏（`***REDACTED***`）

当应用发生 `CrashLoopBackOff` 或启动报错时，AI 优先调用 `GET /openapi/v1/space/diagnose`（或 MCP 工具 `diagnose_space`）进行一键排障。

KubeBerth 在服务端聚合异常 Pod 的最近 50 行容器日志与 Warning Events 之前，会自动加载当前空间密钥保险箱中所有敏感值，并在内存中执行精确脱敏替换：

```text
# 原始容器输出（绝不直接返回给 AI）
2026-12-17T03:11:02Z FATAL dial tcp 10.96.4.12:5432: connect refused (dsn=postgres://app:P@ssw0rd9981@10.96.4.12:5432/crm)

# 返回给 AI 的诊断内容
2026-12-17T03:11:02Z FATAL dial tcp 10.96.4.12:5432: connect refused (dsn=postgres://app:***REDACTED***@10.96.4.12:5432/crm)
```

这样 AI 依然能精准判断根因（目标数据库 `10.96.4.12:5432` 拒绝连接），同时彻底杜绝敏感凭证外泄。

---

## 4. 跨环境密钥覆写（Dev → Test → Prod）

配合[多环境发布晋级](./releases.md)，同一个应用的 `Deployment` 模板只需要统一引用逻辑键名（如 `DATABASE_URL`）：

- 在 `Dev` 空间中，`vault-app-secrets` 绑定开发库测试凭证；
- 晋级至 `Test` / `Prod` 时，发布引擎自动使用目标空间各自独立的密钥保险箱覆盖，**研发与 AI 全程既不需要也不可能看到生产环境密码**。

下一步：[三色审批与原生 Gateway API](./tri-color-approvals.md)
