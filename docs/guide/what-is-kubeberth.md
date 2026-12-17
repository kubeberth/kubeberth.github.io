# 什么是 KubeBerth？

**KubeBerth** 是专为 **AI 编程时代** 打造的 **Kubernetes 轻量化部署与安全管控平台**。

## 为什么需要它？

在 Cursor、Claude Code、Antigravity 等 AI 编程工具普及之后，写代码和做原型的速度提升了 10 倍，甚至产品经理都能直接让 AI 做出完整应用。但一到**把应用部署到公司的 Kubernetes 集群**时，立刻会撞上 4 个现实难题：

1. **不敢给高权限 `kubeconfig`**：AI 一句误操作就可能把别人命名空间删了，甚至把生产数据库 PVC 误删。
2. **AI 偷看密钥发给公网大模型**：排障时 AI 经常执行 `kubectl get secret -o yaml`，导致数据库密码和 API Key 泄露。
3. **开发试错很乱、正式上线太险**：AI 在开发环境反复改配置，一到测试、生产环境不知道怎么稳妥晋级、怎么回滚。
4. **几百人协作发凭证太累**：传统 PaaS 又重又难学，而手工一个个发 `kubeconfig` 管理员根本管不过来。

## KubeBerth 怎么解决？（用大白话讲透 5 个核心概念）

| 概念 | 一句话解释 | 你在平台里怎么用它 |
|---|---|---|
| **集群（Cluster）** | 纳管的真实 K8s 底座（支持 dev / test / prod 多集群） | 导入已有 `kubeconfig`，或空白服务器一行 `init-cluster` 自动拉起 |
| **项目空间（Space）** | 1 个应用项目的安全隔离沙箱（对应 1 个 K8s Namespace） | 自动配好 CPU/内存/存储配额、4 项护栏、密钥保险箱、快照回滚与休眠 |
| **AI 接入包（Access Pack）** | 发给产品经理/开发者的「AI 干活工具包」 | 包含受控 `kubeconfig.yaml` + `SKILL.md` + MCP 地址，员工在 `/portal` 10 秒自助领取 |
| **三色审批（Approvals）** | 不卡死 AI 又管住共享资源的智能闸门 | 🟢 开发配额内 0 秒自动批；🟡 临时预览限时租约；🔴 生产/超额走飞书/钉钉人工审批 |
| **发布晋级（Releases）** | 把 AI 的不稳定锁死在 Dev 的多环境流转通道 | Dev 一键定版不可变版本 → Test 验收 → Prod 红灯审批上线，支持 10 秒回滚与导出标准 Helm Chart |

## 核心架构优势

- **单静态二进制 + 零外部依赖**：纯 Go 编译（`CGO_ENABLED=0`），默认内嵌纯 Go SQLite，启动不到 `0.5 秒`，内存仅约 `15 MB`；大企业可一行参数切换外置 PostgreSQL / MySQL。
- **100% 原生 Kubernetes Gateway API**：拒绝老旧 Ingress 回退，统一采用 `GatewayClass → Gateway → HTTPRoute v1 / TCPRoute v1alpha2`。
- **Apache 2.0 开源内核 + 三层声明式插件**：内核保持极致清爽，Envoy Gateway、Zot 镜像仓、Kaniko 免 Docker 构建、白盒 Helm 交付均可按需一键在线或离线 `.tgz` 安装。

👉 下一步：[3 分钟快速安装](./quickstart.md)
