# 为什么选择 KubeBerth

如果你正在评估如何让团队安全地使用 **Cursor、Claude Code、Antigravity 或自研 AI Agent** 直接向 Kubernetes 集群部署应用，这篇文档将用最短时间帮你判断：**KubeBerth 能否解决你最关心的问题。**

---

## 团队引入 AI 部署时，真正卡住落地的 5 个问题

| 你的真实顾虑 | 传统做法为何行不通 | KubeBerth 的解法 |
|---|---|---|
| **1. 给 AI 发 `kubeconfig`，怕它越权或删库** | 仅靠原生 RBAC 很难细化到“允许创建 Deployment，但禁止私建 `NodePort` / `hostPath` / 误删 `StatefulSet`”，且一旦 `403` AI 就会卡死。 | [透明护栏代理](./guardrail-proxy.md)基于按 Token 隔离的 Impersonation 实时校验，拦截高危写入并返回带 OpenAPI 载荷指引的 `403`，驱动 AI 自动改走合规申请。 |
| **2. 怕数据库密码、API Key 被 AI 读进外部大模型** | 给 AI 开放 `secrets` 权限或让它执行 `kubectl logs`，数据库密码和密钥明文极易进入模型上下文或第三方日志。 | [密钥盲引用与日志脱敏](./secret-vault.md)拦截一切 Secret 明文读写，AI 仅能获取键名并通过 `secretKeyRef` 挂载；排障日志自动将命中密钥掩码为 `***REDACTED***`。 |
| **3. 既想让 Dev 高效试错，又不敢放 AI 碰生产** | 审批太严导致研发每次申请存储/域名都要提工单；审批太松又担心测试或生产集群失控。 | [三色分级审批](./tri-color-approvals.md)实现 Dev 配额内绿灯 0 秒自动批、临时预览黄灯 TTL 自动回收、Test/Prod 红灯推送飞书/钉钉/企微人工审批；配合[不可变发布晋级](./releases.md)锁定镜像 Digest 与生产只读锁。 |
| **4. 团队几十上百人，手工管账号和 `kubeconfig` 管不过来** | 管理员手工创建 Namespace、RoleBinding、kubeconfig 并逐个发送；成员离职时极易遗漏吊销。 | 通过[空间模板与自助门户](./admin-handbook.md)下发邀请码，成员通过 `/portal` 或 `kubeberth login` 一键领取受控沙箱；支持 `lead` 二级审批与离职一键秒级吊销全部 Token。 |
| **5. 不想为了治理再养一套十几个组件的重型 PaaS** | 传统 PaaS 往往依赖外部数据库、消息队列与侵入式 Agent，且强绑定私有应用模型，导致标准 Helm/K8s 清单难以脱离平台交付。 | 单个 Go 静态二进制（`CGO_ENABLED=0`，启动 `< 0.5s`），默认内置纯 Go SQLite；不篡改标准 Kubernetes 资源模型，支持一键导出白盒标准 Helm v3 Chart。 |

---

## 与现有方案的横向对比

| 维度 | 直接分发 `kubectl` + RBAC | 传统重型 PaaS 平台 | 纯 GitOps（Argo CD / Flux） | **KubeBerth** |
|---|---|---|---|---|
| **定位** | 底层原生 CLI | 面向人工点选的应用托管平台 | 面向 Git 仓库的声明式同步引擎 | **面向 AI 编程时代的 K8s 治理与交付平面** |
| **AI 工具原生接入** | 仅支持 `kubectl`，无自纠错协议 | 表单抽象与 AI 编码流割裂 | AI 需反复提 PR 等 CI 回调，开发期反馈慢 | **受控 `kubeconfig` + OpenAPI v1 + MCP 原生闭环** |
| **防 LLM 密钥泄露** | 无（日志与 Secret 易暴露） | 无专门针对 AI 上下文的脱敏机制 | 依赖外部 ESO/SealedSecrets，排障日志仍可能泄密 | **原生盲引用 Vault + 排障日志自动 `***REDACTED***`** |
| **现代路由规范** | 需手工维护 CRD 与控制器 | 多绑定历史 Ingress 或私有网关 | 需手写完整 Gateway YAML | **100% 原生 Gateway API（`HTTPRoute` / `TCPRoute`）** |
| **开发到生产流转** | 手工拷贝，易配置漂移 | 多为私有应用包格式 | 强于生产同步，但缺少开发期沙箱治理与自助审批 | **Dev AI 沙箱 → Digest 锁定晋级 → Prod 锁 & 白盒 Helm 导出** |
| **与 Argo CD 的关系** | 底层互补 | 互斥 | 擅长生产声明式同步 | **可无缝互补**：用 KubeBerth 管 AI 开发与审批，导出 Helm 接入现有 GitOps |

---

## 坦诚说明：KubeBerth 的能力边界

为了让技术选型更透明，以下场景**不是** KubeBerth 的核心目标：

- **不是底层集群生命周期管理工具**：`kubeberth init-cluster` 提供空白单机快速初始化（`k3s` + Envoy Gateway），但对于大规模高可用多 Master 集群的节点扩缩容与内核升级，建议搭配 EKS、ACK、RKE2 或 Kubespray 使用，再将集群接入 KubeBerth 治理。
- **不替代底层监控告警栈**：KubeBerth 内置轻量指标采样用于空间用量观测与 AI 一键诊断，生产级长周期时序存储与告警建议继续使用 Prometheus / VictoriaMetrics / Grafana。
- **不锁定你的应用格式**：KubeBerth 生成的所有工作负载、Service、Gateway API 路由与导出 Helm Chart 均为 100% 标准 Kubernetes 对象，随时可脱离平台独立运行。

下一步：[快速开始与安装](./quickstart.md) · [深入原理：透明护栏代理](./guardrail-proxy.md)
