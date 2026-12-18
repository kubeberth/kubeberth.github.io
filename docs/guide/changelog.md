# 版本更新日志

**更新日期：2026-12-18。** 这里记录平台版本；[应用发布晋级](./releases.md)使用的是另一套应用版本。

## 选择版本

| 版本 | 可确认的状态 | 主要变化与选择依据 |
| --- | --- | --- |
| [v1.0.2](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.2) | 2026-12-17 已发布，非预发布 | 修复代理日志脱敏、诊断、TCP 访问地址、空间唤醒、网关端口，以及发布摘要、PVC 与临时路由处理；扩展 MCP 写入工具。当前稳定版；安装前检查下方已知限制。 |
| [v1.0.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.1) | 2026-12-17 已发布，非预发布 | 增加容器逃逸防护、数据库 schema 版本检查、升级前 SQLite 备份和 backup 命令。受 v1.0.2 所修问题影响时应评估升级。 |
| v1.0.0 | 历史 Git 标签；未列出发行附件 | 包含 OAuth2/OIDC、插件卸载、Helm 交付和审计 CSV 等；不据此承诺存在可下载附件。 |
| v0.4.0 / v0.3.0 / v0.2.0 | 历史 Git 标签；未列出发行附件 | 历史开发节点；升级跨度大，先在恢复副本验证。 |
| [v1.1.0-rc.1](https://github.com/kubeberth/kubeberth/releases/tag/v1.1.0-rc.1) | 2026-12-18 已发布为预发布版；稳定版仍为 v1.0.2 | 接入安全、工作负载引用/出口策略、显式任务审计与资源治理，详见[有限范围验收证据](./control-scope.md)及[兼容性](./compatibility.md#in-development)；不代表全平台上线保证。 |

v1.0.2 与 v1.0.1 两个稳定版的附件均包含 Linux/macOS 的 AMD64/ARM64 二进制、`install.sh` 和 `sha256sums.txt`。选择明确版本、匹配架构并校验文件；滚动的 latest 安装源不能用来锁定版本。

## v1.1.0-rc.1 候选版（2026-12-18）

- 既有开发修改涉及接入包 CA 验证、只读申请检查、接入输出安全、审批历史与 Gateway 初始化检查；最终行为仍须核对测试和发行附件。
- 工作负载 Secret/ServiceAccount/网络策略、显式任务关联、资源用量与闲置排查及并发验收统一进入[验证清单](./control-scope.md)，列入清单不代表已经完成。
- [实测教程](./field-test.md)保留原来的环境和版本边界，不作为 rc.1 验收报告。国内网络安装见[专项指南](./china-install.md)。

## 已发布版的已知限制

v1.0.2 的只读 OpenAPI 申请检查、HTTPS kubeconfig 证书验证和技能说明中的授权信息存在已确认限制；相关修复已随 v1.1.0-rc.1 候选版发布，稳定版 v1.0.2 不因此改变。不要把开发版验证视为已发布附件的能力。[查看具体风险与实测版本边界](./field-test.md#release-boundaries)。

## 集成结果与验证边界

集成统筹已提供：macOS 官方源打包 v1.0.2 后，在 Linux amd64 `unshare --net` 中离线安装且 SHA 一致；PostgreSQL/MySQL 8.4 隔离库的双 Store 申请/审批并发回归各连续三次通过。两类结果各有版本与环境边界，不代表全平台外部库上线或下方有限范围之外的 RC 集群验收。[查看证据与限制](./compatibility.md#integration-evidence)。

当前安装器默认选择稳定版 `latest`，RC 仍需显式指定。v1.0.2 原版 HTTP 接入资料及旧技能文件仍属敏感材料；候选版使用占位符的技能说明不会自动改写旧接入包。参照[AI 接入安全说明](./ai-workflow.md#skill-safety)。

## RC 集群与资源验收边界

单机 Linux amd64 的隔离 TLS 实例与独立数据库已完成 k3s 出口允许 → 限制 → 恢复、工作负载 Secret/ServiceAccount/显式自动挂载负向检查（403）及合规部署、任务头与原生 kubectl 路径查询、驳回和复用独立留痕、冻结写入拒绝（403）与撤销后访问拒绝（401）。其他空间网络策略对象未变，既有服务未受影响。详见[有限范围 RC 证据](./control-scope.md#rc-cluster-check)。

最新资源接口字段已按当前源码与有限范围 [Round-3 资源检查](./control-scope.md#resource-round3)对齐。资源治理保留团队/空间/负责人视图、真实 CPU/内存采样与请求量/限制分列、PVC 申请容量和闲置排查。候选版发布状态已另行核实，以上实测范围不因此扩大。

## 升级与恢复

1. 记录正在运行的版本、数据库类型与路径、启动参数、插件版本和集群依赖。阅读[兼容性与升级](./compatibility.md)。
2. 升级前手动备份并验证恢复。SQLite 可参考 `kubeberth backup --help`，归档应与数据库对应的加密材料一起离线保管；外部 PostgreSQL/MySQL 使用数据库自己的备份流程。不要将归档或敏感配置上传到文档或对话。
3. 在隔离的恢复副本启动目标版本，检查登录、空间授权、审批、路由、发布和审计。再次确认插件与镜像架构，再安排维护窗口。
4. 升级后确认版本、存储访问和关键业务操作。若需退回，停服务、保留失败现场，恢复升级前数据库及对应加密材料，用匹配的旧二进制启动；先在隔离环境验证。

::: warning 二进制替换不等于数据回退
schema 版本保护会拒绝较新的数据库；旧版本未必有同等保护。自动 SQLite 备份只在符合条件的 schema 迁移前尝试，失败可能只记录日志，不能替代人工备份。应用发布快照也不包含数据库、PVC 数据或 Secret，详见[回滚边界](./releases.md#回滚能恢复什么)。
:::

## 发布与验证依据

| 范围 | 状态 | 依据 |
| --- | --- | --- |
| v1.0.1 / v1.0.2 发行附件 | 已发布 | [GitHub Releases](https://github.com/kubeberth/kubeberth/releases) |
| 五个插件 0.1.0 包 | 已发布 | [插件 v0.1.0](https://github.com/kubeberth/plugins/releases/tag/v0.1.0) |
| Linux/macOS 四平台运行、集群与数据库组合 | 待验证 | 见[兼容性表](./compatibility.md) |
| 构建流程 | 有工作流配置 | [发布工作流](https://github.com/kubeberth/kubeberth/blob/v1.0.2/.github/workflows/release.yml)，实际工具链要求见兼容性页 |

无需环境可先进入[浏览器体验](../experience.md)，了解示例交付流程。
