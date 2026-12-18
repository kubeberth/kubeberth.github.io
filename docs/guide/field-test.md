# 实测：从存储申请到一次 HTTP 响应

本案例先使用官方 **v1.0.2** 发行文件，在一台新建的 Ubuntu 主机完成受控开发空间部署，再用临时隔离的开发版补验权限与 TLS。下文第 1–5 节记录正式版实测，第 6 节单列**尚未发布**的开发版结果。先核对存储挂载和 HTTP 响应，再决定如何扩展到团队环境。

## 实测环境与范围

| 项目 | 本次环境与结果 |
| --- | --- |
| 日期 | 2026-12-18 |
| 控制平面 | 官方 v1.0.2，Linux AMD64，发行附件 SHA-256 校验一致 |
| 主机与集群 | 单节点 Ubuntu 24.04；k3s v1.37.4+k3s1 |
| 存储 | local-path，WaitForFirstConsumer |
| 应用 | nginx:1.27-alpine，一副本；请求 25m CPU / 32Mi，限制 100m / 64Mi |
| 开发部署 | 受控代理创建 Deployment 与 ClusterIP Service；Pod 1/1，rollout 成功 |
| HTTP 与数据 | 已挂载卷的文件和实际 Service 响应均为 `KubeBerth storage trial v1` |
| 晋级演练 | 同一单节点集群内三个命名空间；Test → QA → Prod 通过，冻结后写入被拒绝 |
| 控制平面 HTTPS 与恢复 | 原机独立目录恢复后，显式 CA 读取成功；systemd 重启后 active/enabled，原应用 HTTP 仍可用 |

这是一个环境的一次结果，不构成完整版本兼容性矩阵。无需环境可以先[体验示例流程](../experience.md)。

## 1. 安装，并处理网络失败

按[快速开始](./quickstart.md)安装。首次管理员注册前保持管理入口只对本机或受限网络开放；服务器通过 SSH 隧道访问本机回环地址。HTTP 仅用于本机回环验证，团队与远程访问应使用 HTTPS。

本次官网安装脚本可达，但服务器下载 GitHub 发行文件未完成；尝试的第三方代理也未能解析。最终在工作站从[官方 v1.0.2](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.2)下载 Linux AMD64 文件和 `sha256sums.txt`，校验后传入服务器，再次校验一致后安装。没有自动切换第三方代理。

```bash
sha256sum -c sha256sums.txt --ignore-missing
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
kubeberth version
```

只对已经下载的对应附件执行校验，确认该文件显示 `OK` 后再安装。macOS 工作站可使用 `shasum -a 256` 与官方文件逐项比对。

集群使用 Rancher 国内源部署 k3s，节点配置了可达的镜像源。不要从平台启动成功推断容器镜像也可拉取；先确认节点、存储和应用镜像。设置方式依目标网络而定。本机已有 Gateway API v1.7.0，未执行 v1.0.2 `init-cluster` 对旧版 CRD 的强制覆盖，也未验收 Envoy Gateway 或公网路由。

## 2. 创建空间并验证资源审批

管理员接入集群、创建允许部署的开发空间模板，再按[接入 AI 助手](./ai-workflow.md)领取空间配置。本次将自动批准存储上限设为 **1 GiB**；这是本案例的规则，与在线体验的示例阈值不同。

| 动作 | 实际结果 |
| --- | --- |
| 通过受控代理直接创建 PVC | HTTP 403，未绕过资源申请 |
| 申请 1 GiB 存储 | 自动批准，卷后续 Bound 并挂载到应用 |
| 申请 2 GiB 存储 | 先 pending，经管理员批准变为 approved |
| 未挂载的 2 GiB 卷 | PVC Pending；存储类等待首个消费者，不代表审批失败 |

