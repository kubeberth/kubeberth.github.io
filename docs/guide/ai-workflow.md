# AI 助手接入与部署

本指南面向使用 Cursor、Claude Code、Antigravity 等 AI 编程工具的研发与产品成员，介绍如何领取接入包并安全完成应用部署。

## 1. 自助领取 AI 接入包

获取管理员提供的团队邀请链接（如 `https://<平台地址>/#/portal?invite=XXXX`）后：

1. 打开自助门户 `/portal`，输入姓名与邀请码（或通过企业 SSO 登录）。
2. 选择管理员预设的空间模板，创建专属开发空间（例如 `crm-dev`）。
3. 点击 **领取 AI 接入包**，下载 `.zip` 压缩包（内含受控 `kubeconfig.yaml`、中英双语 `SKILL.md` 及 MCP 接入配置）。

::: tip 使用 CLI 快捷登录
研发人员也可以通过命令行一步写入本机配置，并在凭证临近过期时快速续期：
```bash
kubeberth login --server https://<平台地址> --invite <邀请码>
```
:::

## 2. 将接入包提供给 AI 编程工具

将 `kubeconfig.yaml` 与 `SKILL.md` 放入本地项目目录（或按指引配置 MCP Server），向 AI 助手下达部署指令：

> 请先阅读项目目录下的 `SKILL.md`，使用 `kubeconfig.yaml` 及其中提供的 OpenAPI / MCP 接口将当前应用部署至授权的项目空间，并申请外部 HTTP 访问路由。

### 关键安全与自动化机制

- **免本地 Docker 构建**：若本机未安装 Docker 或存在 ARM64 / AMD64 架构差异，AI 可直接调用 `POST /openapi/v1/builds` 触发集群内 Kaniko 构建任务，自动编译匹配目标集群架构的镜像并推送至绑定的镜像仓库。
- **敏感凭据盲引用**：切勿将数据库密码或大模型 API Key 直接发送给 AI。在空间「密钥保险箱」录入凭据后，AI 通过 `GET /openapi/v1/secrets` 获取密钥名与字段名，使用 `secretKeyRef` 安全注入容器环境变量。
- **合规自纠错**：若 AI 尝试直接创建受管控的 PVC、NodePort 或 `hostPath`，护栏代理会返回 `403` 及对应 OpenAPI 申请说明，引导 AI 自动改走规范申请流程。

## 3. 获取访问地址与审批状态

- 命中 **绿灯规则** 的开发环境存储与健康服务 HTTP 路由将在提交后自动下发，AI 轮询申请状态即可获取 `claimName` 或 `accessUrl`。
- 命中 **红灯规则** 的请求将返回申请单号与团队审批人联系方式，管理员审批通过后平台自动完成资源创建。

## 4. 一键诊断与故障排查

当服务启动异常或访问返回 `502` 时，可指示 AI 调用 `GET /openapi/v1/space/diagnose`（或 MCP 工具 `diagnose_space`）。平台将聚合异常 Pod 状态、Warning Events、已自动脱敏的最近 50 行容器日志及 Service 端点健康度，协助 AI 快速定位根因并完成修复。

下一步：[多环境发布晋级](./releases.md)
