# 多环境发布晋级与 Helm 交付

AI 辅助开发的核心特征是**高频迭代与快速试错**。为了既不束缚开发效率、又保证测试与生产环境的确定性，KubeBerth 内置了 **`Dev → Test → Prod` 不可变发布晋级体系** 以及 **白盒标准 Helm v3 交付能力**。

---

## 1. 发布晋级全链路

```text
[ Dev 开发空间 ]  ──(1. 自检 & 定版 v1.0.0)──▶  [ Test 测试环境 ]  ──(2. 验收通过)──▶  [ Prod 生产环境 ]
  AI 可控迭代                                    不可变 Digest 锁定                      🔴 飞书/钉钉红灯审批
  绿灯自动审批                                    独立 Test Vault 覆写                    + 自动快照 + 生产锁
                                                 禁止 AI 直接写入                        + 10s 秒级回滚
```

### 步骤 1：交付前规范自检（Readiness Audit）

在从开发环境定版前，可通过控制台或 `GET /openapi/v1/readiness`（MCP 工具 `check_delivery_readiness`）执行合规扫描，自动识别：
- 是否仍使用不稳定的 `:latest` 镜像标签；
- 是否存在违规 `hostPath` 挂载；
- 工作负载是否缺少存活/就绪探针（`livenessProbe` / `readinessProbe`）；
- 有状态工作负载是否缺少持久化存储声明。

### 步骤 2：从 Dev 定版（Cut Immutable Release）

自检通过后，在 **发布晋级** 页面点击 **从 Dev 定版**（如 `v1.0.0`）：
- 自动捕获当前空间的工作负载、`Service`、`ConfigMap`、Gateway API 路由及数据库迁移钩子；
- 自动将容器镜像锁定为不可变 **`sha256` 摘要（Digest）**，保证 Dev、Test、Prod 运行完全一致的二进制镜像。

### 步骤 3：分环境差异覆写（Overlay）

为 `Test` 和 `Prod` 独立配置环境差异，无需手工拷贝修改原始清单：
- 副本数与 CPU / 内存资源配额；
- 目标环境的 Gateway API 域名与路由规则；
- 目标环境各自的 **Secret Vault 密钥映射** 与持久化存储卷绑定；
- 数据库迁移 `InitContainer` / `Pre-Upgrade Job` 优先执行策略。

### 步骤 4：红灯审批、生产锁与 10 秒回滚

- **Dev → Test**：预览清单 Diff 后一键部署至测试集群；QA 或产品验收通过后标记为 **验收通过**。
- **Test → Prod**：自动触发 **红灯人工审批** 并推送通知卡片至飞书/钉钉/企业微信；审批通过后自动创建生产旧版快照、完成滚动升级并自动启用 **生产只读锁（Freeze）**。
- **秒级回滚**：线上出现异常时，在版本历史中点击 **回滚上一版本** 即可在 10 秒内恢复至前一稳定快照。

---

## 2. 白盒 Helm Chart 导出与离线客户交付（`kubeberth deliver`）

对于需要向私有化客户交付或接入现有 GitOps（Argo CD / Flux）体系的团队，KubeBerth 拒绝任何私有黑盒格式：

1. **导出白盒标准 Helm v3 Chart（`.tgz`）**：在任意定版 Release 上一键导出完全标准的 `Chart.yaml`、`values.yaml` 与 `templates/`，可直接通过 `helm install` 独立部署。
2. **导出含全量 OCI 镜像的离线交付包（`.tar.gz`）**：打包 Chart 与全部依赖镜像，支持断网内网环境交付。
3. **零登录单机交付模式（`kubeberth deliver`）**：在客户内网跳板机直接执行一条命令，即可拉起无需账号登录的临时向导式离线安装台：

```bash
kubeberth deliver \
  --addr 127.0.0.1:8090 \
  --bundle ./crm-v1.0.0-offline.tar.gz \
  --kubeconfig ~/.kube/config
```

打开 `http://127.0.0.1:8090` 即可完成离线镜像导入、目标命名空间配置与 Helm 一键交付。

下一步：[插件生态与离线交付](./plugins.md)
