# 兼容性与升级

**核对日期：2026-12-18。** “发布附件”表示文件存在，“源码依赖”表示构建声明，“未验证”表示没有本页可引用的组合实测。三者不能互相替代。先看[版本更新日志](./changelog.md)，再为目标环境选择版本。

## 平台与依赖

| 项目 | 可核对的范围 | 安装前要做什么 |
| --- | --- | --- |
| 控制平面二进制 | v1.0.1 / v1.0.2 与候选版 v1.1.0-rc.1 发布 Linux、macOS × AMD64、ARM64；未列 Windows 附件 | 匹配 OS 与 CPU，校验 SHA-256。Linux AMD64 的开发空间流程已有[实测](./field-test.md)；其余平台运行待验证。 |
| 集群初始化 | init-cluster 面向 Linux、systemd 与 k3s | macOS 使用已有集群。主机需满足 k3s 条件；安装器并不证明所有发行版兼容。 |
| Kubernetes | v1.0.2 源码依赖 k8s.io/api 和 client-go v0.32.2 | 这不是集群支持版本矩阵。目标 Kubernetes 版本、RBAC、存储类与 CRD 组合均需验证。 |
| Gateway API / Envoy Gateway | 插件 0.1.0 引用 Gateway API v1.2.1 实验版 CRD、Envoy Gateway v1.2.6 | 核对现有 CRD、控制器与默认 Gateway；先验证 HTTP/TCP 路由，避免覆盖已有安装。 |
| 数据库 | SQLite 默认；源码支持 PostgreSQL / MySQL | 下方有隔离库并发回归结果，尚无全平台外部数据库版本支持矩阵。验证连接、迁移、备份与恢复；SQLite 恢复须带匹配加密材料。 |
| 源码构建 | go.mod 为 Go 1.26.0；当前开发 CI 通过 go-version-file 读取 go.mod，Node 为 22；Helm 库 v3.17.1 | 核对实际工具链与构建日志，不能把工作流声明视为构建通过。预编译二进制使用者无需本机 Go/Node。 |

## 插件独立版本

插件仓库 v0.1.0 已发布五个 0.1.0 包与 index.json；平台 1.0.2 不意味着插件版本也为 1.0.2。包声明使用 `kubeberth.io/v1alpha1`，没有可据此承诺全部平台版本兼容的实测矩阵。

| 插件 | 依赖与限制 |
| --- | --- |
| envoy-gateway | CRD、控制器及镜像必须可达；包本身不包含全部离线依赖。 |
| local-registry | Zot v2.1.2，声明的镜像为 linux-amd64；ARM64 节点兼容性不能从平台 ARM64 二进制推导。需要存储类与 PVC。 |
| kaniko-builder | Kaniko v1.23.2；还需 Git、基础镜像、目标镜像仓及正确权限。目标架构需单独验证。 |
| im-notifier | 需可达的通知渠道；离线导入表单不等于已配置通知。 |
| helm-delivery | 内置能力入口；Chart 不包含镜像、PVC 数据或外部 Secret 值。需在交付环境验证。 |

参照[插件安装与验证](./plugins.md)核对包的 SHA-256、镜像清单、目标架构与已有组件。镜像源地址可变化，先检查可达性。

## CLI、MCP 与浏览器客户端

CLI 与服务端优先使用相同发行版本；跨版本行为尚未形成实测矩阵。Cursor、Claude Code 等 MCP 客户端和 OpenAPI 调用需验证实际工具发现、空间权限、申请状态轮询与错误处理，工具数量不代表客户端完整兼容。v1.1.0-rc.1 CLI/MCP/OpenAPI 功能以正式发行说明为准。

控制台浏览器版本矩阵尚未验证。本站浏览器体验只演示本地交互，不能用于确认真实控制台、MCP 客户端或集群兼容性。

## 升级风险与数据恢复

先在恢复副本验证再升级；不要直接用旧二进制打开升级后的数据。SQLite 自动备份只覆盖特定迁移路径，既不覆盖外部数据库，也不替代恢复演练。平台数据库、对应加密材料、集群应用数据和镜像分别准备备份与保留策略。

恢复顺序：停止平台写入并保留当前现场 → 恢复匹配版本的数据库和加密材料 → 启动匹配二进制 → 检查登录、空间授权、审批及审计 → 单独恢复和验证业务数据库/PVC 数据。恢复耗时与数据损失窗口尚无实测，不能承诺 RTO/RPO。

