# 团队 Skill 与 MCP 统一接入包

::: info 团队 AI 能力包版本要求
服务端与本地 CLI 请使用 **v0.1.0-beta.6**，以便使用团队 AI 能力包、`install-ai-env.sh`、`GET /openapi/v1/ai-kit` 和 `kubeberth sync`。
:::

**按团队一次配置工程规范与工具链，成员领取项目空间接入包时即可同步到 Cursor、Claude Code、Codex 与 Antigravity，且规则层与私有凭据严格分离。**

在 AI 辅助研发中，如果只发放一份 `kubeconfig.yaml`，团队很快会遇到三个现实问题：
- 新人不知道该装哪些 Skill，不同成员让 AI 写出的 Dockerfile、探针、日志和迁移脚本风格各异；
- 团队常用的只读日志、观测或内部文档 MCP 配置散落在各自电脑里，甚至有人把 API Key 明文贴进聊天或提交进 Git；
- 团队规范更新后，重新发放接入包往往会迫使大家轮换 Token。

KubeBerth 在 **团队与权限 → 团队管理** 中按团队收口配置 **AI 能力包**（统一从目标团队行的 **AI 能力包** 按钮或展开详情点 **配置 →** 进入，路由为 `#/teams/aikit?team=<团队ID>`）。AI 能力包面向已获空间授权、使用本地编程助手的成员；未获发 AI 授权的普通成员仍可在 **我的工作空间** 查看项目、服务日志与只读版本信息。

![团队 Skill 与 MCP 配置（beta.6 界面与示例数据）](/media/console/aikit.webp)

*图：团队 Skill 规范库与外部 MCP 目录配置页（beta.6 界面，示例数据）。*

## 1. 规则与凭据严格分离的安全模型

KubeBerth 签发的 AI 接入包（`.zip`）采用清晰的两层结构：

```text
ai-access-pack.zip
├── kubeconfig.yaml                # 唯一含私有授权凭据的文件（仅本机 0600 保存，严禁入 Git）
├── README.md                      # 空间接入摘要与安全提示
├── manifest.json                  # 随包 Skill / MCP 清单与 kitHash 指纹
├── install-ai-env.sh              # 一键本地装配脚本（不改写全局集群配置）
├── SKILL.md / SKILL.en.md         # 当前空间运行时规则（自动注入团队补充约定）
├── skills/
│   ├── kubeberth-space/SKILL.md   # 空间运行时 Skill
│   ├── dockerfile-production-ready/SKILL.md
│   ├── k8s-workload-standards/SKILL.md
│   └── <团队自定义-skill>/SKILL.md
└── mcp/
    ├── mcp.template.json          # 零明文密钥模板，敏感头强制 ${KB_TOKEN} / ${ENV_VAR}
    └── clients.md                 # Cursor / Claude Code / Codex / Antigravity 装配指引
```

::: warning 安全边界说明
1. **凭据零扩散**：除根目录 `kubeconfig.yaml` 外，压缩包内所有 Skill、MCP 模板、说明与安装脚本均不含明文 Token 或 API Key。
2. **受控 MCP 与外部 MCP 职责分离**：
   - **KubeBerth 内置受控 MCP (`/mcp`)**：复用当前项目空间 Token，所有调用均受 KubeBerth 空间 RBAC、AI 护栏与操作审计约束。
   - **团队登记的外部 MCP**：KubeBerth 仅统一分发**零明文连接模板**并强校验不得包含明文密钥；实际鉴权、只读/写入权限控制由目标 MCP 服务端独立负责。
:::

## 2. 内置精选 Skill 与自定义导入

平台启动时会自动初始化 6 套面向云原生交付的精选内置 Skill（默认只读，支持一键克隆为团队自定义版本）：

