# 兼容性与部署检查

**v0.1.1** 为当前补丁版（已有 Ubuntu 24.04 AMD64 空白主机国内源安装记录，参见[实测记录](./field-test.md#v0-1-1)；`v0.1.0` 历史实测记录原样保留）。建议先在独立开发集群中试用，CLI 与服务端使用同一版本，安装前校验文件摘要。

- **v0.1.1 安装反馈补丁要点**：`doctor` 改为只读诊断（不再静默创建空库/迁移），分开报告 CRD 存在性与控制器支持，支持探测 `TCPRoute` `v1`/`v1alpha2`；`init-cluster` 使用动态步骤编号，默认不强制安装网关并保持回环监听与 SSH 隧道引导。

## 实测环境 {#integration-evidence}

> **v0.1.0 网关、仓库连接与源码构建实测边界**（依据本地隔离验收记录）：
> - **Traefik `3.8.3`**：需集群已有 **Gateway API `1.7` Standard**（缺少时在写入前拒绝，不自动改写或删策略）。已在隔离 ARM64 K3s 集群完成安装、蓝绿切流、撤销/恢复及断网冷启动验证。
> - **Envoy Gateway `1.10.1`**：走配套 **Gateway API `1.6.1`**（及 Envoy `1.40.2`）；若集群已存在 `1.7.1`，会在写入前停止，**禁止降级 CRD 或删除策略**。已在隔离 ARM64 K3s 集群完成空白安装、路由切换与 ServiceLB 地址验证。
> - **双架构离线范围**：目前**仅网关相关镜像**完成了 AMD64/ARM64 内容校验与 containerd 试导入（AMD64 尚未做实机运行验证）。离线包不包含 Git、Zot、构建器或语言依赖镜像。
> - **`init-cluster` 默认行为**：默认不自动安装网关或绑定公网，需按需显式勾选。
> - **仓库连接与源码构建边界**：仅支持登记**已有 HTTPS Git** 仓库（无托管 Git；**登记地址不等于授权、托管或自动拉取**）。已在隔离 ARM64 K3s 验证「项目绑定 HTTPS Git `release/v2` → 成员 Skill → 省略 `gitUrl`/`gitRef` 的集群 Kaniko 构建 → 临时 `registry:2` → 摘要部署、Pod 日志与 HTTP 响应」，另验证鉴权仓库拉取凭据 Secret 与默认 `ServiceAccount` 关联（**仅验证配置**）。**内置 Zot、私有 Git 登录与语言依赖下载仍未验证**，不承诺通用离线构建；内置 Zot 镜像目前仅支持 AMD64，需节点可解析并拉取。
> - **历史多集群 Zot 记录保护**：卸载内置 Zot 且勾选 `cleanupK8s=true` 时，若存在无法唯一归属集群的历史记录，平台会保守保护并返回 `409 Conflict`，管理员确认无空间/模板引用后再于 **平台设置 → 仓库连接 → 镜像仓库** 显式清理。
> - **国内渠道状态**：[CNB 国内 `v0.1.0`](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0) 与 [GitHub Release `v0.1.0`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) 的**平台 6 个发行附件**已通过逐字节一致性核验及 macOS ARM64 国内实装验证（中文首页默认国内在线，英文首页默认国际在线）；此验证仅覆盖平台本体，不包含业务容器镜像、构建器或语言依赖包。

[Beta 3 实机验证](./field-test.md#beta-3) · 2026 年 12 月 20 日在 macOS ARM64 上使用 **v0.1.0-beta.3** 候选包、SQLite 和隔离的单节点 k3s，完成首次部署、从 Beta 1 升级、备份恢复、服务验证和配置恢复。

2026 年 12 月 19 日的[实机验证记录](./field-test.md#beta-1)使用 **v0.1.0-beta.1**，覆盖 Ubuntu 24.04、Linux AMD64、SQLite 和单节点 k3s。验证了空库启动、接入包、MCP 环境查询、存储申请、应用 HTTP 响应、测试验收、生产审批及人工调整副本和重启。这些结果仅适用于当次测试的版本和环境。

发行包提供 Linux、macOS 的 AMD64 和 ARM64 二进制文件。构建和摘要校验不能证明所有平台都已运行验证。外部数据库、高可用、数据迁移及业务数据恢复需要在使用方环境单独验证。

## 部署限制

- **集群与存储**：初始化面向 Linux、systemd 和 k3s；macOS 接入已有集群。部署前核对 Kubernetes RBAC、StorageClass 和目标节点镜像架构。源码的 client-go 版本不是 Kubernetes 支持矩阵。
- **网关**：初始化使用 Gateway API v1.2.1 实验版 CRD 与 Envoy Gateway v1.2.6。已有 CRD 会复用，缺少所需 served 版本时停止并列出缺项；管理员补齐前应核对控制器兼容性。清单下载成功不代表镜像可拉取或路由已可用。
- **网络**：出口限制依赖 CNI 执行 NetworkPolicy；其他策略的允许规则会叠加。仅看到策略已提交，无法确认实际网络隔离。
- **数据库与多进程**：默认 SQLite；PostgreSQL / MySQL 可通过 `--db-driver` 选择。SQLite 文件锁要求同一本地数据库文件，不适用于独立副本或网络文件系统。外部数据库连接锁不提供 Kubernetes 与数据库之间的原子事务。
- **插件**：插件 v0.1.0 独立于平台版本。`local-registry` 包声明 Zot v2.1.2 的 linux-amd64 镜像，ARM64 节点需另行确认；Kaniko、网关、仓库和通知分别需要可用的镜像、存储或网络。见[插件指南](./plugins.md)。
- **客户端**：CLI 优先与服务端使用相同版本。用实际的 MCP 客户端检查工具发现、授权成员、空间权限和申请轮询。浏览器版本与跨版本 CLI 尚无实测矩阵。体验页将实机录像与浏览器交互示例分开展示。

## HTTPS 与已有集群接入 {#in-development}

新签发的 HTTPS kubeconfig 默认验证系统证书；原生自签名部署可嵌入公开证书。外部 CA 使用 `--access-pack-ca /path/public-ca.pem`，可信反代使用 `--access-pack-ca system`。证书 SAN 必须覆盖 `--public-url` 的主机名。

CLI 登录可用 `--ca-file /path/public-ca.pem` 指定公开 CA；MCP / OpenAPI 客户端需各自配置信任。更改公开地址不会自动更新既有证书 SAN，也不会改写旧接入包；请配置匹配证书并重新签发。配置步骤见[AI 接入](./ai-workflow.md)。

已有集群可先用 `serve` 接入、用 `doctor` 检查，再决定是否安装网关，不必重跑集群初始化。

## 升级与数据恢复

升级前备份平台数据库和对应加密材料，并在隔离恢复副本中启动目标版本。检查登录、空间授权、申请审批、路由、发布和审计后，再安排正式切换。SQLite 的自动迁移前备份仅覆盖特定路径，不能代替人工备份；PostgreSQL / MySQL 使用各自的备份工具。

需要回退时，停止写入并保留失败现场，恢复升级前数据库及匹配加密材料，再用对应旧二进制启动。不要直接用旧二进制打开升级后的数据库。应用数据库、PVC 数据和镜像单独备份与恢复；平台元数据备份不包含这些内容。

[升级步骤](./changelog.md#升级与恢复) · [应用回滚范围](./releases.md#回滚能恢复什么) · [快速开始](./quickstart.md)


<span id="平台与依赖"></span>
<span id="插件独立版本"></span>
<span id="cli、mcp-与浏览器客户端"></span>
<span id="升级风险与数据恢复"></span>
<span id="场景验证"></span>
<span id="round-3-资源验证边界"></span>