[平台升级步骤](./changelog.md#升级与恢复) · [应用发布回滚边界](./releases.md#回滚能恢复什么) · [快速开始](./quickstart.md)

## 场景验证

| 验证范围 | 状态 |
| --- | --- |
| 官网示例交付流程 | 浏览器内模拟，不连接集群 |
| v1.0.2 / Ubuntu 24.04 AMD64 / 单节点 k3s v1.37.4+k3s1 / local-path | [已实测开发空间存储审批、挂载和 Service HTTP](./field-test.md) |
| 同集群 Test → QA → Prod 命名空间晋级、冻结拒绝写入 | [已实测](./field-test.md) |
| 单机回环自签名 TLS、备份恢复读取、systemd 重启 | [已实测](./field-test.md)；外部域名证书、高可用与跨版本升级待验证 |

## 候选版：接入证书与审批历史 {#in-development}

以下改进已随 v1.1.0-rc.1 候选版发布，不包含在稳定版 v1.0.2 中。采用前请核对实际版本与 `--help`：

- 新 HTTPS kubeconfig 默认使用系统证书验证。`--tls-self-signed` 可嵌入原生公开证书，`--public-url` 必须匹配证书 SAN。
- `--access-pack-ca /path/public-ca.pem` 可指定外部公开 CA；可信反代证书与原生自签名并存时，可使用 `--access-pack-ca system` 避免自动嵌入原生证书。仅接收公开 PEM，不使用私钥文件。
- 内置 CA 只作用于 kubectl；MCP/OpenAPI 客户端需另行配置信任。旧接入包不会自动更新，需重新签发。HTTP 兼容仍保留，但可能明文传输访问凭据和 URL，请优先 HTTPS。
- 审批历史增加申请人、空间、申请时间、审核人、审核时间、批准/拒绝及已有资源结果。相关审计按同一 SpaceID 最近 200 条记录升序展示，没有申请关联 ID，不能认定某条操作由该审批触发。

v1.1.0-rc.1 CLI `login --ca-file /path/to/public-ca.pem` 仅为本次登录信任指定公开 CA，仍检查证书 SAN。通过可信独立渠道获取 CA。已有原生证书不会因更改 `--public-url` 自动更新 SAN，需配置匹配证书并重签接入包。

HTTP 兼容模式仅限本机回环体验：接入 URL 的路径可能携带授权信息。不要打印、截图、分享或记录完整接入 URL，也不要将其粘贴到对话中；团队与远程接入使用 HTTPS。

[实测教程：存储申请到一次 HTTP 响应](./field-test.md)

v1.1.0-rc.1 的集群初始化会复用完整的现有 Gateway API CRD；发现缺失的 served 版本时停止并列出缺项，由管理员核查后补齐，不自动覆盖已有 CRD。安装 Envoy 控制器时过滤清单夹带的 CRD。此检查不等于已验证控制器兼容性。已有集群可先 `serve`、`doctor` 并接入，Gateway 可选组件后续处理。

## v1.1.0-rc.1 验收边界（候选版）

Secret 引用、ServiceAccount、出口网络、任务关联、资源用量与闲置排查与并发场景见[管控范围清单](./control-scope.md)。网络策略下发与 CNI 实际执行分开验证，缺少指标不能判为闲置。已有 CRD 与控制器需单独核对兼容性。候选版源码与发行附件已发布，有限范围实测不据此扩展完整集群或数据库支持矩阵。

## 有边界的集成证据 {#integration-evidence}

2026-12-18 集成统筹提供：

- **已发布 v1.0.2 二进制 + 当前打包脚本**：macOS 使用 `scripts/package-offline.sh` 从官方源打包，传输后在 Linux amd64 的 `unshare --net` 环境离线安装，二进制 SHA 一致。不验证 macOS 二进制运行、RC 附件、集群引导或离线镜像。
- **开发版申请/审批持久化**：PostgreSQL、MySQL 8.4 隔离库各以双 Store 实例运行并发回归，每种后端连续三次通过。PostgreSQL 具体版本未提供。不等于全平台外部库上线、任务审计集成、备份恢复、升级或高可用验证。
- **原有实测**：[v1.0.2 教程](./field-test.md)保留原环境与版本边界。[有限范围 RC 补验](./control-scope.md#rc-cluster-check)另行记录；[Round-3 资源检查](./control-scope.md#resource-round3)也已记录；v1.1.0-rc.1 已确认为候选发布，稳定版仍为 v1.0.2。

参照[管控清单](./control-scope.md#integration-evidence)。稳定版 `latest` 不选择 RC；换用新安装器不等于修复已安装的旧二进制。

## Round-3 资源验证边界

真实 k3s / Linux AMD64 的独立 v1.1.0-rc.1 服务中，完整 2/2 Pod 采样与直接 Metrics API 一致；新增待调度 Pod 后覆盖 2/3、实际 CPU/内存未知（`null`），移除后恢复。PVC 核对的是 2Gi 申请容量和空间负责人归属，不是应用数据量。本次 RC 实例升级后旧任务时间线仍可查询。详见[精确观测与限制](./control-scope.md#resource-round3)，不据此扩展 OS/集群/数据库支持矩阵；候选版发布状态已另行核实。