本次通过 OpenAPI `POST /openapi/v1/requests` 提交资源申请并查询状态，应用则通过受控 Kubernetes 代理 API 创建。没有使用 MCP 完成本次实测。用 MCP 的 `request_storage` 与 `get_request_status` 可以按相同流程操作，但属于便于复现的替代入口，需单独验证。等待批准后读取实际 `claimName`。申请批准与卷已绑定是两种状态，均应检查。完整接入 URL 路径可能含授权信息，不要打印、截图或粘贴到对话中。

## 3. 部署应用并验证 HTTP

下载清单已通过 YAML 解析及无集群的初始化脚本验证：首次写入以真实换行结束，已有 `index.html`（包括空文件）保持原样。该本地检查不替代镜像、挂载或集群部署验证。

可复制[最小应用清单](/examples/storage-trial.yaml)复现存储挂载；它是便于复现的示例，不包含任何接入配置。先申请一个全新、专用于本教程的空测试卷，将清单中的 `trial-content` 替换为该卷实际获批的 claimName，将 `$DEV_NAMESPACE` 设为开发命名空间，使用自己的受控 kubeconfig。样例在容器启动时仅在 `index.html` 不存在时写入示例内容，不需要 exec；不要挂载业务卷。以下 kubectl 命令是可复现替代步骤，本次实际使用受控 API 下发清单。

```bash
kubectl --kubeconfig ./kubeconfig.yaml -n "$DEV_NAMESPACE" apply -f storage-trial.yaml
kubectl --kubeconfig ./kubeconfig.yaml -n "$DEV_NAMESPACE" rollout status deployment/storage-trial --timeout=2m
kubectl --kubeconfig ./kubeconfig.yaml -n "$DEV_NAMESPACE" port-forward service/storage-trial 18081:80
```

端口转发是建议的本机复现方式，本次未单独验证该代理路径。保持运行后另开终端：

```bash
curl -fsS http://127.0.0.1:18081/
```

本次由管理员在可信集群上下文读取挂载文件，并在服务器直接请求 ClusterIP Service，返回 `KubeBerth storage trial v1`。同时检查 PVC 为 Bound、Pod 为 1/1；仅看到清单已下发不足以确认应用可用。默认 deploy 角色允许端口转发但不允许 exec；若模板禁用端口转发，请管理员通过可信上下文验证 Service，勿扩大权限来跳过验证。

## 4. 测试与生产命名空间晋级

本次在**同一单节点集群的三个命名空间**演练发布，不代表独立生产集群或高可用环境已经验证。

| 操作 | 实际结果 |
| --- | --- |
| QA 前申请生产 | HTTP 400，未跳过测试验收 |
| 推送 Test | HTTP 200；目标卷 Bound，业务 HTTP 返回示例内容 |
| 标记 QA 验收 | HTTP 200 |
| 申请生产 | HTTP 202，进入 pending |
| 管理员批准 | HTTP 200；Prod rollout 成功、卷 Bound、HTTP 返回示例内容 |
| 生产冻结后受控 PATCH | HTTP 403，写入被拒绝 |

实际申请和晋级通过平台 API 完成。QA 签字接口要求 admin、ops 或本团队 lead；普通 qa 角色及空间接入包不能直接签字。发布通道默认要求 Test 验收并自动冻结 Prod，但这些选项可配置，复现前应确认已启用。人工使用控制台或 MCP 操作时，仍需按[发布晋级](./releases.md)逐项检查测试、Diff 和审批结果。各环境需各自准备数据；PVC 定义晋级不复制数据。

冻结拦截的是空间接入包经受控代理发起的创建、更新、PATCH、删除及 exec/attach，也拒绝新的 OpenAPI 资源申请；它不冻结应用自身的数据写入，不阻止管理员通过可信集群上下文操作。端口转发不在冻结拦截列表内，仍取决于接入包权限。本次只实测了冻结后的受控 PATCH 返回 403。

## 5. HTTPS 控制平面与恢复验证

