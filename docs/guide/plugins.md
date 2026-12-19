# 选择、安装和验证插件

先确认集群里已有的服务。用 `init-cluster` 安装过 Envoy Gateway 的团队可以直接[配置默认网关](./admin-handbook.md)。已有镜像仓库时，在 **资源管理 → 镜像仓库 → 接入镜像仓库** 添加即可。

## 按需求选择

插件包独立于平台版本发布。下表提供 v0.1.0 插件包的下载链接。安装前请查看[目录索引](/plugins/index.json)中的版本、依赖镜像和 SHA-256 校验值。

| 需求 | 插件包下载 | 如何验证 |
| --- | --- | --- |
| 为应用提供 HTTP 或 TCP 路由 | <a href="/plugins/envoy-gateway-0.1.0.tgz" download>envoy-gateway</a> | 在 **插件中心 → 原始探测结果** 检查 `GatewayClass`（默认 `eg`）。确认控制器就绪后，选择适配器并点击 **初始化默认网关**，再申请并访问一条测试路由。 |
| 在集群内部署 Zot 镜像仓 | <a href="/plugins/local-registry-0.1.0.tgz" download>local-registry</a> | 检查下方存储卷和 Deployment，再将已登记的镜像仓绑定到项目空间。 |
| 从 Git 源码构建镜像 | <a href="/plugins/kaniko-builder-0.1.0.tgz" download>kaniko-builder</a> | 在 **项目空间 → 源码构建** 运行测试构建，确认镜像已推送到绑定的仓库。 |
| 把审批消息发送到飞书、钉钉或企业微信 | <a href="/plugins/im-notifier-0.1.0.tgz" download>im-notifier</a> | 在 **审批中心 → 通知设置** 点击 **发送测试消息**，核对群内收件结果。 |
| 导出 Helm v3 Chart | <a href="/plugins/helm-delivery-0.1.0.tgz" download>helm-delivery</a> | 在扩展能力中打开 Helm 交付，选择已有工作负载的空间并导出 Chart，检查模板与镜像引用。 |

## 在线安装

1. 管理员打开 **插件中心 → 插件市场**。如果列表为空，检查控制平面能否访问 `https://kubeberth.github.io/plugins/index.json`。内网目录可在 **插件源设置** 中指定。
2. 选择 **安装**。已安装的插件可选择 **重装 / 配置**。核对目标集群、参数和镜像源后点击 **确认安装**。启用国内镜像加速时，平台会按包内映射改写匹配的清单镜像地址。
3. 看到 **已安装** 后，按上表验证实际功能。资源清单提交成功后，Pod 仍可能在等待存储卷或拉取镜像。

### 示例：验证 Zot 镜像仓

官方包使用 AMD64 镜像，默认申请 `20Gi` 持久卷。请先确认节点架构和存储供应条件，保留默认端口 `5000`。用指向目标集群的管理员上下文执行以下只读命令。

```bash
kubectl -n kubeberth-system get pvc kubeberth-registry-data
kubectl -n kubeberth-system rollout status deployment/kubeberth-registry --timeout=2m
kubectl -n kubeberth-system get service kubeberth-registry
```

确认 PVC 状态为 `Bound`、Deployment 发布完成、Service 提供 `5000/TCP`。接着在 **项目空间 → 操作限制与配额** 绑定仓库，用 `get_space_context` 核对 `defaultRegistry`。卸载时，若要保留镜像数据，请勿勾选删除 PVC。

## 内网和离线导入

1. 在联网主机下载对应的 `.tgz` 和目录索引。以 Zot 为例，运行 `shasum -a 256 local-registry-0.1.0.tgz`，将结果与该插件的 `sha256` 字段逐位比对，再传入内网。
2. 检查下方依赖。控制平面需能读取安装清单，节点需能拉取工作负载使用的镜像。插件包不包含容器镜像。
3. 打开 **插件中心 → 离线导入 .tgz**，选择文件和目标集群，按需调整存储大小及镜像加速选项，点击 **上传并安装**。之后按表格验证。

::: warning 完全断网前请检查
- **Envoy Gateway** 的官方包仍需从 GitHub 获取 Gateway API v1.2.1 实验版 CRD 与 Envoy Gateway v1.2.6 安装清单。完全断网时，先在内网部署这些依赖并注册 `GatewayClass`，或将清单迁到内网并更新插件声明后重新打包。
- **Zot 和 Kaniko** 需要节点可访问的镜像源。构建还需访问 Git、基础镜像和目标仓库。使用内网镜像时确认最终地址，避免被镜像加速选项再次改写。
- **审批通知** 的安装表单要求填写 Webhook 地址，当前离线上传窗口没有该字段。请从 **审批中心 → 通知设置** 配置并检查网络可达性。
:::

## 开发与发布插件

在 [kubeberth/plugins](https://github.com/kubeberth/plugins) 中参考 [声明规范](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md) 和 [Zot 示例](https://github.com/kubeberth/plugins/tree/main/plugins/local-registry)。`plugin.yaml` 的 `installMode` 决定安装方式，`k8s-manifest` 应用清单，`webhook-config` 配置通知，`builtin-capability` 启用内置功能。`displayTier` 和 `uiSlots` 控制入口在插件中心、项目空间或侧栏中的位置。

在插件仓库根目录准备 Python 3 与 PyYAML，将 `KB_PLUGIN_BASE_URL` 设为实际托管插件包的目录 URL，运行打包命令。

```bash
python3 scripts/build-index.py --base-url "${KB_PLUGIN_BASE_URL:?请先设置 KB_PLUGIN_BASE_URL}"
```

脚本会更新仓库根目录的 `index.json`，并生成 `dist/index.json` 和 `dist/*.tgz`。一起发布这些文件，再把插件源指向新索引，确认其中的 `packageUrl` 可由控制平面访问。


[平台版本说明](./changelog.md) · [环境兼容性](./compatibility.md) · [浏览器体验](../experience.md)
