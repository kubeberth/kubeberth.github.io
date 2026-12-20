# 首次部署指南

**先跑通一个开发应用。** 用一份限定在开发空间的授权启动 Nginx，在本机看到欢迎页，再去控制台查到部署记录。整个示例用不到公网入口、持久卷或生产集群。

| 你手上有什么 | 从哪里开始 |
| --- | --- |
| 一套开发集群或一台空白 Linux 主机 | [1 · 安装平台](#install) |
| 已能登录控制台的管理员账号 | [2 · 开放开发环境](#team) |
| 团队邀请链接 | [3 · 领取空间](#claim) |
| 已签发的开发接入包 | [4 · 验证授权](#verify) |

## 1. 管理员配置开发集群 {#install}

先按[安装说明](./quickstart.md#install)安装 KubeBerth 测试版 **v0.1.0-beta.2**。运行 `kubeberth version` 核对版本，再选择一条路径。

- **已有开发集群**。确认当前上下文指向开发集群，按 [2A](./quickstart.md#existing) 启动 `kubeberth serve`。首次自动接入的集群名为 `host-cluster`。
- **空白 Linux 主机**。按 [2B](./quickstart.md#empty-host) 预览 `init-cluster` 会安装的组件，确认后再去掉 `--dry-run` 执行。已有集群请走 2A。

在受限网络打开控制台，本机默认访问 [127.0.0.1:8080](http://127.0.0.1:8080)。新库按页面提示创建首个平台管理员。远程主机默认只监听本机时，先通过 SSH 隧道访问。邀请异地成员前配置[团队可访问的 HTTPS 地址](./quickstart.md#团队部署与维护)，核对 `--public-url`。

**完成标志**　按所选路径运行 `kubeberth doctor`，数据库和 Kubernetes API 两项均显示 `[ OK ]`，**集群管理** 中的目标集群显示 **已连接**，环境为 **开发**。若缺少集群，在 **接入已有集群** 中补充。

## 2. 管理员开放开发环境 {#team}

打开 **团队与权限**，按顺序检查下面三处。已有合适的团队和模板可以复用。

1. 打开 **团队与审批人 → 新建团队**，填写团队名称、审批人和联系方式，点 **保存**。如需委派团队负责人，请按[管理员指南](./admin-handbook.md)配置成员角色。
2. 打开 **开发环境模板 → 新建开发环境模板**，选择开发集群，在 **授权预设** 选 **应用部署（禁止在容器内执行命令）**。为示例留出至少 100m CPU、64Mi 内存和一个 Pod 的可用配额，点 **新建**。
3. 打开 **团队邀请 → 生成团队邀请码**，核对团队，将角色选为 **开发**，检查 **最大使用次数** 和 **有效天数**，点 **新建**。在邀请列表点 **复制邀请链接**，私下交给对应成员。

**完成标志**　模板表单没有团队选择器。平台管理员创建的模板默认面向所有团队。请用独立浏览器配置或无痕窗口，以目标团队成员身份打开邀请链接并加入团队。在 **我的开发环境** 核对团队名称和 **申请开发环境** 下的模板。若要核实其他团队是否也能看到模板，请用该团队的成员账号分别检查。若模板缺失，请核对模板、目标集群和每人活跃上限。详见[管理员指南](./admin-handbook.md)。

## 3. 成员领取空间 {#claim}

首次打开邀请链接时，核对团队和角色，填写用户名并点 **加入团队**。已加入的成员直接进入 **我的开发环境**，选择模板，填写 **应用名称**，点 **申请开发环境**。点 **下载接入包（.zip）**，解压到只有本人可读、位于项目目录之外的私有目录。如需 MCP，另点 **复制 MCP 配置（含凭据）**，仅粘贴到受信任的本地客户端。私有 CA 需要在该客户端[单独配置信任](./compatibility.md#in-development)。

**完成标志**　接入卡片显示空间和命名空间，解压目录中有 `kubeconfig.yaml`。网页和 CLI 选一种即可，重复申领会创建新空间。不要把配置文件发给助手或放进代码仓库。[客户端接入说明](./ai-workflow.md)

## 4. 成员先核对授权 {#verify}

已配置 MCP 时，可以先让编程助手执行以下只读任务。

> 只调用 get_space_context，列出成员、集群、空间、命名空间、允许的操作与写入限制。不要修改资源或输出接入配置。

确认返回的成员、空间和命名空间与接入卡片一致，并核对 `permissions.allowWrite` 和 `permissions.allowPortForward`。若 `directWritesRestricted` 为真、空间正在休眠或目标为生产空间，先停止，联系管理员确认。开发集群里也可能有生产空间。

下面的命令使用接入包中的 kubectl 配置。请先安装 kubectl，在解压目录打开终端。保留每条命令的 `--kubeconfig` 参数，避免用到电脑上的其他集群授权。

```bash
kubectl --kubeconfig ./kubeconfig.yaml config view --minify -o jsonpath='{..namespace}{"\n"}'
kubectl --kubeconfig ./kubeconfig.yaml get pods
```

**完成标志**　命名空间与接入卡片一致，能列出 Pod。空空间提示 `No resources found` 属于正常结果。若未使用 MCP，先与管理员确认该授权允许部署和端口转发。

## 5. 部署第一个应用 {#deploy}

部署前请管理员确认节点能启动容器、能获取示例镜像。即使节点显示“就绪”，容器仍可能因拉取镜像超时而无法启动。这个 Nginx 示例无需存储卷，做[订单演练](./pilot.md)时还要单独检查存储组件。

让已配置受限 kubectl 工具的助手执行，或由成员在同一个终端操作。当前 MCP 可查询环境、诊断问题和申请资源，创建下面两个对象需要 kubectl。示例用一个新的开发空间，镜像需可拉取。若已有同名资源，换用空白空间。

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

**完成标志**　Pod 的 `READY` 变为 `1/1`，服务类型为 `ClusterIP`。首次拉取镜像可能需要等待，重复最后两条查询即可。若只有一个对象创建成功，先核对实际资源，再单独补齐缺失对象。

## 6. 访问应用并核对记录 {#check}

在刚才的终端启动端口转发并保持运行。

```bash
kubectl --kubeconfig ./kubeconfig.yaml port-forward --address 127.0.0.1 service/kb-hello 18080:80
```

打开 [本机示例应用](http://127.0.0.1:18080)，或在另一个终端执行 `curl --fail -I http://127.0.0.1:18080/`。随后请管理员到 **操作审计** 按空间筛选，分别查看创建工作负载和创建服务的记录。若用 MCP 执行过权限检查，还可查看 `get_space_context` 调用。审计中的 MCP 来源表示调用渠道，成员来自接入授权。

**完成标志**　看到 Nginx 欢迎页或 HTTP 200，能核对到对应成员和两个资源的操作结果。按 `Ctrl+C` 停止本机转发。应用会留在开发空间，确认不再使用时，在原目录核对命名空间和对象归属后再清理本次创建的两个对象。

```bash
kubectl --kubeconfig ./kubeconfig.yaml delete service/kb-hello deployment/kb-hello
```

## 卡住时查这里 {#troubleshoot}

| 看到的情况 | 下一步 |
| --- | --- |
| 成员打不开平台或证书报错 | 从成员电脑核对 HTTPS 地址、证书和接入包的签发地址。更正后重新签发。 |
| 403 或写入受限 | 先读拒绝原因，核对模板和空间。若提示申请存储或路由，按[申请和审批流程](./guardrail-proxy.md)提交，批准后确认实际结果再继续。 |
| `ImagePullBackOff` | 在 **项目空间** 打开目标空间，点 **诊断空间** 查看 **告警事件**，换用集群可拉取且团队批准的镜像。 |
| Pod 就绪但访问失败 | 用 `diagnose_space` 查看服务可用后端数 `readyCount`，核对标签、端口、转发权限和本机端口占用。 |

需要共享访问时再[配置网关](./plugins.md)。准备上线时，把开发空间、镜像版本和验证结果交给团队负责人、管理员或运维，由其在 **版本发布** 创建版本并[安排测试验收和生产审批](./releases.md)。值班人员可查阅[生产应用手册](./production.md)。
