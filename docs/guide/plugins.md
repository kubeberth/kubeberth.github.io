# 插件中心与离线安装

KubeBerth 采用 **轻内核 + 三层声明式插件** 架构，将基础设施控制器、空间级研发能力与全局扩展解耦，保持核心控制台简洁有序。

## 三层插件展示规范

| 层级 | 展示位置 | 典型场景 |
|---|---|---|
| **Tier 1 · 基础设施插件** | 仅在插件中心配置，后台自动生效，不占用主导航 | 网关控制器、私有镜像仓、审批通知渠道 |
| **Tier 2 · 空间级业务插件** | 启用后自动注入「项目空间工作台」专属 Tab | 免本地 Docker 源码构建、白盒 Helm 导出 |
| **Tier 3 · 全局扩展插件** | 挂载至左侧导航底部「扩展能力」分组（超过 4 项自动折叠） | 全局制品库、企业级扩展视图 |

## 官方首发插件目录

全部官方基础插件以 Apache 2.0 协议托管于 [kubeberth/plugins](https://github.com/kubeberth/plugins)，依赖镜像同步维护于海外 **GHCR (`ghcr.io/kubeberth/*`)** 与国内 **阿里云 ACR**：

| 插件 ID | 类别 | 核心能力 |
|---|---|---|
| `envoy-gateway` | 网关控制器 | 部署官方 Gateway API 实验版 CRD、Envoy Gateway 控制器与 `GatewayClass: eg` |
| `local-registry` | 私有镜像仓 | 在集群内部署基于 PVC 的轻量 CNCF Zot OCI 镜像仓并自动完成平台登记 |
| `im-notifier` | 审批通知 | 飞书、钉钉、企业微信 Webhook 通知模板与 HMAC-SHA256 签名支持 |
| `kaniko-builder` | 源码构建 | 启用免本地 Docker 的集群内 Kaniko 构建空间页签与 OpenAPI 工具 |
| `helm-delivery` | 标准化交付 | 启用白盒 Helm Chart 捕获导出、离线 OCI 封包与交付中心能力 |

## 安装方式

1. **在线目录安装**：在 **插件中心 → 在线目录** 读取官方 `index.json`（支持配置自定义镜像地址与私有源 Token），按动态表单完成一键安装；勾选 **国内镜像加速** 时将自动重写清单镜像地址。
2. **离线 `.tgz` 导入**：面向无外网的私有化机房，可从 GitHub Releases 下载对应 `<id>-<version>.tgz` 插件包，在 **插件中心** 上传即可校验并安装。

## 自定义插件开发

KubeBerth 插件采用声明式 `plugin.yaml`、标准 Kubernetes Manifest 与 Webhook 协议构建，无需编译平台相关二进制模块。完整规范请参阅 [SCHEMA.md](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md)。
