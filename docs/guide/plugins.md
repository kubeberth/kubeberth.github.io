# 插件生态与离线交付

KubeBerth 采用 **轻内核 + 三层声明式插件** 架构，将基础设施控制器、空间级研发能力与全局扩展解耦，保持核心控制台简洁有序。

---

## 1. 三层插件展示规范

| 层级 | 展示位置 | 典型场景 |
|---|---|---|
| **Tier 1 · 基础设施插件** | 仅在插件中心配置，后台自动生效，不占用主导航 | 网关控制器、私有镜像仓、审批通知渠道 |
| **Tier 2 · 空间级业务插件** | 启用后自动注入「项目空间工作台」专属 Tab | 免本地 Docker 源码构建、白盒 Helm 导出 |
| **Tier 3 · 全局扩展插件** | 挂载至左侧导航底部「扩展能力」分组（超过 4 项自动折叠） | 全局制品库、企业级扩展视图 |

---

## 2. 官方首发插件目录（Apache 2.0）

全部官方基础插件托管于 [kubeberth/plugins](https://github.com/kubeberth/plugins)，静态目录索引随官方文档站同步发布，依赖容器镜像同时镜像维护于海外 **GHCR (`ghcr.io/kubeberth/*`)** 与国内 **阿里云 ACR**：

| 插件 ID | 层级 | 离线包文件名 | 核心能力 |
|---|---|---|---|
| `envoy-gateway` | Tier 1 | `envoy-gateway-0.1.0.tgz` | 部署官方 Gateway API v1.2.1 实验版 CRD、Envoy Gateway 控制器与 `GatewayClass: eg` |
| `local-registry` | Tier 1 | `local-registry-0.1.0.tgz` | 在集群内部署基于 PVC 的轻量 CNCF Zot OCI 镜像仓并自动登记至平台 |
| `im-notifier` | Tier 1 | `im-notifier-0.1.0.tgz` | 飞书、钉钉、企业微信群机器人 Webhook 通知模板与 HMAC-SHA256 签名 |
| `kaniko-builder` | Tier 2 | `kaniko-builder-0.1.0.tgz` | 启用免本地 Docker 的集群内 Kaniko 源码构建能力与 OpenAPI 接口 |
| `helm-delivery` | Tier 2/3 | `helm-delivery-0.1.0.tgz` | 启用白盒 Helm v3 Chart 捕获导出、离线 OCI 封包与交付能力 |

---

## 3. 在线安装与离线 / 内网导入

### 方式 1：在线目录一键安装（公网环境）

1. 打开控制台 **插件中心 → 在线目录**，默认读取官方静态目录 `https://kubeberth.github.io/plugins/index.json`（也支持切换至企业自建私有目录 URL 及自定义认证 Token）。
2. 选择目标插件，按动态表单填写参数（国内集群建议勾选 **启用国内镜像加速**，自动使用阿里云 ACR 镜像地址），点击安装即可。

### 方式 2：离线 `.tgz` 导入（无外网 / 私有化机房推荐）

面向无法访问公网 GitHub 的内网或隔离环境：

1. 预先获取对应插件包（例如 `local-registry-0.1.0.tgz`、`envoy-gateway-0.1.0.tgz`），或从插件源码仓库执行 `python3 scripts/build-index.py` 本地打包生成 `dist/*.tgz`。
2. 如集群无外网镜像拉取权限，先将所需依赖镜像（`envoy-gateway:v1.2.6`、`envoy:distroless-v1.32.3`、`zot-linux-amd64:v2.1.2`、`kaniko-executor:v1.23.2`）同步至内网镜像仓。
3. 进入控制台 **插件中心 → 离线导入（上传 `.tgz`）**，选择插件包上传，平台将自动校验 `plugin.yaml` 声明并完成安装与配置。

---

## 4. 自定义插件开发

KubeBerth 插件采用声明式 `plugin.yaml`、标准 Kubernetes Manifest 与 Webhook 协议构建，无需编译平台相关二进制模块。完整字段定义与开发范例请参阅 [SCHEMA.md](https://github.com/kubeberth/plugins/blob/main/SCHEMA.md)。
