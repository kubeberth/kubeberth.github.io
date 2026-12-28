# 版本说明

## v0.1.1 {#v0-1-1}

[GitHub 补丁版 `v0.1.1`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.1) · [CNB 国内镜像 `v0.1.1`](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.1) · 安装脚本固定 SHA256：`a2b34a1dcea1dc982fea0078e09a1c9391059740c74ca6f1973b74645a21b253`。用户已按[空白主机指南](./quickstart.md#empty-host)完成 Ubuntu 24.04 AMD64 国内源安装，参见[实测记录](./field-test.md#v0-1-1)（此前 `v0.1.0` 演示视频、图注与实测记录保持不变）。

- **只读诊断（`doctor`）**：`v0.1.1` 修正为只读检查（不静默新建空库或执行迁移）；文档继续保留 `test -f && test -s` 保护路径以兼容旧版 `v0.1.0`。
- **Gateway API 与 `TCPRoute` 探测改进**：支持 `TCPRoute` 的 `v1`/`v1alpha2` 探测，并将 CRD 存在性与控制器支持分开报告；默认不强制安装任何网关。
- **K3s 回环监听与步骤动态编号**：`init-cluster` 引导步骤采用动态编号，明确回环 `127.0.0.1:8080` 监听、`--public-host` 仅通告地址，以及本机 SSH 端口隧道（`18080 → 8080`）访问方式。

## v0.1.0 {#v0-1-0}

[GitHub 稳定版 `v0.1.0`](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0) · [CNB 国内镜像 `v0.1.0`](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0) · 安装脚本固定 SHA256：`99a83d9826835977de444674f32d6bc66bc0fdfcfeb57dc1176b1d0478f31733`。CNB 发行仅包含平台的 6 个附件，已通过与 GitHub 的逐字节一致性核验及 macOS ARM64 国内实装验证（中文首页默认国内在线，英文首页默认国际在线）。

- **平台设置 → 仓库连接（代码归团队、绑定归空间）**：沿用 `#/pools/registries` 拆分 **镜像仓库** 与 **源码仓库**（`?section=source`），仅登记无凭据 HTTPS Git 地址（不托管、不授权、不自动拉取）。绑定仓库后，显式或自动生成的目标镜像须位于空间所选仓库与目录前缀下；同仓库省略分支继承项目分支，显式换仓库默认 `main`（并显式传 `#refs/heads/<branch>`）。切换匿名仓库、解绑或修改仓库地址会清空旧 `registrySecret` 关联（不删集群 Secret）；删除被引用仓库/团队及 Zot 卸载（`cleanupK8s=true`）返回 `409`，不存在的 `registryId` 返回 `404` 且零集群写入。
- **Gateway API 入口与兼容保护**：Traefik `3.8.3` 需集群已有 **Gateway API `1.7`** Standard；Envoy Gateway `1.10.1` 走配套 **Gateway API `1.6.1`**，遇到更高版本或已有策略时在写入前停止，不降级 CRD、不删除策略；多网关类未明确选择时不自动猜测。默认不自动安装网关或绑定公网，需按需显式勾选。
- **已实测范围与限制**：在隔离 ARM64 K3s 集群通过「项目绑定 HTTPS Git `release/v2` → 成员 Skill → 省略 `gitUrl`/`gitRef` 的集群 Kaniko 构建 → 临时 `registry:2` → 摘要部署、Pod 日志与 HTTP 响应（0 Ingress）」链路，另验证鉴权仓库拉取凭据 Secret 与默认 `ServiceAccount` 关联（**仅验证配置，未验证鉴权仓库实际拉取**）。**内置 Zot、私有 Git 登录、语言依赖下载及通用离线构建仍未验证**；仅网关镜像完成 AMD64/ARM64 内容校验与试导入（ARM64 K3s 运行已验，AMD64 实机待验）。

## v0.1.0-beta.6 {#beta-6}

[GitHub 公开测试版](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.6) · 2026-12-27

- **生产发布状态机收敛**：`AppRelease.prodStatus` 新增 `deploying`（已下发、等待副本就绪）中间态，并配套 `prodStatusReason`、`prodDeployStartedAt` 与 `prodIsRollback`；仅在全部目标副本真实就绪（或纯配置变更）时转为 `deployed`，触发 `ReplicaSet` `FailedCreate`/配额拦截、容器异常或超过默认 `3m` 超时自动收敛为 `failed`。部署中或回滚失败期间保留原 `deployed` 线上版本。
- **配额预检与超额拦截（`quotaCheck`）**：生产发布差异预览与审批弹窗前置展示目标空间配额校验结果（超额维度、需要/上限及解决建议）、滚动升级 `maxSurge` 峰值风险提示与实时核对失败说明；明确超额（`allowed: false`）时前端阻断提交/批准（保留取消与驳回），后端统一返回 `409 Conflict`。
- **审批执行与并发保护**：批准生产发布进入滚动期间，审批单状态置为 `executing`，完成后收敛为 `approved` 或 `failed`；同一通道存在 `deploying` 版本期间阻止重复上线、回滚与手动生产变更（`409 Conflict`）。
- **信息架构与操作路径对齐**：网关与 Zot 归属 **集群管理 → 集群组件**，共享镜像仓库与可选扩展归属 **平台设置**，仓库绑定与源码构建归属 **项目空间**，审批通知归属 **审批中心**；不再引导用户在旧版插件中心查找内置功能。
- **交互与移动端一致性**：优化发布列表长通道名截断、375px 移动端单挂载响应式卡片、列表版本数与 `releaseLimit=0` 摘要回退、以及滚动监控中的配额创建受阻提示。

## [v0.1.0-beta.5](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.5) {#beta-5}

## [v0.1.0-beta.4](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.4) {#beta-4}

## v0.1.0-beta.3 {#beta-3}

**0.1 Beta 3** · 2026 年 12 月 22 日

建议在隔离集群试用。下载时选择 `v0.1.0-beta.3` 标签，按[国内安装与离线准备](./china-install.md)校验脚本与目标平台的二进制文件。

[GitHub 发布页](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.3) · [CNB 发布列表](https://cnb.cool/kubeberth/releases/-/releases)（Beta 3 镜像待同步） · [首次部署指南](./first-deployment.md)

- **Route A 信息架构与新手体验重构**：控制台统一收口为「工作区」（工作台、项目空间、版本发布、生产应用、审批中心）与「平台与基础设施」（团队与权限、集群管理、资源管理、插件中心、操作审计）；普通开发者统一走「我的开发环境」领取空间并获取两步式 AI 接入包（`① 复制 MCP 配置` → `② 复制 AI 启动提示词`）。
- **简化集群「策略与访问设置」**：明确默认支持本地 `port-forward` 免审自测、开发预览路由限时放行、小额存储配额内自动审批，非开发与高危变更强制人工审批；并区分「签发成员授权」与「我的开发环境」。
- **内置离线集群组件 & 解耦插件中心**：`envoy-gateway v0.1.1` 与 `local-registry v0.1.0` 已内置离线部署清单，前往「集群管理 → 集群组件」安装，免去运行时直连 GitHub；全新「插件中心」支持订阅去中心化 Helm 源与上传本地 `.tgz` 插件包，顶部操作栏在桌面端整齐对齐。
- **细节与中文默认值完善**：默认团队与 `SKILL.md` 本地化中文说明完善；弹窗支持 `Escape` 关闭；空间菜单在切换与点击外部时自动收起；空空间资源治理提示去重。
- **真实 k3s 全链路验证通过**：完成 Envoy Gateway 引导、MCP/受控 `kubectl` 部署、`port-forward` HTTP 200、4 项 403 护栏拦截、密钥保险箱盲引用、红灯大额存储审批与真实 PVC、黄灯临时 `HTTPRoute`、三环境发布（固定 SHA-256 摘要）、生产锁、安全配置恢复（不动 PVC）与任务级审计闭环验证。详见[实机验证记录](./field-test.md#beta-3)。

## v0.1.0-beta.2 {#beta-2}

**0.1 Beta 2** · 2026 年 12 月 20 日

建议在隔离集群试用。下载时选择 `v0.1.0-beta.2` 标签，按[国内安装与离线准备](./china-install.md)校验脚本与目标平台的二进制文件。

[GitHub 发布页](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.2) · [CNB 发布页](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0-beta.2) · [首次部署指南](./first-deployment.md)

- **接入授权**显示到期状态。成员可在授权到期前[续期并更换接入包](./ai-workflow.md#renew-access)。到期后请管理员[重新签发](./admin-handbook.md#access-grants)。续期或轮换成功后，旧接入包失效。
- **操作审计**可查询 [MCP 工具调用](./ai-workflow.md#mcp-audit)。写入工具先记录开始事件。若缺少执行结果，先核对原申请或构建记录，再决定是否重试。
- **版本发布**在[确认测试验收](./releases.md#test-checks)时复核测试目标、工作负载和适用的 Service 后端。缺少部署记录的版本需重新部署到测试环境后再验收。
- **生产应用**展示[服务后端与人工验证记录](./production.md#service-checks)。管理员或运维实际访问应用后可登记结果。服务或后端发生变化时需重新验证。
- **安装器**可在有写入权限的父目录下创建个人安装目录，无需提升权限。详见[实机验证记录](./field-test.md#beta-2)。

## v0.1.0-beta.1

**0.1 测试版** · 2026 年 12 月 19 日

这是 KubeBerth 的首个公开测试版。建议在独立的开发集群试用。当前没有正式版。

[GitHub 下载](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0-beta.1) · [国内下载](https://cnb.cool/kubeberth/releases/-/releases/tag/v0.1.0-beta.1) · [首次部署指南](./first-deployment.md)

### 可以体验什么

- 给 Agent 提供限定空间和操作权限的接入包。通过 MCP 核对权限，用授权的 kubectl 部署应用。遇到需要审批的资源，按提示提交申请并查询结果。
- 初次进入工作台，管理员按步骤接入开发集群、设置模板和邀请成员。已有应用时，沿开发、测试、生产查看交付记录，直接定位待办和拦截原因。
- 发布版本按行对照测试验收与生产审批。生产应用页展示就绪副本、最近发布和保护依据。管理员与运维可预览变更并填写原因，团队负责人可以发起申请。
- 在资源管理中核对申请量、实际采样和覆盖率。操作审计可以区分同名服务和工作负载。

### 下载与校验

Beta 1 随附的安装脚本默认固定到 `v0.1.0-beta.1`。请使用具体标签，避开仅为稳定版提供的 `latest` 入口。发行附件包含 Linux 和 macOS 的 AMD64、ARM64 二进制文件，以及 `install.sh` 和 `sha256sums.txt`。

通过 [国内安装与离线准备](./china-install.md) 核对脚本和二进制。插件包独立编号，业务应用的发布版本也由团队自行选择。

## 测试边界

[Beta 1 实机验证记录](./field-test.md#beta-1)列出了该版本覆盖的环境与结果。平台仅处理经受控入口发出的请求，独立集群凭据仍需隔离。生产发布成功后，还应验证业务响应。

## 升级与恢复

测试阶段的配置和数据格式可能调整。请先在隔离环境验证备份与恢复。空间快照只覆盖部分 Kubernetes 配置，业务数据库和卷数据需分别备份。查看[兼容性与部署检查](./compatibility.md)和[生产应用手册](./production.md)。