| Skill 标识 | 分类 | 解决的核心工程问题 |
| --- | --- | --- |
| `dockerfile-production-ready` | 容器与构建 | 多阶段构建、非 root 运行、固定基础镜像版本（禁 `:latest`）与层缓存优化 |
| `k8s-workload-standards` | K8s 与稳定性 | 强制 `requests/limits`、存活/就绪探针、优雅停机、反亲和与反越权约束 |
| `secret-and-config-hygiene` | 安全与数据 | 严禁明文密钥入库或写入 ConfigMap，统一通过密钥保险箱 `secretKeyRef` 盲引用 |
| `safe-db-migration` | 安全与数据 | Expand & Contract 两阶段兼容变更规范，避免锁表与破坏性删列 |
| `service-observability-basics` | 后端规范 | 统一 `/healthz`、`/readyz`、结构化 JSON 日志与 `X-Request-ID` 透传 |
| `microservice-delivery-checklist` | K8s 与稳定性 | 开发空间自检与切版本晋级前的交付体检清单 |

团队管理员与平台管理员还可以通过三种方式扩展团队 Skill：
1. **在线编写或上传 `.md`**：在控制台直接创建平台全局或团队私有 Skill，或拖拽导入现有 Markdown 规范。
2. **克隆官方内置 Skill**：将内置 Skill 克隆为团队私有副本，补充团队特有的技术栈约束。
3. **HTTPS / GitHub 链接快照导入**：粘贴公开 `https://` 或 GitHub 文件链接抓取文本快照（服务端内置 SSRF 防护，屏蔽私网、回环及云元数据地址，并保存静态快照而非运行期远程拉取）。

## 3. 登记外部 MCP 目录（强禁明文密钥）

在团队 AI 能力包配置页切换到 **MCP 目录** 子视图，顶部固定展示 **KubeBerth 内置受控 MCP**，下方可按平台全局或团队私有点击 **登记外部 MCP**（如只读 Loki 日志、观测指标、内部 Wiki 等）：

- 支持 `http`、`sse` 与 `stdio` 三种传输方式；
- 鉴权方式支持 `none`、`kubeberth_token`（占位符 `${KB_TOKEN}`）、`env_bearer` 与 `env_headers`；
- 服务端保存前会严格检查 Header、URL 参数与命令行参数：凡检测到疑似明文密钥或非 `${ENV_VAR}` 占位符的 `Authorization` / `Token` / `Secret` 字段，会直接返回 `400` 拒绝入库。

## 4. 一键装配与免轮换同步（`kubeberth sync`）

### 首次接入：运行 `install-ai-env.sh`

开发者解压接入包后，在本机终端执行：

```bash
bash ./install-ai-env.sh --client auto
```

脚本会安全地完成三件事：
1. 将 `kubeconfig.yaml` 与提取出的 `kubeberth.env` 以 `0600` 权限写入 `~/.kubeberth/spaces/<namespace>/`（不会覆盖你原有的 `~/.kube/config`）；
2. 将空间运行时 Skill 与团队绑定的所有规范 Skill 同步到本机 `~/.agents/skills/`（及检测到的 Claude/Cursor 目录）；
3. 写入无明文凭据的 `mcp.template.json`，并提示外部 MCP 所需的本机环境变量名称（例如 `${LOKI_MCP_TOKEN}`）。

### 团队更新规范后：免轮换 Token 同步

团队管理员调整了 Skill、MCP 目录或团队补充约定后，成员**无需轮换或重新签发 kubeconfig Token**，可通过以下任一方式刷新本地规范：

- **命令行一键同步**（`kubeberth.env` 中已包含 `KB_API` 与 `KB_TOKEN`，直接运行 `kubeberth sync` 会自动解析服务端根地址；若手动传 `--server`，请传不含 `/openapi/v1` 的平台根地址）：
  ```bash
  source ~/.kubeberth/spaces/<namespace>/kubeberth.env
  kubeberth sync
  ```
- **工作空间网页下载**：打开 **我的工作空间**（`/#/portal`）→ **团队 AI 规范与工具（Skill & MCP）**，直接浏览所属团队最新规范卡片并点击 **下载纯规则同步包 (.zip)**（此同步包不含任何凭据，解压后运行 `./install-ai-env.sh` 即可更新本地规则目录）。

[接入 AI Agent](./ai-workflow.md) · [管理员配置手册](./admin-handbook.md) · [OpenAPI & MCP 参考](../reference/openapi-mcp.md)
