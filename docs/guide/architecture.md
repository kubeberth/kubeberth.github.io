# 架构与安全护栏

KubeBerth 以轻量化控制平面运行于标准 Kubernetes 集群前端，在不引入侵入式代理组件的前提下，构建完整的 AI 部署治理闭环。

## 核心架构分层

1. **透明 K8s 护栏代理（Guardrail API Proxy）**
   每个 AI 接入包中的 `kubeconfig.yaml` 指向 KubeBerth 代理端点，基于 Kubernetes 原生 Impersonation 与细粒度 RBAC 强制隔离权限。代理层实时拦截未授权的 `PVC`、`Ingress`、`HTTPRoute`、`NodePort`、`hostPath` 以及有状态资源删除请求，并返回包含修复引导的结构化 `403` 响应，驱动 AI 助手自动转调合规 OpenAPI。

2. **三色分级审批引擎（Tri-Color Approvals）**
   - **绿灯（自动放行）**：开发环境（Dev）配额内的合规请求零等待自动创建底层资源。
   - **黄灯（租约回收）**：临时预览路由按 TTL 自动续期与到期清理，避免公网入口残留。
   - **红灯（人工审批）**：测试/生产环境变更、TCP 端口暴露或超额配额自动推送至飞书、钉钉或企业微信审批。

3. **密钥盲引用与日志脱敏（Blind Secret Vault）**
   敏感凭证使用 AES-256-GCM 加密存储并同步为命名空间内 Secret。AI 助手仅能读取密钥名称与字段结构并通过 `secretKeyRef` 引用，无法获取任何明文；Pod 日志与排障输出在返回前自动执行脱敏掩码（`***REDACTED***`）。

4. **原生 Kubernetes Gateway API**
   严格遵循 `GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2` 标准，集成 Envoy Gateway 实现 HTTP 与 TCP 流量统一治理，不回退至已废弃的 Ingress 规范。

5. **不可变多环境发布晋级（Dev → Test → Prod）**
   将 AI 高频迭代限制在 Dev 空间；经交付规范自检后冻结为锁定 `sha256` 摘要的不可变版本，结合分环境 Vault 覆盖与生产冻结窗口安全晋级，支持 10 秒快照回滚与白盒标准 Helm Chart 导出。

下一步：[集群管理员指南](./admin-handbook.md)
