# 让 Cursor 或 Claude Code 接入开发空间

已有接入包？直接[用示例应用验证访问](./first-deployment.md#verify)。

普通成员登录 **我的工作空间**（`#/portal`）即可先查看已分配的项目空间、按需展开服务与日志并只读核对版本记录；**本地 AI 接入包属于按需授权的本地研发工具**。当团队为你签发空间授权后，再按以下步骤获取实名接入包、验证空间边界并执行受控部署。已拿到接入包的成员可直接跳到[第 2 步：只读验证](#_2-只读验证)。

![我的工作空间（beta.6 界面与示例数据）](/media/console/portal.webp)

*图：普通成员「我的工作空间」视角，首屏展示已分配项目、按需服务日志与只读版本状态，AI 接入指引按授权提供（beta.6 界面，示例数据）。*

::: tip 接入文件安全边界
建议使用版本匹配的 CLI 与服务端。将 `kubeconfig.yaml`、`kubeberth.env` 与含凭据的 MCP 配置保存在业务代码仓库和 AI 可直接检索的目录之外，由开发者本人在可信客户端私下配置。详见[技能说明与接入包安全](#skill-safety)。
:::

## 1. 登录或接受邀请并获取接入包

### 网页入口：我的工作空间（`/#/portal`）

请注意区分 **受邀入组入口** 与 **已有账号登录入口**：

1. **持团队邀请链接加入（新成员或增量加入新团队）**：
   - 未登录时打开管理员发来的邀请链接（`/#/portal?invite=kb-inv-...`），或在首页登录框底部点击 **我是团队成员：进入「我的工作空间」**（`#/portal`），核对团队、角色与关联空间，填写邀请码、用户名及可选的登录密码（≥6 位），点 **加入团队**。
   - 若你已在浏览器登录了平台账号，打开新邀请链接后直接点击顶部横幅的 **接受邀请并领取接入包**（或 **接受并加入团队**），即可保留原团队身份并增量领取新空间的接入包。
2. **已有普通账号直接登录（无邀请码）**：
   - 若管理员已为你开通账号并勾选了 **允许登录网页**（或你首次通过邀请加入时已设置密码），请直接在 **控制台首页（`/#/`）** 用账号密码或企业 SSO 登录，普通成员登录后会自动进入 **我的工作空间**（`/#/portal`）。未登录状态下的 `/#/portal` 仅接受邀请码表单，不能免邀请码登录。
3. **下载与装配接入包**：
   - 邀请链接绑定了非生产项目空间（或管理员刚刚为你签发/续期授权）时，页面会弹出接入卡片，点击 **下载接入包（.zip）**（若同时签发了多个空间，可在卡片顶部切换逐一下载）。
   - 在 beta.6 中，接入包除 `kubeconfig.yaml`、`SKILL.md` / `SKILL.en.md` 外，还随团队附带 `skills/*/SKILL.md`、`mcp/mcp.template.json`（零明文占位符）、`mcp/clients.md` 与 `install-ai-env.sh` 一键装配脚本；解压后执行 `bash ./install-ai-env.sh --client auto` 即可将私有凭据隔离保存到 `~/.kubeberth/spaces/<namespace>/`（`0600`）并把纯规范 Skill 安装到本地客户端目录，详见[团队 Skill 与 MCP 接入包](./ai-kit.md)。使用内置受控 MCP 时，也可在接入卡片点 **复制 MCP 配置（含凭据）** 并粘贴到受信任的本地客户端配置中。
   - 若进入 **我的工作空间** 后提示“目前还没有分配给你的项目空间”，请联系团队管理员分配空间或发送绑定了项目空间的邀请链接。

团队管理员更新 Skill 或 MCP 目录后，无需轮换 Token，可在加载 `kubeberth.env` 后直接运行 `kubeberth sync`，或在 **我的工作空间 → 团队 AI 规范与工具（Skill & MCP）** 下载纯规则同步包刷新本机规范。

### 命令行入口（`kubeberth login`，需服务端已配置空间模板）

若管理员已通过平台接口配置了自助空间模板，已[安装 CLI](./quickstart.md) 的成员可在项目目录外的空私有目录执行 `kubeberth login` 加入团队并按模板生成接入文件：

```bash
kubeberth login \
  --server "${KB_SERVER:?请先设置 KB_SERVER}" \
  --invite "${KB_INVITE:?请先设置 KB_INVITE}" \
  --username "${KB_USERNAME:?请先设置 KB_USERNAME}" \
  --space crm-dev \
  --output-dir ./.kubeberth
```

看到 `Dev Sandbox Ready` 后，检查 `./.kubeberth/` 下的 `kubeconfig.yaml`、`SKILL.md` 和 `mcp.json`。命令默认使用首个可用空间模板，也可用 `--template` 指定模板 ID。当前控制台界面不再暴露模板管理页，若输出 `No Space Templates configured yet` 表示尚未生成本地文件，请直接使用上方的网页入口 `/#/portal` 领取已绑定空间的接入包，或请管理员手动签发。

生成的文件应私下保存并排除在版本控制之外，不要将内容粘贴到对话中。

### 到期前更换接入包 {#renew-access}

在 **我的工作空间**（`/#/portal`）→ **项目空间** 核对空间和授权到期时间。对仍生效且带到期时间的非生产授权，点 **续期并更换接入包** 并确认。新授权保留原空间和权限，从续期时起有效 30 天（提前续期会按当前时刻重算 30 天；长期有效的授权不显示续期按钮）。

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

如果 kubectl 收到带 `KubeBerth guardrail:` 的 403，按[护栏提示](./guardrail-proxy.md)调整清单或申请资源。只读权限下不会暴露发起资源申请或启动构建的写入类 MCP 工具。

开发环境验证完成后，将空间名称、镜像版本和验证结果交给团队管理员、平台管理员或运维，由其在 **版本发布**（`#/releases`）创建不可变版本并部署到测试空间。测试成员登录 **我的工作空间**（`/#/portal`），可在 **当前可体验与待验收版本** 卡片查看版本号、测试空间与访问入口（没有管理端 **版本发布** 菜单），完成业务验证后反馈给发布经办人，由经办人在控制台点击 **确认验收**。

### 追查 MCP 工具调用 {#mcp-audit}

对需要关联的操作，可在 MCP 工具参数中传入非敏感的 `taskId`，或使用 `X-KubeBerth-Task-ID` 请求头。两处同时设置时须一致。标识长度为 1 至 64 个字符，首字符为英文字母或数字，后续还可使用点、下划线和连字符。请勿包含提示词或凭据。

平台管理员或运维可在左侧全局 **操作审计**（`#/audit`）选择目标项目空间，将操作筛选设为 MCP 调用，展开详情核对 MCP 工具名、操作者、请求编号、调用状态和耗时，并在 **高级追踪** 中选定接入凭据并填写任务编号打开任务详情（团队管理员左侧无全局「操作审计」菜单，可在 **项目空间 → 安全与治理 → 操作记录** 查看本团队空间流水，或通过团队范围审计接口查询）。只有同一空间、同一授权和同一任务标识的记录会关联。任务标识无法单独证明提示词作者。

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

远程接入请使用 HTTPS。HTTP 接入地址的路径可能含有授权信息，请勿分享完整地址或接入包。如果已经泄露，请在 **我的工作空间** 核对授权名称和空间，立即通知管理员[撤销对应授权并重新签发](./admin-handbook.md#access-grants)。无需发送接入包或完整地址。

<!-- Preserve existing section links. -->
<span id="正式版-接入证书与审批历史"></span>