**控制平面配置与恢复验证，与上述 Prod 命名空间发布演练是两件事。** 本次用官方 v1.0.2 `backup` 命令生成权限 0600 的归档，将数据库及匹配加密材料恢复到原机的独立数据目录；先停止原控制平面，再启动仅回环监听的自签名 TLS systemd 服务。默认不信任自签名证书的客户端拒绝连接（curl 60）；显式配置公开 CA 的 Python HTTPS 请求返回 200，读回 3 个空间、5 条申请和 1 个发布通道。这验证了该客户端的证书信任，不代表 v1.0.2 生成的 kubeconfig 启用了证书校验。

systemd 服务重启后为 active/enabled，原 Prod 应用 rollout 与 HTTP 内容检查仍通过；未执行整机重启。二次备份在隔离目录解压后，SQLite `PRAGMA integrity_check` 返回 `ok`，核对到 3 个空间、5 条申请、1 个发布通道、1 个发布版本及 4 条审计记录。这是离线检查，未再次启动该副本，也不等于完整审计复核。数据库、主密钥、TLS 私钥和归档的权限均为 0600。

本轮不覆盖外部域名证书、高可用、独立生产集群或 PVC 业务数据恢复，不承诺恢复时间或数据损失窗口。团队上线前继续按[HTTPS 与维护配置](./quickstart.md#团队部署与维护)和[兼容性与恢复](./compatibility.md)验证。

本次还发现 kubelet 初始只监听回环时 metrics 不就绪，改为受保护的私网监听后 metrics API 正常。这不要求开放公网 kubelet 或管理入口。

## 6. 区分正式版风险与未发布开发版补验 {#release-boundaries}

**v1.0.2 已发布版仍有以下风险，不能用开发版结果代替：**

- OpenAPI 资源申请缺少写权限检查，只读接入包在未冻结空间仍可能提交申请并触发自动批准。
- 生成的 HTTPS kubeconfig 跳过服务端证书校验；正式版 CLI 也没有 `--ca-file` 参数。使用 HTTPS 不等于客户端已验证服务端身份。
- CLI 生成的 `SKILL.md` 含授权信息，却默认以 0644 创建；接入资料应限制为仅本人可读。HTTP kubeconfig 的 URL 路径也含授权信息，不要展示或分享。

临时隔离的 **`v1.0.2-dev.20261218-governance` 尚未发布**，仅补验了以下行为，不能作为正式版下载或升级说明：

| 检查 | 开发版服务器实测结果 |
| --- | --- |
| HTTPS 接入包 | 附公开 CA，未设置跳过证书校验；实际 `kubectl get pods` 成功 |
| 移除 CA 的负向检查 | 客户端拒绝连接 |
| 只读身份申请存储 | HTTP 403 |
| 有写权限者申请 2 GiB | 先 pending；管理员驳回后，查询返回 rejected |

开发源码还收紧了接入资料文件权限，并将新技能说明改为环境占位符；这些生成器改动不列为上述服务器实测结论，旧接入包仍视为敏感，见[接入说明](./ai-workflow.md#skill-safety)。MCP、受控端口转发及完整的新用户接入流程仍需单独验证。

## 7. 收尾与授权撤销

最终通过正式版 HTTPS 接口再次读到 3 个空间、5 条申请与 4 条审计记录，Prod 冻结状态保持启用。4 个临时试验授权全部撤销；管理员退出后，同一会话再次访问返回 401。随后生成权限 0600 的最终官方备份；历史归档仍是敏感恢复材料，不公开分发。

期间使用未发布开发 CLI 的 `reset-password --password-stdin` 恢复本次试验账户。先在隔离恢复副本验证完整性及旧版可读性，再执行该产品命令；未直接改库，未用开发服务替换正式 v1.0.2。密码仅经可信程序在内存中传给标准输入。此操作不构成所有版本数据库兼容性承诺，参见[CLI 的版本边界](../reference/cli.md#kubeberth-reset-password)。

开发版临时服务、命名空间与数据均已清退，临时授权撤销，正式服务保留 v1.0.2。从工作站连接本次受保护的管理端口均失败，正式平台仅监听回环；这不代表公网应用路由已验证。
