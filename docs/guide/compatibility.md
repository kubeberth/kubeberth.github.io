# 兼容性与升级

本页记录截至 **2026-12-18** 的实测组合和部署限制。当前稳定版为 [v1.1.0](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0)；下载附件覆盖 Linux / macOS × AMD64 / ARM64，附件存在不代表所有组合均已运行验证。

## 已实测的环境 {#integration-evidence}

| 版本与环境 | 已验证内容 | 范围限制 |
| --- | --- | --- |
| v1.0.2，Ubuntu 24.04 AMD64，单节点 k3s v1.37.4+k3s1，local-path | 开发空间存储审批、PVC 挂载、Service HTTP；同集群 Test → QA → Prod 晋级与冻结写入拒绝 | 详见[原实测教程](./field-test.md)，不代表其他集群发行版或多节点组合 |
| v1.0.2，同一单机环境 | 回环自签名 TLS、备份恢复读取、systemd 重启 | 未验证外部域名证书、高可用或通用跨版本升级 |
| v1.0.2 附件，macOS 打包后传入 Linux AMD64 的 `unshare --net` | 离线安装二进制，SHA-256 一致 | 只验证二进制打包安装；未验证离线 k3s、容器镜像或应用交付 |
| v1.1.0-rc.1，独立 TLS 服务与数据库，单机 k3s / Linux AMD64 | 未许可 Secret / ServiceAccount、缺少显式自动挂载关闭均返回 403，合规部署成功；冻结写入 403、撤销后访问 401；任务头与原生 kubectl 路径可查询 | 只覆盖受控代理及本次测试路径；没有覆盖全部工作负载变体或客户端 |
| v1.1.0-rc.1，同一 k3s 环境 | 临时应用出口可访问 → 启用限制后阻断 → 关闭后恢复；其他空间 NetworkPolicy 对象未变 | 不代表所有 CNI、协议、既有连接或网络目标 |
| v1.1.0-rc.1，同一 k3s 环境 | 2/2 Pod 完整采样与直接 Metrics API 一致；新增待调度 Pod 后覆盖 2/3，实际 CPU/内存为 `null`，移除后恢复；PVC 申请容量 2Gi；按空间负责人归属 | 仅为一次观测窗口，不证明长期趋势或应用数据量 |
| v1.1.0 发布前的申请/审批回归，PostgreSQL 与 MySQL 8.4 隔离数据库 | 两个 Store 共享同一测试库，并发申请、审批与生产提单回归各连续三次通过 | 未验证全平台外部数据库运行、任务审计持久化、备份恢复、升级或高可用；该轮 PostgreSQL 版本未记录 |

历史 RC 的测试结果保留其原版本，不作为新增的 v1.1.0 正式版升级测试。一次 RC 实例更新后，旧任务时间线仍可查询；该结果不足以建立跨版本升级支持矩阵。

## 部署限制

- **集群与存储**：初始化面向 Linux、systemd 和 k3s；macOS 接入已有集群。部署前核对 Kubernetes RBAC、StorageClass 和目标节点镜像架构。源码的 client-go 版本不是 Kubernetes 支持矩阵。
- **网关**：初始化使用 Gateway API v1.2.1 实验版 CRD 与 Envoy Gateway v1.2.6。已有 CRD 会复用，缺少所需 served 版本时停止并列出缺项；管理员补齐前应核对控制器兼容性。清单下载成功不代表镜像可拉取或路由已可用。
- **网络**：出口限制依赖 CNI 执行 NetworkPolicy；其他策略的允许规则会叠加。仅看到策略已提交，无法确认实际网络隔离。
- **数据库与多进程**：默认 SQLite；PostgreSQL / MySQL 可通过 `--db-driver` 选择。SQLite 文件锁要求同一本地数据库文件，不适用于独立副本或网络文件系统。外部数据库连接锁不提供 Kubernetes 与数据库之间的原子事务。
- **插件**：插件 v0.1.0 独立于平台版本。`local-registry` 包声明 Zot v2.1.2 的 linux-amd64 镜像，ARM64 节点需另行确认；Kaniko、网关、仓库和通知分别需要可用的镜像、存储或网络。见[插件指南](./plugins.md)。
- **客户端**：CLI 优先与服务端使用相同版本。MCP 客户端需实际检查工具发现、空间权限和申请轮询；浏览器版本与跨版本 CLI 尚无实测矩阵。本站体验页只模拟流程。

## HTTPS 与已有集群接入 {#in-development}

v1.1.0 新签发的 HTTPS kubeconfig 默认验证系统证书；原生自签名部署可嵌入公开证书。外部 CA 使用 `--access-pack-ca /path/public-ca.pem`，可信反代使用 `--access-pack-ca system`。证书 SAN 必须覆盖 `--public-url` 的主机名。

CLI 登录可用 `--ca-file /path/public-ca.pem` 指定公开 CA；MCP / OpenAPI 客户端需各自配置信任。更改公开地址不会自动更新既有证书 SAN，也不会改写旧接入包；请配置匹配证书并重新签发。配置步骤见[AI 接入](./ai-workflow.md)。

已有集群可先用 `serve` 接入、用 `doctor` 检查，再决定是否安装网关，不必重跑集群初始化。

## 升级与数据恢复

升级前备份平台数据库和对应加密材料，并在隔离恢复副本中启动目标版本。检查登录、空间授权、申请审批、路由、发布和审计后，再安排正式切换。SQLite 的自动迁移前备份仅覆盖特定路径，不能代替人工备份；PostgreSQL / MySQL 使用各自的备份工具。

需要回退时，停止写入并保留失败现场，恢复升级前数据库及匹配加密材料，再用对应旧二进制启动。不要直接用旧二进制打开升级后的数据库。应用数据库、PVC 数据和镜像单独备份与恢复；平台元数据备份不包含这些内容。

[升级步骤](./changelog.md#升级与恢复) · [应用回滚范围](./releases.md#回滚能恢复什么) · [快速开始](./quickstart.md)

<!-- Preserve existing section links. -->
<span id="平台与依赖"></span>
<span id="插件独立版本"></span>
<span id="cli、mcp-与浏览器客户端"></span>
<span id="升级风险与数据恢复"></span>
<span id="场景验证"></span>
<span id="v1-1-0-验收边界-正式版"></span>
<span id="round-3-资源验证边界"></span>
