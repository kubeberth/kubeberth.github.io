# 官方插件中心与离线安装

KubeBerth 采用 **「轻内核 + 三层声明式插件」** 架构，确保平台在接入几十个扩展能力时界面依然清爽：

| 插件层级 | 展示方式 | 典型插件 |
|---|---|---|
| **Tier 1 · 底层基础设施插件** | 后台默默生效，不抢主导航 | `envoy-gateway`、`local-registry`、`im-notifier` |
| **Tier 2 · 空间级业务插件** | 启用后自动挂入「项目空间工作台」专属 Tab | `kaniko-builder`、`helm-delivery` |
| **Tier 3 · 全局高频扩展插件** | 出现在左侧导航底部「扩展能力」区（超 4 个自动折叠） | 全局制品库 / 高级扩展 |

## 首发 5 个官方插件包

全部开源托管在官方插件仓库 [kubeberth/plugins](https://github.com/kubeberth/plugins)，所有镜像已同步至 **海外 GHCR (`ghcr.io/kubeberth/...`)** 与 **国内阿里云 ACR**：

| 插件 ID | 作用 | 安装方式 |
|---|---|---|
| `envoy-gateway` | 一键部署 Gateway API 实验版 CRD + Envoy Gateway 控制器 + `GatewayClass: eg` | K8s Manifest 自动下发 |
| `local-registry` | 一键部署集群内轻量 CNCF Zot 私有镜像仓（挂 PVC）并自动登记到平台 | K8s Manifest 自动下发 |
| `im-notifier` | 飞书 / 钉钉 / 企业微信审批通知与 HMAC 签名校验 | Webhook 配置表单 |
| `kaniko-builder` | 开启免本地 Docker 集群内源码构建 Tab 与 AI 构建 OpenAPI | 平台内置空间能力 |
| `helm-delivery` | 解锁白盒 Helm Chart 捕获导出与离线交付中心 | 平台内置空间/全局能力 |

## 在线一键安装 vs 离线 `.tgz` 导入

1. **在线安装**：打开控制台 **插件中心 → 在线插件目录**，默认读取官方 `index.json`（支持自定义国内镜像地址），点击插件即可按表单安装；国内环境勾选 **「启用国内镜像加速」** 会自动将镜像改写为阿里云 ACR / 国内加速源。
2. **离线导入（ToB 私有化机房）**：从 GitHub Releases 提前下载对应 `<id>-<version>.tgz` 压缩包，在 **插件中心** 点击 **「离线导入插件包」** 上传即可完成校验与安装。

## 10 分钟编写自己的插件包

KubeBerth 不使用难以跨平台维护的 Go `.so` 插件，所有插件均为声明式 `plugin.yaml` + 标准 K8s YAML / Webhook 扩展，完整规范见 [SCHEMA.md](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md)。
