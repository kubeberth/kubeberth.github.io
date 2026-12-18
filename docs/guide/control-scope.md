# 管控范围

本页适用于 **v1.2.0**。管理员在集群、团队、空间和接入授权上配置规则，开发者与 AI 通过受控入口部署和申请资源。

## 哪些操作受管控

| 入口 | 平台检查 | 操作后查看什么 |
| --- | --- | --- |
| 接入包的 kubectl / Kubernetes 代理 | 授权是否有效、集群和命名空间范围、读写/删除/exec 等权限、生产锁、工作负载护栏 | Kubernetes 返回码、Pod 就绪状态与空间操作审计 |
| OpenAPI / MCP | 空间授权、写权限、冻结状态和资源审批策略 | 申请状态、获批卷名或路由，以及实际资源状态 |
| 控制台 | 登录角色及团队范围；管理员配置策略，审批人处理申请 | 审核人、审核时间、决定及资源结果 |

独立的集群凭据不经过 KubeBerth 代理；集群管理员仍需配置 Kubernetes RBAC 和准入控制。空间配额通过 ResourceQuota 等集群配置约束资源，不能用审批页面代替集群配额检查。

### 接入与证据的边界

如果编程助手所在工作区还可使用独立的高权限集群连接，它仍可能在平台之外访问集群。请隔离工作区凭据，另行检查网络可达性、Kubernetes RBAC 和集群准入策略。空间出站规则约束集群里的工作负载，不能隔离开发者电脑上的助手。

接入授权能说明账号及操作范围。任务标识可以关联已有操作，不证明某个人发出了某条提示。多人共用一份接入包时，无法据此区分实际操作者。请分别授权，任务标识不要包含提示原文。

受控代理无法核对空间归属或同步授权时会停止转发。被拒绝后先读原因，再走资源申请或[生产变更](./production.md)路径，不要切换到管理员的集群配置。集群不可达时，运行状态仍需核实。

## 工作负载与出口策略

默认护栏阻止直接创建 PVC、直接对外暴露、挂载宿主机目录和删除指定有状态资源，详见[护栏代理](./guardrail-proxy.md)。以下附加限制默认关闭，由管理员按空间启用：

| 设置 | 开启后的行为 |
| --- | --- |
| `restrictSecrets` / `allowedSecrets` | 工作负载只可引用许可清单内的 Secret；空清单拒绝全部引用。许可引用不授予直接读取权限 |
| `restrictServiceAccounts` / `allowedServiceAccounts` | 工作负载只可使用许可账户；省略账户名时按 `default` 检查；空清单拒绝全部账户 |
| `disableServiceAccountAutomount` | Pod 模板必须显式设置 `automountServiceAccountToken: false`，同时拒绝 projected ServiceAccount 凭据卷 |
| `restrictEgress` | 为命名空间内全部 Pod 下发 `kubeberth-space-egress`，只放行到 `kube-system` 的 TCP/UDP 53 |

引用限制检查 Pod、ReplicationController、Deployment、StatefulSet、DaemonSet、ReplicaSet、Job 和 CronJob 的完整模板，包括容器、init 容器、环境变量、卷和镜像拉取凭据引用。启用引用或自动挂载限制后，使用完整清单执行 `kubectl create` 或 `kubectl replace`；代理拒绝无法可靠检查的 PATCH、server-side apply、自定义控制器及 ServiceAccount 修改。既有 Pod 不会因此自动重建，外部控制器需另行管理。

出口限制需要 CNI 支持 NetworkPolicy，可能中断数据库、外部 API 或 NodeLocal DNS。管理员启用前应检查业务依赖，启用后实际测试 DNS 与所需连接。其他 NetworkPolicy 的允许规则会叠加。`egressPolicyStatus: submitted-enforcement-unverified` 表示策略已提交，不能据此判断连接已阻断；`disabled` 表示平台策略关闭。关闭限制时，平台只移除它为该空间创建的策略。

## 显式任务与审批记录

操作员可为一次任务指定短标签，以便在审计中查询：

- OpenAPI / 代理使用 `X-KubeBerth-Task-ID`，MCP 工具使用 `taskId`。
- 标签匹配 `[A-Za-z0-9][A-Za-z0-9._-]{0,63}`；不同入口同时给出标签时必须一致。
- 任务按空间、发起凭据记录和标签关联，不同成员或凭据的同名任务不会合并。没有标签的旧记录不自动归入任务。

原生 kubectl 可复用已签发的 HTTPS kubeconfig，并通过任务路径提交操作。下列地址仅含示例域名和集群 ID，不含授权信息：

