# 让 Cursor 或 Claude Code 接入开发空间

拿到团队邀请后，先领取空间、验证 AI 可以访问的范围，再尝试部署。管理员需提前在 **团队与权限** 中[创建开发环境模板](./admin-handbook.md)。已拿到接入包的成员可以直接进入第 2 步。

::: tip 接入文件
本文适用于 v1.2.0。CLI 与服务端建议使用相同版本。kubeconfig 与 MCP 配置应保存在 AI 可读目录和版本控制之外，由操作员私下配置可信工具，再让助手调用。旧接入包见[迁移说明](#skill-safety)。
:::

## 1. 领取接入包

选择网页或命令行中的一种。两种方式都会创建新空间，请勿为了获取 MCP 配置重复申领。

### 我的开发环境

1. 打开邀请链接或在平台地址后加 `/#/portal`，输入邀请码和用户名。团队已启用企业 SSO 时，可从控制台登录页进入。
2. 选择模板，填写 **应用名称**，点击 **申请开发环境**。
3. 在接入卡片上点击 **下载接入包（.zip）**，再单独点击 **复制 MCP 配置**。压缩包包含 `kubeconfig.yaml`、`SKILL.md`、`SKILL.en.md` 和 `README.txt`，MCP 配置需另存到客户端。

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
| 申请处于 `pending` | 将 `request.id` 作为 `requestId` 传给 `get_request_status`。等待批准后继续，驳回时查看原因。 |

如果 kubectl 收到带 `KubeBerth guardrail:` 的 403，按[护栏提示](./guardrail-proxy.md)调整清单或申请资源。只读权限下不会提供写入类 MCP 工具。

[查看全部 MCP 工具](../reference/openapi-mcp.md) · [把验证过的版本晋级到其他环境](./releases.md)


继续阅读：[平台版本更新](./changelog.md) · [兼容性与升级](./compatibility.md) · [浏览器体验](../experience.md)

## HTTPS 证书

使用公开可信 HTTPS 时，新签发的 kubeconfig 默认使用系统信任。原生 `--tls-self-signed` 部署可嵌入公开证书；管理员也可指定 `--access-pack-ca /path/public-ca.pem`，或在公开可信反代后使用 `--access-pack-ca system`。证书 SAN 必须匹配 `--public-url`。

服务端使用私有 CA 时，v1.1.0 CLI 登录可增加 `--ca-file /path/public-ca.pem`，公开 CA 应通过可信渠道取得。MCP / OpenAPI 客户端需各自配置信任。更改 `--public-url` 不会重建已有证书或接入包；请管理员配置匹配证书并重新签发，不要关闭证书验证。

## 技能说明与旧接入包 {#skill-safety}

v1.1.0 技能文件使用 `KUBECONFIG`、`KB_API`、`KB_TOKEN`、`KB_REGISTRY` 等占位符，描述如何调用已配置的工具，不嵌入授权值。这不意味着 `kubeconfig.yaml`、`mcp.json` 或环境实际值可以交给 AI。

v1.0.2 技能文件可能包含授权信息，HTTP 接入 URL 也可能在路径中携带授权。升级并重新签发接入包后，再向助手提供技能说明；已有文件不会自动改写。旧包若已共享，应撤销相应授权并重新签发。远程接入使用 HTTPS。

<!-- Preserve existing section links. -->
<span id="正式版-接入证书与审批历史"></span>
