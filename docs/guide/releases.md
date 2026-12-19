# 发布晋级与 Helm 交付

把开发空间的应用清单保存为一个版本，在测试空间验收，再由审批人决定是否发布到生产。下面以 `crm` 通道的应用版本 `v1.0.0` 为例。

**Dev 定版 → Test 验收 → Prod 审批 → 验证应用**

## 建立发布通道

在 **版本发布 → 新建发布通道** 中绑定 Dev、Test、Prod 三个空间。各阶段必须选择同一团队的不同空间。选定生产目标且要求测试验收时，请同时指定测试空间。生产目标在绑定时即受到保护。可选的额外写入锁会在发布后开启，即使解除绑定也能保留。

同一版本在不同空间可以使用不同配置。先准备目标空间的 Secret，确认引用的键名都存在，再填写名称映射。

| 配置示例 | Test | Prod |
|---|---|---|
| 副本数 | 1 | 3 |
| HTTPRoute 主机名 | `crm-test.example.com` | `crm.example.com` |
| Secret 名称映射 | `crm-dev=crm-test` | `crm-dev=crm-prod` |

生产配置还可指定容器 CPU 和内存上限、镜像仓库前缀。替换仓库前缀只改写镜像地址，请先确认目标仓库已有对应镜像。

## 检查并创建发布版本

1. 通过 `GET /openapi/v1/readiness` 或 MCP 工具 `check_delivery_readiness` 查看 `hazards`。重点检查 `hostPath`、使用 `latest` 的镜像、缺少健康探针、疑似中间件缺少持久卷，以及需要写入迁移脚本的手工操作。自检是独立步骤，定版时不会自动强制执行。
2. 在发布通道右上角点 **创建发布版本**，填写 `v1.0.0`。版本包含 Deployment、StatefulSet、Service、应用 ConfigMap、引用的 PVC 声明、带迁移标记的 Job 和非临时 HTTPRoute。限时预览路由和 TCPRoute 需在目标环境另行申请。
3. 点 **查看测试变更**，核对目标清单。KubeBerth 尝试从 Pod 状态解析镜像摘要，未解析到时会保留原引用。若要求测试和生产使用同一镜像，请确认每个容器和初始化容器的镜像都带有 `@sha256:`。如有遗漏，先在 Dev 修正并重新定版。

::: tip 同名 PVC 的处理
目标空间已有同名 PVC 时沿用该卷，缺少时尝试按声明创建。发布不会复制开发环境的卷数据。上线前请检查目标存储类、容量和数据初始化方案。
:::

## 验收并申请上生产

1. 点 **部署到测试环境**。带 `pre-install` 或 `pre-upgrade` 标记的迁移 Job 先于其他清单运行，每个最多等待 90 秒。它们依赖的配置、密钥和卷需提前就绪。
2. 在目标空间检查 Pod 和服务，完成业务验收后点 **测试验收通过**。通道启用了验收要求且绑定了 Test 时，未验收的版本无法申请上生产。
3. 点 **查看生产变更** 核对生产配置，再点 **申请生产发布**。生产发布会进入[审批中心](./tri-color-approvals.md)。配置通知渠道后，审批人还可收到群通知。
4. 审批通过后，平台先检查并保存已有配置，再下发清单。首次发布前没有可保存对象时不会生成空快照。清单下发后仍需确认应用就绪。

例如，使用有目标空间查看权限的 kubeconfig 检查名为 `crm` 的 Deployment。将 `$PROD_NAMESPACE` 设为生产命名空间。

```bash
kubectl --kubeconfig "$PROD_KUBECONFIG" -n "$PROD_NAMESPACE" rollout status deployment/crm --timeout=2m
```

出现 `successfully rolled out` 表示 Deployment 滚动更新完成。再访问业务入口，确认关键业务操作可用。

## 回滚能恢复什么

**已有发布前快照的已部署版本**可在对应版本的生产栏发起配置恢复。平台会重新应用快照中的 Deployment、StatefulSet、Service 和 ConfigMap。恢复时间取决于集群调度、镜像拉取和应用启动。

::: warning 上线前单独准备数据恢复方案
快照不包含 PVC 数据、数据库迁移、Secret 或网关路由，也不会删除发布后新增的资源。无法完整读取或保存已有配置时停止发布。涉及数据库变更时，请先验证备份和迁移回退方案。发布失败后请检查已应用的资源和迁移结果。
:::

恢复前先预览涉及的整个空间的对象，填写原因并按权限执行。详见[生产应用管理](./production.md)。

## 导出 Helm Chart 或离线包

在发布卡片点 **导出 Helm 包**。以 `crm-1.0.0.tgz` 为例，使用 Helm 3 检查内容并预览渲染结果。

```bash
helm show chart ./crm-1.0.0.tgz
helm template crm ./crm-1.0.0.tgz --namespace crm-test
```

第一条命令显示 Chart 名称与版本，第二条在本地渲染清单。Chart 引用镜像，镜像文件需另行准备。

在断网环境交付时，可在能拉取镜像的环境通过控制台 API `POST /api/v1/charts/{id}/offline-bundle` 为已归档的 Chart 生成离线包。核对包内镜像清单和目标架构，再用 [`kubeberth deliver`](../reference/cli.md#kubeberth-deliver) 加载。

继续阅读[插件安装与离线导入](./plugins.md)。


[平台版本说明](./changelog.md) · [环境兼容性](./compatibility.md) · [浏览器体验](../experience.md)