```bash
kubectl --kubeconfig "${KUBECONFIG:?请先配置已签发的客户端配置路径}" \
  --server https://kb.example.com/k8s-proxy/CLUSTER_ID/tasks/deploy-01 get pods
```

`--raw` 不适用这一任务路径用法。任务详情与接口字段见[OpenAPI / MCP 参考](../reference/openapi-mcp.md#显式任务审计-v1-1-0-正式版)。

审批记录显示申请人、空间、提交时间、审核人、审核时间和决定。批准后仍需检查 PVC 绑定、路由可达及应用就绪。任务标签由调用方提供，不证明操作者一定是 AI，也不证明业务成功；同空间内相近时间的操作不能当作审批因果链。租期届满记录不等于资源已回收。

## 资源用量与闲置排查

管理员可按团队、空间和空间负责人查看资源治理；团队负责人限本团队，其他成员限本人拥有的空间。`GET /api/v1/governance` 接受 `clusterId` / `teamId` 筛选，返回 `sampledAt`、`spaces` 和 `memberBasis: space_owner`。负责人归属不同于逐个资源的创建者归属，同集群/命名空间的库存别名只计一次。

| 字段 | 读数含义 |
| --- | --- |
| `usage.cpuRequestMilli` / `usage.memRequestBytes` | 活跃 Pod 的 CPU / 内存请求量，单位为毫核 / 字节；不是实际消耗 |
| `usage.cpuActualMilli` / `usage.memActualBytes` | 实际指标；某一维度缺少完整有效采样时，该维度为 `null` |
| `usage.pvcRequestBytes` | PVC 申请容量；不是应用数据量或文件系统已用容量 |
| `usage.podCount` / `usage.runningPods` | 活跃 / 运行中的 Pod 数；库存不可用时为 `null` |
| `metricsCoverage.expectedPods` / `cpuMeasuredPods` / `memoryMeasuredPods` | 应覆盖 Pod 数与 CPU / 内存各自的覆盖数 |
| `metricsCoverage.oldestSampleAt` / `newestSampleAt` | 实际采样时间范围；与快照收集时间 `sampledAt` 分开 |
| `missing` / `candidates` | 缺失来源与需要人工检查的线索 |

解释读数前先检查覆盖数、采样时间和缺失来源。部分采样不会作为完整合计；确认没有活跃 Pod 时，可由空库存得出实际值零。缺失指标则保留未知，不能据此判断零负载或闲置。

休眠、无运行实例、未挂载卷或较早的活动记录只提供排查线索。负责人应结合观测窗口和工作负载用途决定如何处理；平台不会据此自动回收资源。

## 重复申请与并发审批

同一成员对相同目标重复申请时，平台可返回已有的待审批或已批准申请。多个审批人同时批准，或批准与拒绝同时发生时，受保护的申请处理按集群串行，后续决定不能覆盖已完成的决定。等待其他操作超时会返回 409，可稍后查询申请再重试。

SQLite 文件锁适用于访问同一本地数据库文件的进程；PostgreSQL / MySQL 使用连接级锁。不要把这些保护理解为数据库与 Kubernetes 之间的跨系统事务或高可用保证。资源已创建但记录更新失败、数据库连接中断等情况，仍需管理员核对实际资源和申请后处理。

## 部署前检查

管理员先在开发空间核对授权范围和配额，再分别尝试一项允许操作与一项被禁止操作；检查响应码、资源状态和审计。启用 Secret/账户限制时，用允许和未允许的名称提交完整工作负载；启用网络限制时，检查 DNS 和应用依赖的实际连通性。

已完成的环境测试及其版本见[兼容性与升级](./compatibility.md)。[v1.0.2 实测教程](./field-test.md)保留原版本；[浏览器体验](../experience.md)用于了解流程，不连接真实集群。

<span id="integration-evidence"></span>
<span id="rc-cluster-check"></span>
<span id="resource-round3"></span>

历史测试记录已集中到[兼容性实测表](./compatibility.md#integration-evidence)。

<!-- Preserve existing section links. -->
<span id="管控范围与验证清单"></span>
<span id="谁来做-验证到哪里"></span>
<span id="范围与证据状态"></span>
<span id="正式版源码契约"></span>
<span id="显式任务"></span>
<span id="最小验证步骤"></span>
<span id="权限与配额"></span>
<span id="工作负载-secret-与-serviceaccount-正式版"></span>
<span id="网络限制-正式版"></span>
<span id="显式任务关联与审批记录-正式版"></span>
<span id="团队、空间与负责人用量和闲置排查"></span>
<span id="并发验收"></span>
<span id="验收记录与发布门槛"></span>
