# 首次部署指南

**按实际任务走通第一次交付闭环。** 从初始化管理员或接受团队邀请开始，创建项目空间、在团队管理里配置团队 Skill 与 MCP 并发放接入包，用受限授权部署一个 Nginx 示例并在本机验收，再串联测试验收、生产审批上线与操作审计核查。整个入门示例无需公网域名、持久卷或真实生产集群。

| 你当前的角色或材料 | 从哪里开始 |
| --- | --- |
| 准备安装平台，手上有一套开发集群或空白 Linux 主机 | [1 · 安装平台并创建首个管理员](#install) |
| 已登录管理控制台的平台管理员或团队管理员 | [2 · 创建项目空间、配置团队 Skill/MCP 并发包](#team) |
| 收到团队邀请链接，或已有成员账号准备进入工作空间 | [3 · 登录或接受邀请并获取接入包](#claim) |
| 已拿到项目空间 AI 接入包 | [4 · 先核对授权范围](#verify) → [5 · 受控部署](#deploy) → [6 · 验收、上线与查审计](#check) |

::: info 当前版本与界面说明
官网在线脚本默认安装稳定版 [**v0.1.0**](https://github.com/kubeberth/kubeberth/releases/tag/v0.1.0)（生产空间统一在 **项目空间** 管理，团队 Skill & MCP 在 **团队与权限 → 团队管理** 配置，集群用量/存储/路由/组件收口于 **集群管理**，**仓库连接** 与 **扩展** 收口于 **平台设置**，审批通知渠道收口于 **审批中心**）。部分正文截图来自历史 **beta.6 界面（示例数据）**，已按图注单独标注。
:::

## v0.1.0 首次体验：五步引导 {#v0-1-0-onboarding}

![v0.1.0 首次体验引导 · 示例数据](/media/console/first-app-zh.webp)

*图：v0.1.0 首次体验引导（示例数据）。*

1. **连接集群** → **2. 可选能力配置（三项均可跳过）**：网关、镜像仓库与已有 HTTPS Git 源码（平台**不提供托管 Git**）均可先跳过，需要时再补配 → **3. 建立团队与项目空间** → **4. 成员受邀领包** → **5. 首次部署与访问验证**。
2. **仓库连接与三条路径（代码归团队、绑定归空间）**：沿用 `#/pools/registries` 升级为 **平台设置 → 仓库连接**（**镜像仓库** / **源码仓库** `?section=source`），无新增菜单。管理员按团队登记无凭据 HTTPS Git 地址，**登记不等于授权、托管或自动拉取**：
   - **已有镜像直接部署**：无需绑定源码，使用节点可拉取的镜像。
   - **集群构建**：已有 HTTPS Git → 构建推送至绑定仓库（**无托管 Git**）。
   - **外部构建**：本地或 CI 构建推送后再部署。
3. **空间独立绑定与构建边界**：新建/编辑空间可跳过、选用本团队登记项或手填（切换团队或主动取消选用会清空源自预填的内容，移除登记不影响已有空间，无关编辑保留历史绑定）。构建时（控制台、OpenAPI、MCP `start_source_build` 仅必填 `appName`）：
   - **镜像目标限制**：已绑定仓库时，显式或自动生成的目标镜像**必须位于空间所选仓库与目录前缀下**（拒绝跨仓、跨目录与内嵌凭据）。
   - **换仓分支规则**：省略 `gitUrl` 复用绑定仓库；同仓库省略分支继承项目分支，**显式换仓库默认 `main`**（并显式传 `#refs/heads/<branch>`；前端未手改分支时自动切换）。
   - **解绑与保护**：切换匿名仓库、解绑或修改仓库地址会清空旧 `registrySecret` 关联（**不删除集群现有 Secret**），同步新凭据失败返回 `502` 并保留原绑定；删除仍被引用的仓库或团队返回 `409`，不存在的 `registryId` 返回 `404` 且零集群写入。

![v0.1.0 平台设置 → 仓库连接（源码仓库示例数据）](/media/console/repo14-source-repos.png)

*图：v0.1.0 平台设置 → 仓库连接 → 源码仓库（示例数据，仅登记无凭据 HTTPS 地址与默认分支）。*

![v0.1.0 新建项目空间源码与镜像绑定（演示数据）](/media/console/gw13-space-create.png)

*图：v0.1.0 新建项目空间弹窗，支持跳过或绑定已有 HTTPS Git、选择镜像推送目标（演示数据）。*
5. **镜像仓库与源码构建说明**：**正式环境推荐接入已有且可从每个节点拉取的镜像仓库**。内置 Zot 仅适用于**受控内网、单租户试用**（当前 AMD64、默认未配置认证与 HTTPS，不能直接作为多租户或生产仓库使用），须核对默认 `StorageClass`、节点解析及协议，并区分「绑定成功」与「节点可拉取」——切勿全局关闭 TLS 校验或任意开放网络。源码构建已在隔离断网 K3s 中验证「普通成员受邀领包 → 通过 OpenAPI 从可访问 HTTPS Git `main` 分支拉取 `Dockerfile` → Kaniko `1.23.2`（预装测试仓库公开 CA）推送至已接入测试 Registry → 节点按同一摘要拉取部署 → 独立客户端经 `HTTPRoute` 访问成功」，但**内置 Zot、私有 Git 登录与语言依赖下载尚未验证**，不承诺通用离线构建。

## 1. 安装平台并创建首个管理员 {#install}

先按[快速开始](./quickstart.md#install)安装 KubeBerth 并运行 `kubeberth version` 核对版本，再按环境选择启动路径：

- **已有开发集群**：确认当前 `kubeconfig` 上下文指向开发集群，按 [2A](./quickstart.md#existing) 启动 `kubeberth serve`。首次自动接入的宿主集群名为 `host-cluster`（环境默认标记为 `dev`）。
- **空白 Linux 主机**：按 [2B](./quickstart.md#empty-host) 先从 `"$HOME/.local/bin/kubeberth" init-cluster --dry-run` 预览（默认不安装 Envoy Gateway，不要降级已有 Gateway API CRD），核对后再安装到 `/usr/local/bin/kubeberth` 并去掉 `--dry-run` 执行，并通过 SSH 隧道访问 `http://127.0.0.1:18080`。已有集群请走 2A。

在受控网络打开控制台（本机默认 [127.0.0.1:8080](http://127.0.0.1:8080)）。**全新空库首次打开会自动进入「创建首个平台管理员」页面**（无内置默认密码，密码至少 6 位），注册完成后直接进入管理控制台。邀请异地成员前，请先配置[团队可访问的 HTTPS 地址](./quickstart.md#团队部署与维护)并核对 `--public-url`。

**完成标志**　先确认节点与系统 Pod 就绪及数据库文件已存在（`v0.1.1` 的 `doctor` 为只读诊断；保留路径检查兼容旧版 `v0.1.0`），运行对应路径的 `kubeberth doctor` 时 `Database` 与 `Kubernetes API` 均显示 `[ OK ]`；管理控制台左侧 **集群管理**（`#/clusters`）中的目标集群显示 **已连接**，环境为 **开发**。

## 2. 创建项目空间、配置团队 Skill/MCP 并发放接入包 {#team}

以平台管理员（`admin` / `ops`）或团队管理员（`lead`）身份登录控制台后，按顺序完成以下三步：

1. **创建开发项目空间**：点击左侧 **项目空间**（`#/spaces`）→ **新建项目空间**，选择开发集群与归属团队，填写空间名称（如 `hello-dev`，系统自动生成对应 Kubernetes Namespace），用途选 **开发**，为示例留出至少 `100m` CPU、`64Mi` 内存和 `1` 个 Pod 的配额上限，保持默认 AI 安全护栏开启，点 **新建项目空间 / 保存**。（若后续要演练完整发布闭环，可同样新建同一团队的测试空间 `hello-test` 与生产空间 `hello-prod`。）
2. **在团队管理中配置团队 Skill 与 MCP**：点击左侧 **团队与权限**（`#/teams`），在 **团队管理** 标签页新建或核对目标团队（可设置审批提醒联系人与团队总资源预算；下属空间配额累计不得超过团队预算）。注意**左侧导航没有独立的「Skill 市场」菜单**——直接点击目标团队行的 **AI 能力包** 列按钮（如 `4 Skill · 1 MCP`，或展开团队详情点击 **AI 能力包：… 配置 →**，路由 `#/teams/aikit?team=<teamId>`），在 **Skill 规范库** 勾选随包下发的内置或团队自定义 Skill，在 **MCP 目录** 确认开启内置受控 KubeBerth MCP（外部 MCP 仅登记 `${ENV_VAR}` 零明文模板）。详见[团队 Skill 与 MCP 接入包](./ai-kit.md)。
3. **发放实名 AI 接入包（二选一）**：
   - **方式 A · 邀请链接自动发包（推荐）**：进入 **团队与权限 → 成员管理**（`#/teams/members`），点击 **邀请链接**。选择团队、设置可用次数与有效天数，在 **加入后自动签发 AI 接入包的项目空间** 中勾选刚才创建的 `hello-dev`（生产空间受保护，不可通过邀请自动开放），默认权限选 **应用部署**（可写/删/端口转发，禁容器内 `exec` 与密钥明文），点 **生成链接** 后复制邀请链接（形如 `/#/portal?invite=kb-inv-...`）私下发给成员。
   - **方式 B · 手动添加成员并签发**：在 **成员管理 → 添加成员** 创建账号（若需该成员登录网页查看「我的工作空间」，须勾选 **允许登录网页** 并设置至少 6 位初始密码；不勾选则该账号仅能使用接入包），随后在成员行点击 **签发授权**（或到 **AI 接入授权 → 手动签发授权** `#/teams/access`、空间详情右上角 **签发成员授权**），选择该成员与 `hello-dev` 生成接入包并私下交付。

**完成标志**　**项目空间** 列表中已存在 `hello-dev`，且你手上已有一条绑定了 `hello-dev` 的团队邀请链接，或已直接导出该成员的 AI 接入包（`.zip`）。

![团队负责人工作台（beta.6 界面与示例数据）](/media/console/lead.webp)

*图：团队负责人工作台视角，集中查看本团队空间、审批进度与发布动态（beta.6 界面，示例数据）。*

## 3. 登录或接受邀请，进入「我的工作空间」 {#claim}

普通成员登录 **我的工作空间**（`#/portal`）后，**无需先领取 AI 接入包**，首屏即可直接查看已分配的项目空间、按需展开服务状态与 Pod 日志，以及只读查看当前版本与历史记录；**本地 AI 接入包属于按需授权的本地工具**，仅在团队为你签发空间授权后使用。

KubeBerth 严格区分 **已有账号常规登录** 与 **凭邀请码受邀加入** 两个入口，请按你手上的材料操作：

- **情况 A · 手上有邀请链接或邀请码（新成员首次加入，或老成员补领新团队/新空间）**：
  - **未登录的新成员**：直接打开邀请链接（`/#/portal?invite=kb-inv-...`），或在首页登录框下方点击 **我是团队成员：进入「我的工作空间」**（`#/portal`）。核对绿框显示的受邀团队、角色及将自动发包的空间名称，填写 `邀请码 *`、`用户名 *` 及可选的登录密码（≥6 位，设置后下次可直接从首页登录），点击 **加入团队**。
  - **已登录的现有成员**：在已登录状态下打开新的邀请链接 `/#/portal?invite=kb-inv-...`，页面顶部会提示收到团队邀请，直接点击 **接受邀请并领取接入包**（或 **接受并加入团队**）即可增量加入该团队并领取新空间接入包，原有团队归属与已有生效授权不受影响。
- **情况 B · 已有普通账号，手上没有邀请码**：
  - 请在 **控制台首页登录页（`#/`）** 输入账号与密码（或点击企业 SSO）登录——**不要**切到未登录的 `#/portal` 邀请码表单（该表单必须填写有效邀请码）。
  - 登录成功后：普通成员（`dev` / `qa` 等）会自动进入 **我的工作空间**（`#/portal`）；平台管理员或团队管理员默认进入管理控制台，可随时点击左侧栏底部的 **我的工作空间** 切换到 `#/portal`。

签发或接受绑定空间的邀请后，页面会立即弹出专属接入卡片：
1. 点击 **下载接入包（.zip）**，解压到**业务代码仓库之外、仅本人可读**的本机私有目录。
2. 在 beta.6 接入包中，可在解压目录执行 `bash ./install-ai-env.sh --client auto`：脚本会将含私有凭据的 `kubeconfig.yaml` 与 `kubeberth.env` 以 `0600` 权限保存到 `~/.kubeberth/spaces/<namespace>/`，并将不含凭据的团队 `skills/*/SKILL.md` 安装到本机客户端技能目录。你也可以直接按客户端需要复制本地 MCP 配置，详见[接入 AI Agent](./ai-workflow.md)。

> [!IMPORTANT]
> 页面不会二次回显明文凭据。若遗失凭据，可在 **我的工作空间** 对应项目空间上点击 **续期并更换接入包** 重新生成（旧凭据会同步失效）。切勿将 `kubeconfig.yaml`、`kubeberth.env` 或含 Token 的 MCP 配置提交到 Git 或粘贴给 AI 对话上下文。

## 4. 先核对授权范围 {#verify}

已配置内置受控 MCP（`/mcp`）时，先让本地编程助手执行只读自检：

> 只调用 `get_space_context`，列出成员、集群、项目空间、命名空间、允许的操作与写入限制。不要修改任何资源，也不要读取或输出本地凭据文件。

确认返回的成员、空间和 `namespace` 与接入卡片一致，且 `permissions.allowWrite` 与 `permissions.allowPortForward` 为 `true`。若 `directWritesRestricted` 为 `true`、空间处于休眠或命中生产保护，请先停止并联系管理员核对。

接着在终端用接入包的 `kubeconfig.yaml` 验证受控代理连通性（若已执行 `install-ai-env.sh`，也可 `source ~/.kubeberth/spaces/<namespace>/kubeberth.env`；显式保留 `--kubeconfig` 可避免误用本机其他高权限集群配置）：

```bash
kubectl --kubeconfig ./kubeconfig.yaml config view --minify -o jsonpath='{..namespace}{"\n"}'
kubectl --kubeconfig ./kubeconfig.yaml get pods
```

**完成标志**　输出的命名空间与 `hello-dev` 一致，且能正常查询 Pod（空白空间返回 `No resources found` 属于正常现象）。

## 5. 受控部署第一个应用 {#deploy}

部署前请确认集群节点可拉取 `nginx:1.27-alpine` 镜像。KubeBerth 的内置 MCP 负责查询上下文、诊断与发起资源申请；创建原生工作负载与 Service 通过受控 `kubectl` 经护栏代理提交（若尝试直建 PVC、直建 `NodePort`/公网路由或挂载 `hostPath`，护栏代理会返回 `403` 并提示改走 `request_storage` / `request_route` 正规申请流程）。

在开发空间提交以下最小 Deployment 与 `ClusterIP` Service：

```bash
kubectl --kubeconfig ./kubeconfig.yaml create -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kb-hello
spec:
  replicas: 1
  selector:
    matchLabels: {app: kb-hello}
  template:
    metadata:
      labels: {app: kb-hello}
    spec:
      automountServiceAccountToken: false
      containers:
        - name: web
          image: nginx:1.27-alpine
          ports:
            - containerPort: 80
          resources:
            requests: {cpu: 25m, memory: 32Mi}
            limits: {cpu: 100m, memory: 64Mi}
          readinessProbe:
            httpGet: {path: /, port: 80}
---
apiVersion: v1
kind: Service
metadata:
  name: kb-hello
spec:
  type: ClusterIP
  selector: {app: kb-hello}
  ports:
    - port: 80
      targetPort: 80
YAML
kubectl --kubeconfig ./kubeconfig.yaml get pods -l app=kb-hello
kubectl --kubeconfig ./kubeconfig.yaml get service kb-hello
```

**完成标志**　Pod 的 `READY` 变为 `1/1`，`kb-hello` Service 类型为 `ClusterIP`；回到管理控制台打开 **项目空间 → `hello-dev`**，可在空间内查看服务状态、按需读取 Pod 日志、发起 Kaniko 源码构建以及进入版本发布入口。

![项目空间详情（beta.6 界面与示例数据）](/media/console/spaces.webp)

*图：项目空间视图，统一查看服务状态、日志、源码构建与版本入口（beta.6 界面，示例数据）。*

## 6. 本机验证、测试验收、审批上线与查审计 {#check}

### 6.1 本机端口转发自测

在开发机终端通过受控代理启动本地端口转发（选用本机空闲端口，以下以 `18081` 为例）：

```bash
kubectl --kubeconfig ./kubeconfig.yaml port-forward --address 127.0.0.1 service/kb-hello 18081:80
```

在浏览器访问 `http://127.0.0.1:18081` 或另开终端执行 `curl --fail -I http://127.0.0.1:18081/`，确认返回 HTTP 200 与 Nginx 欢迎页后按 `Ctrl+C` 结束转发。

### 6.2 测试验收与生产审批上线

当应用准备跨环境交付时，无需给 AI 开放测试或生产集群的直写权限，直接在控制台走三段式发布闭环（完整细节见[发布晋级与 Helm 交付](./releases.md)）：

1. **打包版本并推测试**：团队管理员或平台管理员打开左侧 **版本发布**（`#/releases`）→ **新建发布通道**，关联同一团队的开发、测试、生产空间并开启 **生产发布前必须通过测试验收**。进入通道后点击右上角 **打包新版本**（如 `v1.0.0`），核对测试 YAML 差异后点击 **升级测试**。
2. **测试验收**：测试成员登录 **我的工作空间**（`#/portal`），在 **当前可体验与待验收版本** 卡片查看测试空间与访问入口（集群内服务可配合网关预览路由或端口转发验证），实测通过后反馈给发布经办人；经办人在 **版本发布** 点击 **确认验收**（平台会复核测试空间工作负载就绪度与 Service 后端）。
3. **生产审批下发与线上核验**：验收通过后预览生产 YAML 差异，团队负责人点 **申请上线** 提交审批单（负责人不能自批生产发布）；平台管理员或运维在左侧 **审批中心 → 待审批**（`#/approvals`）核对变更范围后点击 **批准 / 审核发布**。审批通过表示**变更已批准并下发**，生产尚未确认就绪前不应视作已上线——请随后在 **版本发布** 或对应 **项目空间** 中核对就绪状态与服务后端并记录验证结果（参见[管理生产应用](./production.md)）。审批通知机器人可在 **审批中心 → 通知渠道**（`#/approvals?tab=notifiers`）统一管理。

### 6.3 核查操作审计

- **平台管理员与运维（`admin` / `ops`）**：点击左侧 **操作审计**（`#/audit`），可按项目空间、来源（`AI·MCP` / `AI·kubectl` / `控制台`）、操作者或 **仅拦截** 筛选，查到 `get_space_context` 调用、创建 `kb-hello` Deployment/Service、护栏 `403` 拦截及审批发布流水。
- **团队管理员（`lead`）**：左侧不显示全局「操作审计」菜单，可在 **项目空间 → 安全与治理 → 操作记录** 与 **审批中心 → 申请记录** 中核查本团队空间的全部操作与审批决定。

实验结束后，若不再保留开发空间的示例对象，可在核对命名空间后清理：

```bash
kubectl --kubeconfig ./kubeconfig.yaml delete service/kb-hello deployment/kb-hello
```

## 卡住时查这里 {#troubleshoot}

| 看到的情况 | 下一步 |
| --- | --- |
| 已有普通账号在 `/#/portal` 提示需要邀请码 | 未登录的 `/#/portal` 仅用于凭邀请码入组；已有账号且已开启网页登录权限时，请回到首页 `/#/` 用账号密码或 SSO 登录。 |
| 登录提示“账号或密码不正确，或未开通控制台登录权限” | 请管理员在 **团队与权限 → 成员管理** 编辑该成员，确认已勾选 **允许登录网页** 并已设置密码（未勾选的成员仅能使用 AI 接入包）。 |
| 成员打不开平台或证书报错 | 从成员电脑核对 `--public-url` 的 HTTPS 地址、证书 SAN 与接入包签发地址；修正后重新签发接入包，切勿关闭 TLS 校验。 |
| `403` 或写入受限 | 先读拒绝消息：若是空间护栏拦截 PVC / 公网路由，按提示改走[资源申请与三色审批](./guardrail-proxy.md)；若是生产保护或写入锁，改走 **版本发布** 或在生产空间发起受控变更预览。 |
| `ImagePullBackOff` 或访问失败 | 在 **项目空间** 打开目标空间点 **一键诊断**（或调用 MCP `diagnose_space`），检查镜像拉取事件与 Service 就绪后端数（`readyCount`）。 |

需要对外共享 HTTP/TCP 访问时再[配置集群网关组件](./plugins.md)；上线后的日常扩缩容、滚动重启与配置快照恢复边界见[管理生产应用](./production.md)。
