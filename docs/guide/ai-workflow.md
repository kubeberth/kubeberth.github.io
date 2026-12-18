# 让 Cursor 或 Claude Code 接入开发空间

拿到团队邀请后，先领取空间、验证 AI 可以访问的范围，再尝试部署。管理员需提前[创建空间模板](./admin-handbook.md)。已拿到接入包的成员可以直接进入第 2 步。

::: warning 先核对接入资料版本
原版 v1.0.2 的 HTTP 接入 URL 路径可能内嵌授权，旧技能文件也可能包含授权信息。整个接入包不要进入对话或 AI 可读目录。v1.1.0-rc.1 技能说明使用环境占位符，但实际客户端配置仍属敏感材料，旧文件不会自动改写。HTTP 示例仅用于本机回环体验，团队使用 HTTPS。接入 AI 前先读[技能安全与迁移](#skill-safety)。
:::

## 1. 领取接入包

选择网页或命令行中的一种。两种方式都会创建新空间，请勿为了获取 MCP 配置重复申领。

### 员工自助门户

1. 打开邀请链接或在平台地址后加 `/#/portal`，输入邀请码和用户名。团队已启用企业 SSO 时，可从控制台登录页进入。
2. 选择模板，填写空间名，点击 **一键申领新沙箱**。
3. 在接入卡片上点击 **下载完整接入包 (.zip)**，再单独点击 **复制 MCP 配置**。压缩包包含 `kubeconfig.yaml`、`SKILL.md`、`SKILL.en.md` 和 `README.txt`，MCP 配置需另存到客户端。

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

::: warning 保护接入文件
接入包和 MCP 配置含访问凭据。请保存在本地受控目录，排除在版本控制之外，不要将文件内容粘贴到对话框。v1.0.2 技能说明也可能含授权信息，不应直接交给 AI；下方说明候选版修复与旧包处理方式。访问集群时由可信工具加载配置，AI 不读取配置内容。
:::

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

## 候选版：接入证书与审批历史

以下改进已随 v1.1.0-rc.1 候选版发布，不包含在稳定版 v1.0.2 中。采用前请核对实际版本与 `--help`：

- 新 HTTPS kubeconfig 默认使用系统证书验证。`--tls-self-signed` 可嵌入原生公开证书，`--public-url` 必须匹配证书 SAN。
- `--access-pack-ca /path/public-ca.pem` 可指定外部公开 CA；可信反代证书与原生自签名并存时，可使用 `--access-pack-ca system` 避免自动嵌入原生证书。仅接收公开 PEM，不使用私钥文件。
- 内置 CA 只作用于 kubectl；MCP/OpenAPI 客户端需另行配置信任。旧接入包不会自动更新，需重新签发。HTTP 兼容仍保留，但可能明文传输访问凭据和 URL，请优先 HTTPS。
- 审批历史增加申请人、空间、申请时间、审核人、审核时间、批准/拒绝及已有资源结果。相关审计按同一 SpaceID 最近 200 条记录升序展示，没有申请关联 ID，不能认定某条操作由该审批触发。

v1.1.0-rc.1 CLI `login --ca-file /path/to/public-ca.pem` 仅为本次登录信任指定公开 CA，仍检查证书 SAN。通过可信独立渠道获取 CA。已有原生证书不会因更改 `--public-url` 自动更新 SAN，需配置匹配证书并重签接入包。

HTTP 兼容模式仅限本机回环体验：接入 URL 的路径可能携带授权信息。不要打印、截图、分享或记录完整接入 URL，也不要将其粘贴到对话中；团队与远程接入使用 HTTPS。

## 候选版：技能说明与敏感接入配置 {#skill-safety}

已发布 v1.0.2 的 `SKILL.md` / `SKILL.en.md` 可能含实际授权信息；文件权限设为 0600 也不能使其适合交给 AI。旧版整个接入包仍应视为敏感材料，不要让 AI 读取旧技能文件、`kubeconfig.yaml`、`mcp.json` 或整个接入目录，也不要打印、上传这些文件或环境变量实际值。

v1.1.0-rc.1 已将技能说明改为只引用 `KUBECONFIG`、`KB_API`、`KB_TOKEN` 和 `KB_REGISTRY` 等环境占位符；插件工具入口只使用安全的相对路径或占位符。操作员在 AI 可读文件之外私下设置真实环境值；实际接入地址和授权仅保留在供可信客户端加载的配置中。给 AI 的操作指令只说明使用已配置的可信工具，不包含实际接入 URL。

该改进已随候选版发布，不能据此认定旧包已安全。采用包含修复的版本后仍需重新生成接入资料；旧文件不会自动改写。若旧资料已经进入对话或共享环境，应撤销相关授权并清理已共享的内容。新技能说明不授权 AI 读取底层配置或环境实际值。
