# 选择、安装和验证插件

先确认集群里已有的服务。用 `init-cluster` 安装过 Envoy Gateway 的团队可以直接[配置默认网关](./admin-handbook.md)。已有共享镜像仓库时，在 **平台设置 → 镜像仓库** 添加即可，再绑定到对应 **项目空间**。

## 按组件归属选择

不要在旧版「插件中心」入口查找内置构建、通知或网关功能。beta.6已按职责拆分为以下固定入口：

| 需求 | 归属入口 | 如何验证 |
| --- | --- | --- |
| 为应用提供 HTTP 或 TCP 路由（`envoy-gateway`） | **集群管理 → 集群组件**（内置离线清单） | 部署后确认 `GatewayClass`（默认 `eg`）就绪，再点击 **初始化默认网关** 并申请测试路由实测访问。 |
| 在集群内部署 Zot 私有镜像仓（`local-registry`） | **集群管理 → 集群组件**（内置离线清单） | 检查存储卷和 Deployment 就绪后，将已登记的镜像仓在 **项目空间** 中绑定使用。 |
| 登记团队共享镜像仓库 | **平台设置 → 镜像仓库** | 添加地址与凭据后，到目标 **项目空间 → 安全与治理 → 护栏与配额** 完成绑定。 |
| 从 Git 源码构建镜像（Kaniko） | **项目空间 → 选择非生产空间 → 工作负载 → 从源码构建** | 在绑定好仓库的非生产空间发起测试构建，确认镜像已推送到目标仓库。 |
| 发送审批通知到飞书、钉钉或企业微信 | **审批中心 → 审批通知渠道** | 添加群机器人 Webhook，点击 **发送测试消息** 核对群内收件结果。 |
| 导出 Helm v3 Chart | **版本发布** 或 **项目空间** | 导出 `.tgz` 包后用 `helm show chart` 与 `helm template` 核对模板与镜像引用。 |
| 可选第三方扩展（自定义页面 / AI 工具） | **平台设置 → 扩展** | 按需订阅插件源或通过 **更多 → 上传离线包 (.tgz)** 安装到目标空间；扩展包版本独立于平台版本。 |

## 集群组件与可选扩展

- **集群级基础组件**（Envoy Gateway、私有镜像仓 Zot）：前往 **集群管理 → 集群组件** 安装。核心清单内置于 KubeBerth 二进制，无需运行时直连 GitHub；若未检测到 `GatewayClass` / `HTTPRoute` CRD，「初始化默认网关」按钮会保持禁用并提示先完成第一步。
- **可选扩展**：前往 **平台设置 → 扩展**，管理员可在 **更多** 中配置插件源，或通过 **更多 → 上传离线包 (.tgz)** 将扩展安装到**目标项目空间**（点击 **立即安装**）。安装前请核对目标空间、参数、依赖镜像及 SHA-256 校验值；历史插件包索引见 [目录索引](/plugins/index.json)（与平台版本独立发布）。

![平台设置中的可选扩展管理界面（beta.6 示例数据）](/media/console/plugins.webp)

*beta.6 示例数据：在「平台设置 → 扩展」查看可选扩展与来源配置；内置网关、镜像仓、源码构建和审批通知均位于各自专属入口。*

### 示例：验证 Zot 镜像仓

官方包使用 AMD64 镜像，默认申请 `20Gi` 持久卷。请先确认节点架构和存储供应条件，保留默认端口 `5000`。用指向目标集群的管理员上下文执行以下只读命令。

```bash
kubectl -n kubeberth-system get pvc kubeberth-registry-data
kubectl -n kubeberth-system rollout status deployment/kubeberth-registry --timeout=2m
kubectl -n kubeberth-system get service kubeberth-registry
```

确认 PVC 状态为 `Bound`、Deployment 发布完成、Service 提供 `5000/TCP`。接着在 **项目空间 → 安全与治理 → 护栏与配额** 绑定仓库，用 `get_space_context` 核对 `defaultRegistry`。卸载时，若要保留镜像数据，请勿勾选删除 PVC。

## 内网和离线导入

1. 在联网主机下载对应的 `.tgz` 和目录索引。以 Zot 为例，运行 `shasum -a 256 local-registry-0.1.0.tgz`，将结果与该插件的 `sha256` 字段逐位比对，再传入内网。
2. 检查下方依赖。控制平面需能读取安装清单，节点需能拉取工作负载使用的镜像。插件包不包含容器镜像。
3. **按归属选择正确的离线安装入口**：
   - **集群级组件**（如 Zot `local-registry-0.1.0.tgz`、`envoy-gateway`）：打开 **集群管理 → 集群组件 → 离线导入 .tgz**，选择 `.tgz` 文件与**目标集群**，按需调整参数后上传安装（不要通过「平台设置 → 扩展」将 Zot 当作普通扩展安装到项目空间）。
   - **可选扩展**（自定义页面 / 空间扩展包）：打开 **平台设置 → 扩展 → 更多 → 上传离线包 (.tgz)**，选择 `.tgz` 文件与**目标项目空间**，确认后点击 **立即安装**。
   之后按上表验证。

::: warning 完全断网前请检查
- **Envoy Gateway** 已内置离线部署清单，无需运行时访问 GitHub 拉取 YAML；但集群节点仍需能拉取或预先导入 `envoyproxy/gateway` 与 `envoyproxy/envoy` 容器镜像。
- **Zot 和 Kaniko** 需要构建 Pod/节点可访问的源站与镜像仓库：源码构建请填写 HTTPS Git 地址（勿使用明文 HTTP 压缩包 URL 作为 Kaniko 上下文），并区分「Job 已创建」与「构建/推送成功」，查看构建状态与日志确认推送结果。
- **审批通知** 请统一从 **审批中心 → 审批通知渠道** 配置并检查网络可达性（不要在扩展上传窗口填写 Webhook）。
:::

## 开发与发布插件

在 [kubeberth/plugins](https://github.com/kubeberth/plugins) 中参考 [声明规范](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md) 和 [Zot 示例](https://github.com/kubeberth/plugins/tree/main/plugins/local-registry)。`plugin.yaml` 的 `installMode` 决定安装方式，`k8s-manifest` 应用清单，`webhook-config` 配置通知，`builtin-capability` 启用内置功能。`displayTier` 和 `uiSlots` 控制入口在插件中心、项目空间或侧栏中的位置。

在插件仓库根目录准备 Python 3 与 PyYAML，将 `KB_PLUGIN_BASE_URL` 设为实际托管插件包的目录 URL，运行打包命令。

```bash
python3 scripts/build-index.py --base-url "${KB_PLUGIN_BASE_URL:?请先设置 KB_PLUGIN_BASE_URL}"
```

脚本会更新仓库根目录的 `index.json`，并生成 `dist/index.json` 和 `dist/*.tgz`。一起发布这些文件，再把插件源指向新索引，确认其中的 `packageUrl` 可由控制平面访问。


[平台版本说明](./changelog.md) · [环境兼容性](./compatibility.md) · [浏览器体验](../experience.md)
