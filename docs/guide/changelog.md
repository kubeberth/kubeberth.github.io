# 版本说明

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
