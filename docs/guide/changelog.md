# 版本更新日志

当前稳定版为 **v1.2.0**。本页记录平台版本；[应用发布晋级](./releases.md)管理的是业务应用版本。

## v1.2.0

- 新增[生产应用](./production.md)。查看真实工作负载、诊断和日志。团队负责人可在本团队提单，管理员与运维预览并填写原因后执行滚动重启、副本调整或空间配置恢复。
- 发布目标、明确指定的生产空间和生产集群共同决定保护范围。限制工具直接写入并跳过自动休眠，复核时校验原目标与变更参数。
- 工作台突出待审批、恢复条件与最近操作。资源管理区分申请容量和绑定状态，审计记录关联控制台发起的变更及执行结果。
- 修复 MCP 审批后状态查询、空快照恢复和内置镜像仓库插件自定义服务端口的处理。

升级前核对已有生产目标与授权。旧版未完成的生产发布申请需要驳回并重新提交。先阅读[兼容性与升级](./compatibility.md)。

[下载此版本](https://github.com/kubeberth/kubeberth/releases/tag/v1.2.0) · [与 v1.1.1 对比](https://github.com/kubeberth/kubeberth/compare/v1.1.1...v1.2.0)

## v1.1.1

控制台和 CLI 统一了编程智能体相关品牌与功能名称，引导步骤更清晰。登录与初始化失败时，界面会按所选语言区分连接问题、登录信息错误和服务暂时不可用；切换语言后，提示也会更新。主题名称简化为浅色模式和深色模式。

全新安装从创建首个平台管理员开始；已有管理员的实例显示登录页。首次使用见[快速开始](./quickstart.md)，国内下载可按[CNB 安装指南](./china-install.md)操作。

[完整变更：v1.1.0…v1.1.1](https://github.com/kubeberth/kubeberth/compare/v1.1.0...v1.1.1)

## 选择版本

GitHub 的 `latest` 当前指向 v1.2.0。安装器不指定 `KUBEBERTH_VERSION` 时跟随稳定版；生产部署或复现安装时建议固定版本。国内安装可按[CNB v1.2.0 指南](./china-install.md)操作。

| 版本 | 状态与主要变化 |
| --- | --- |
| [v1.2.0](https://github.com/kubeberth/kubeberth/releases/tag/v1.2.0) | 当前稳定版，新增人工生产管理和变更预览，完善审批与验证 |
| [v1.1.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.1) | 历史稳定版，控制台品牌、引导和错误提示本地化改进；GitHub/CNB 附件可用 |
| [v1.1.0](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0) | 历史稳定版；空间工作负载约束、任务审计、资源治理与接入安全改进 |
| [v1.1.0-rc.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0-rc.1) | 历史预发布版；已有安装应评估切换至稳定版 |
| [v1.0.2](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.2) | 2026-12-17；改进代理日志脱敏、诊断、TCP 地址、空间唤醒、网关端口、PVC 与临时路由处理，扩展 MCP 工具 |
| [v1.0.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.1) | 2026-12-17；增加容器逃逸防护、schema 版本检查、迁移前 SQLite 备份与 backup 命令 |
| v1.0.0、v0.4.0、v0.3.0、v0.2.0 | 历史源码标签；未列出可下载的发行附件 |

## v1.1.0

- **工作负载约束**：按空间启用 Secret 和 ServiceAccount 名称许可清单，可禁止 ServiceAccount 自动挂载。严格规则下使用完整原生工作负载清单，无法可靠检查的补丁等写入需管理员处理。
- **出口网络**：可下发只允许到 `kube-system` DNS 的 NetworkPolicy。需 CNI 支持，启用前检查应用依赖，启用后测试实际连接。
- **任务审计**：代理、OpenAPI 和 MCP 接收显式任务标签；时间线按空间和发起凭据隔离，区分提交、审批与租期届满。
- **资源治理**：分列请求量、实际 CPU/内存、采样覆盖率和 PVC 申请容量；缺失或不完整采样保留未知，闲置线索供人工排查。
- **接入与审批**：改进 HTTPS 证书验证和技能说明，支持 `login --ca-file`、`reset-password --password-stdin`，加强重复申请与并发审批保护。
- **安装与引导**：支持显式下载源、校验与离线打包；`init-cluster` 默认回环监听，已有 Gateway API CRD 先检查后复用。

发行附件包含 Linux/macOS 的 AMD64/ARM64 二进制、`install.sh` 和 `sha256sums.txt`。完整变更见[发行说明](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0)，部署条件见[管控范围](./control-scope.md)，已实测组合见[兼容性](./compatibility.md)。

## 旧版本接入资料

v1.0.2 的只读 OpenAPI 申请检查、HTTPS kubeconfig 证书验证及技能文件中的授权信息存在已确认限制。v1.1.0 提供对应修复，但不会自动改写旧接入包。升级后重新签发，并按[接入资料迁移说明](./ai-workflow.md#skill-safety)处理旧文件；原版本行为见[实测教程](./field-test.md#release-boundaries)。

## 升级与恢复

1. 记录运行版本、数据库类型与路径、启动参数、插件版本和集群依赖。
2. 备份平台数据库及对应加密材料，并验证恢复。SQLite 可用 `kubeberth backup`；PostgreSQL / MySQL 使用各自的备份工具。
3. 在隔离恢复副本启动目标版本，检查登录、空间授权、审批、路由、发布与审计，再安排维护窗口。换数据库类型不会自动迁移原数据。
4. 升级后检查版本与关键操作。需要回退时停止写入，保留失败现场，恢复升级前数据及加密材料，再启动对应旧版本。

schema 保护会拒绝高于二进制支持版本的数据库；不要仅替换旧二进制尝试回退。自动 SQLite 备份仅在特定迁移前尝试，不能替代人工备份。应用数据库、PVC 数据和 Secret 需要单独保护，详见[应用回滚范围](./releases.md#回滚能恢复什么)。

v1.1.0 发布沿用了 RC 的有限范围测试结果，没有新增正式版升级试验；可用测试组合集中记录在[兼容性实测表](./compatibility.md#integration-evidence)。

<!-- Preserve existing section links. -->
<span id="v1-1-0-正式版"></span>
<span id="历史-v1-1-0-rc-1-候选版-2026-12-18"></span>
<span id="已发布版的已知限制"></span>
<span id="集成结果与验证边界"></span>
<span id="rc-集群与资源验收边界"></span>
<span id="发布与验证依据"></span>
