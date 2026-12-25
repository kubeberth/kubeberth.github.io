# 让 Cursor 或 Claude Code 接入开发空间

已有接入包？直接[用示例应用验证访问](./first-deployment.md#verify)。

拿到团队邀请后，先领取空间、验证 AI 可以访问的范围，再尝试部署。管理员需提前在 **团队与权限** 中[创建开发环境模板](./admin-handbook.md)。已拿到接入包的成员可以直接进入第 2 步。

::: tip 接入文件
建议使用相同版本的 CLI 和服务端。将 kubeconfig 与 MCP 配置保存在 AI 可读目录和版本控制之外，由操作员私下配置可信工具，再让助手调用。详见[技能说明与接入包安全](#skill-safety)。
:::

## 1. 领取接入包

选择网页或命令行中的一种。两种方式都会创建新空间，请勿为了获取 MCP 配置重复申领。

### 我的开发环境

1. 打开邀请链接或在平台地址后加 `/#/portal`，核对团队和角色，填写邀请码和用户名，点 **加入团队**。团队已启用企业 SSO 时，可从控制台登录页进入。
2. 在 **我的开发环境** 选择模板，填写 **应用名称**，点 **申请开发环境**。若当前团队没有可申请的开发环境，请联系管理员[检查模板可见范围](./admin-handbook.md)。
3. 在接入卡片上点 **下载接入包（.zip）**。新版接入包除 `kubeconfig.yaml`、`SKILL.md` / `SKILL.en.md` 外，还自动随团队附带 `skills/*/SKILL.md`、`mcp/mcp.template.json`（零明文占位符）、`mcp/clients.md` 与 `install-ai-env.sh` 一键装配脚本；详见[团队 Skill 与 MCP 接入包](./ai-kit.md)。使用内置 MCP 时，可直接按脚本或点 **复制 MCP 配置（含凭据）** 并确认，仅粘贴到受信任的本地客户端配置中。

团队更新 Skill 或 MCP 目录后，无需轮换 Token，可直接运行 `kubeberth sync` 或在 `/#/portal` 下载纯规则同步包刷新本机规范。

### 命令行

已[安装 CLI](./quickstart.md) 的成员可以设置环境变量 `KB_SERVER`（平台根地址）、`KB_INVITE`（邀请码）与 `KB_USERNAME`（用户名）后执行。请使用空目录，避免覆盖其他空间的接入文件。

```bash
kubeberth login \
  --server "${KB_SERVER:?请先设置 KB_SERVER}" \
  --invite "${KB_INVITE:?请先设置 KB_INVITE}" \
  --username "${KB_USERNAME:?请先设置 KB_USERNAME}" \
  --space crm-dev \
  --output-dir ./.kubeberth
```

看到 `Dev Sandbox Ready` 后，检查 `./.kubeberth/` 下的 `kubeconfig.yaml`、`SKILL.md` 和 `mcp.json`。命令默认使用首个可用模板，也可用 `--template` 指定模板 ID。出现 `No Space Templates configured yet` 时请管理员检查模板，当前尚未生成文件。

生成的文件应私下保存并排除在版本控制之外，不要将内容粘贴到对话中。

### 到期前更换接入包 {#renew-access}

在 **我的开发环境 → 我的接入授权** 核对空间和到期时间。对仍生效且有到期时间的开发授权，点 **续期并更换接入包** 并确认。新授权保留原空间和权限，从续期时起有效 30 天。请先核对剩余期限，提前续期可能缩短原有效期。长期有效的授权没有续期按钮。

续期或管理员轮换成功后，旧接入包立即失效。下载新包，替换客户端使用的 kubeconfig，单独更新 MCP 配置，再按下方步骤验证。若显示 **已过期，请联系管理员重新授权**，请管理员[为已有空间重新签发](./admin-handbook.md#access-grants)。已撤销的授权也无法自助续期。

## 2. 只读验证

把网页复制的 MCP 配置或 CLI 生成的 `mcp.json` 合并到客户端的本地 MCP 设置，保留已有服务。服务地址应为你的平台地址加 `/mcp`。连接后先让 AI 执行以下指令。

> 只调用 get_space_context。列出空间、命名空间、环境、权限和已启用的护栏，不修改任何资源。

核对 `space`、`namespace`、`env`、`permissions` 和 `guardrails`。如果环境与预期不符，先停止部署。`quota` 表示配置上限。

在 `kubeconfig.yaml` 所在目录还可用 kubectl 验证。空空间显示 `No resources found` 属于正常情况。

```bash
kubectl --kubeconfig ./kubeconfig.yaml get pods
```

## 3. 在 Dev 部署应用

确认模板允许写入、应用镜像可拉取，且助手可在本地运行 kubectl。以已选定镜像、监听 8080 端口的应用为例，由操作员私下配置可信客户端后，给助手发送以下指令，不提供整个接入目录。

> 使用管理员已配置的可信工具，在刚才核对的开发空间，按项目指定的镜像部署一个副本，创建监听 8080 的 ClusterIP Service。不要读取、打印或上传 kubeconfig.yaml、mcp.json、环境变量实际值或整个接入包。需要密钥时只使用保险箱引用。不要开放外部端口。检查 Pod 就绪状态和 Service 端点，报告实际结果。

用 `inspect_space_resources` 复核工作负载与服务。Pod 未就绪时，可用 `diagnose_space` 查看事件和诊断日志。服务有可用端点后，再按需申请路由。

| 场景 | 下一步 |
| --- | --- |
| 只有源码 | 先确认镜像仓、构建环境和 Git 仓库访问条件，使用 `start_source_build` 发起构建，随后用 `list_space_builds` 查看结果。 |
| 需要存储 | 用 `request_storage` 申请，获批后按 `request.claimName` 挂载存储卷。 |
| 需要外部访问 | 配置好网关后用 `request_route` 申请，获批后验证 `request.accessUrl` 能否访问。 |
| 申请处于 `pending` | 将 `request.id`、目标空间和用途交给审批人。把 `request.id` 作为 `requestId` 传给 `get_request_status` 查询结果，驳回时查看原因。 |

如果 kubectl 收到带 `KubeBerth guardrail:` 的 403，按[护栏提示](./guardrail-proxy.md)调整清单或申请资源。只读权限下不会提供写入类 MCP 工具。

开发环境验证完成后，将空间名称、镜像版本和验证结果交给团队负责人、管理员或运维。由其在 **版本发布** 创建版本并安排测试。使用 **测试** 角色时，请按收到的测试地址和验收要点验证应用，向发布经办人反馈版本号、测试结果和发现的问题。经办人核对后在控制台记录验收。

### 追查 MCP 工具调用 {#mcp-audit}

对需要关联的操作，可在 MCP 工具参数中传入非敏感的 `taskId`，或使用 `X-KubeBerth-Task-ID` 请求头。两处同时设置时须一致。标识长度为 1 至 64 个字符，首字符为英文字母或数字，后续还可使用点、下划线和连字符。请勿包含提示词或凭据。

管理员、运维或团队负责人在 **操作审计** 选择空间，将 **操作类型** 设为 **调用**，点 **查询操作**。展开 **操作详情**，核对 MCP 工具名、操作者、请求编号、调用状态和耗时。在 **高级筛选** 中选定接入凭据并填写任务标识后，可打开 **任务详情**。只有同一空间、同一授权和同一任务标识的记录会关联。任务标识无法单独证明提示词作者。

- 通过身份校验且参数可解析的 KubeBerth MCP `tools/call` 会记录调用结果。该审计事件省略工具参数、提示词、返回内容和下游诊断原文。客户端自身的工具需要另行核查。
- `request_storage`、`request_route` 和 `start_source_build` 在执行前先记录 **开始调用**（102）。开始事件无法保存时，平台会停止提交。**调用完成**（200）表示工具已返回，资源审批、绑定和构建结果仍需单独核对。
- 开始事件和结果事件共用同一个 MCP 请求编号。若只有开始事件、客户端超时或提示结果未记录，先用 `list_resource_requests`、`get_request_status` 或 `list_space_builds` 核对原申请或构建，再决定是否重试。审计中的 MCP 请求编号和资源申请的 `request.id` 分别用于追查调用和查询申请。

[查看全部 MCP 工具](../reference/openapi-mcp.md) · [测试验收与生产发布](./releases.md)


[平台版本说明](./changelog.md) · [环境兼容性](./compatibility.md) · [浏览器体验](../experience.md)

## HTTPS 证书

使用公开可信 HTTPS 时，新签发的 kubeconfig 默认使用系统信任。原生 `--tls-self-signed` 部署可嵌入公开证书。管理员也可指定 `--access-pack-ca /path/public-ca.pem`，或在公开可信反代后使用 `--access-pack-ca system`。证书 SAN 必须匹配 `--public-url`。

服务端使用私有 CA 时，先通过可信渠道取得 CA 公开证书，再在 CLI 登录时添加 `--ca-file /path/public-ca.pem`。MCP / OpenAPI 客户端需各自配置信任。更改 `--public-url` 不会重建已有证书或接入包。请管理员配置匹配证书并重新签发，不要关闭证书验证。

## 技能说明与接入包安全 {#skill-safety}

技能文件使用 `KUBECONFIG`、`KB_API`、`KB_TOKEN`、`KB_REGISTRY` 等占位符，描述如何调用已配置的工具，不嵌入授权值。这不意味着 `kubeconfig.yaml`、`mcp.json` 或环境实际值可以交给 AI。

远程接入请使用 HTTPS。HTTP 接入地址的路径可能含有授权信息，请勿分享完整地址或接入包。如果已经泄露，请在 **我的开发环境 → 我的接入授权** 核对授权名称和空间，通知管理员[撤销对应授权并重新签发](./admin-handbook.md#access-grants)。无需发送接入包或完整地址。

<!-- Preserve existing section links. -->
<span id="正式版-接入证书与审批历史"></span>
