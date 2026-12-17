# 接入 Cursor / Claude Code / MCP 实战

本指南演示研发与产品成员如何在 2 分钟内领取受控 AI 接入包、接入 Cursor 或 Claude Code，并完成从源码构建、密钥盲引用、路由申请到故障诊断的完整交付闭环。

---

## 第一步：领取你的专属 AI 接入包

获取管理员下发的平台地址与团队邀请码（格式如 `kb-inv-xxxxxx`）后，任选以下两种方式之一：

### 方式 1：命令行一步初始化（推荐研发使用）

```bash
kubeberth login \
  --server https://kb.yourcompany.com \
  --invite kb-inv-xxxxxx \
  --username alice \
  --space crm-dev \
  --output-dir ./.kubeberth
```

执行完成后，命令会自动在 `./.kubeberth/` 目录生成三份就绪文件：
- `kubeconfig.yaml`（权限 `0600`，指向受控护栏代理）
- `SKILL.md`（写入当前空间配额、审批人与 OpenAPI 规范的 AI 技能文档）
- `mcp.json`（已预填 Bearer Token 的 MCP 服务端配置）

### 方式 2：通过自助门户网页领取（推荐产品 / 非 CLI 用户）

1. 在浏览器打开 `https://kb.yourcompany.com/#/portal`。
2. 输入姓名与邀请码（或点击企业 SSO 登录）。
3. 选择管理员预设的空间模板，创建开发空间并下载 `kubeberth-access-pack.zip`。

---

## 第二步：配置 AI 编程助手

### 接入 Cursor / Claude Code（Streamable HTTP MCP）

将生成的 `mcp.json` 内容合并到 Cursor（`.cursor/mcp.json`）或 Claude Code 的 MCP 配置中：

```json
{
  "mcpServers": {
    "kubeberth": {
      "url": "https://kb.yourcompany.com/mcp",
      "headers": {
        "Authorization": "Bearer <你的 KubeBerth Token>"
      }
    }
  }
}
```

同时将 `SKILL.md` 保留在项目根目录（或纳入 `.cursorrules`），AI 即可完整理解当前空间的护栏边界与规范工作流。

---

## 第三步：下达部署指令（完整闭环示例）

在 Cursor / Claude Code 对话框中直接输入：

> 请先通过 KubeBerth MCP 工具 `get_space_context` 和 `list_vault_secrets` 确认当前授权空间、镜像仓库地址和可用密钥键名；使用 `./.kubeberth/kubeconfig.yaml` 将当前项目部署到授权空间，通过 `secretKeyRef` 挂载 `DATABASE_URL`，并申请一个外部 HTTP 访问路由。

AI 助手将自动按以下标准链路完成交付：

1. **查询上下文**：调用 `get_space_context` 获取目标集群 CPU 架构（`amd64` / `arm64`）、剩余配额、绑定镜像仓（如 Zot 或 Harbor）与基础域名。
2. **构建镜像（支持免本地 Docker）**：
   - 若本机无 Docker 或芯片架构与集群不一致（如 Apple Silicon 本地开发，Linux `amd64` 集群部署），AI 调用 `POST /openapi/v1/builds` 触发集群内 Kaniko 任务直接从 Git 源码编译匹配架构的镜像并推送至私有仓。
3. **编排合规 YAML**：生成 `Deployment`（含 `livenessProbe` / `readinessProbe` 与 `secretKeyRef`）和 `ClusterIP` 类型的 `Service`，经 `kubeconfig.yaml` 下发。
4. **申请存储与 Gateway 路由**：调用 `POST /openapi/v1/requests` 申请受控 PVC 或 `HTTPRoute`；命中 Dev 绿灯规则时立即获得 `accessUrl`。
5. **一键排障与自修复**：若 Pod 异常或返回 `502`，指示 AI 调用 `diagnose_space`；平台自动返回异常 Pod、Warning 事件及已脱敏日志，AI 据此修复并重新发布。

---

## 常见问题

- **为什么我把密码发给 AI，它不该直接写进 YAML 吗？**
  请勿在对话中发送任何明文密码。应由你在控制台「密钥保险箱」录入后，让 AI 通过 `list_vault_secrets` 读取键名并以 `secretKeyRef` 引用。
- **执行 `kubectl` 时遇到 `403` 是配置出错了吗？**
  不一定。若报错以 `KubeBerth guardrail:` 开头，表示触发了安全护栏（如直建 PVC 或 `NodePort`），AI 会自动读取报错中的 OpenAPI 指引并改走合规申请接口。

下一步：[多环境发布晋级与 Helm 交付](./releases.md)
