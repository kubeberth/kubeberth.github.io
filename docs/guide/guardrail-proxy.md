# 透明护栏代理与 AI 自纠错协议

让 AI 编程助手直接操作 Kubernetes 集群时，最大的工程矛盾在于：**只给只读权限无法交付，给常规读写权限又挡不住高危资源操作。**

KubeBerth 通过一层零侵入的 **透明 K8s 护栏代理（Guardrail API Proxy）** 彻底解决这一矛盾：所有 AI 工具依然使用标准 `kubectl` 与原生 Kubernetes YAML，但每一个请求都必须经过 KubeBerth 代理的权限隔离、载荷审查、生产锁校验与自纠错引导。

---

## 1. 请求链路与按 Token 独立 RBAC 隔离

每个 AI 接入包中的 `kubeconfig.yaml` 都将集群入口指向 KubeBerth 代理路径：

```text
/k8s-proxy/{clusterID}/t/{token}/*
```

当 `kubectl` 发出请求时，代理层执行五步纵深校验：

1. **Token 有效性校验**：验证 Token 哈希是否合法、未被吊销（离职秒级失效）且未过期。
2. **命名空间硬隔离**：拒绝任何跨 Space Namespace 的访问（含集群级 `namespaces` 列表探测）。
3. **生产只读锁（Production Lock）**：若目标空间已开启 `Frozen`，拦截全部 `create / update / patch / delete / exec` 写入请求。
4. **载荷深度审查（Guardrail Inspection）**：解析 JSON / YAML / Protobuf 请求体，校验 4 项安全护栏。
5. **Per-Token Kubernetes Impersonation**：为当前 Token 动态确保独立的命名空间 `Role` / `RoleBinding`，并以独立主体身份（`Impersonate-User`）转发至上游 Kubernetes API Server，确保同一空间内多个成员的权限互不覆盖。

---

## 2. 四项可独立开关的空间护栏

管理员可在任意项目空间内按需开启或关闭以下四项护栏（默认全部启用）：

| 护栏开关 | 拦截目标 | 解决的风险 |
|---|---|---|
| **禁止直建 PVC** (`BlockDirectPVC`) | `POST/PUT/PATCH persistentvolumeclaims` | 防止 AI 在无审批、无配额约束下无限创建存储卷打满磁盘或产生云盘账单。 |
| **禁止直建外部暴露** (`BlockDirectExposure`) | `Ingress`、`Gateway`、`HTTPRoute`、`TCPRoute`、`TLSRoute`，以及 `type: NodePort / LoadBalancer` 的 `Service` | 防止 AI 绕过统一网关私开公网端口、抢占冲突域名或触发云厂商公网 LB 计费。 |
| **禁止挂载 `hostPath`** (`BlockHostPath`) | `Pod`、`Deployment`、`StatefulSet`、`DaemonSet`、`Job`、`CronJob` 中包含 `hostPath` 卷定义 | 阻断容器逃逸与宿主机敏感目录（如 `/etc`、`/var/run/docker.sock`）挂载风险。 |
| **禁止删除有状态资源** (`BlockStatefulDelete`) | `DELETE persistentvolumeclaims` 与 `DELETE statefulsets` | 防止 AI 在排查故障“重置环境”时误删数据库持久化卷导致不可逆数据丢失。 |

---

## 3. 核心特色：结构化 403 自纠错协议

普通 Kubernetes RBAC 拒绝请求时，只返回冰冷的 `User cannot create resource "persistentvolumeclaims"`，AI 往往会陷入死循环或直接报错放弃。

KubeBerth 代理在拦截请求时，会返回标准 Kubernetes `Status` 对象（`HTTP 403`），并在 `message` 中嵌入**可直接执行的 OpenAPI 端点与 JSON 请求模板**：

### 场景 A：AI 尝试直接创建 PVC

```bash
$ kubectl apply -f postgres-pvc.yaml
```

KubeBerth 代理真实返回：

```json
{
  "kind": "Status",
  "apiVersion": "v1",
  "status": "Failure",
  "code": 403,
  "message": "KubeBerth guardrail: direct PersistentVolumeClaim creation is disabled in this Space. Request managed storage via POST https://kb.yourcompany.com/openapi/v1/requests with {\"type\":\"storage\",\"volumeName\":\"<name>\",\"size\":\"20Gi\",\"reason\":\"...\"} and mount the approved claimName."
}
```

Cursor / Claude Code 读取上述 `kubectl` 标准错误输出后，会**自动执行第二步**：

```bash
$ curl -X POST https://kb.yourcompany.com/openapi/v1/requests \
  -H "Authorization: Bearer $KUBEBERTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "storage",
    "volumeName": "pg-data",
    "size": "10Gi",
    "reason": "PostgreSQL data persistence for crm-dev"
  }'
```

命中开发环境绿灯规则时，接口在数十毫秒内返回：

```json
{
  "id": "req-8f2a9c",
  "status": "auto_approved",
  "tier": "green",
  "claimName": "kb-crm-dev-pg-data"
}
```

AI 随即把 `claimName: kb-crm-dev-pg-data` 写入 `StatefulSet` 完成挂载，全程无需人工介入，且该存储卷已自动登记在平台的空间配额与资源台账中。

### 场景 B：AI 尝试直建 `NodePort` 或 `HTTPRoute`

当 AI 试图创建 `type: NodePort` 的 Service 时，代理返回：

```text
Error from server (Forbidden): KubeBerth guardrail: direct NodePort/LoadBalancer Service creation is disabled in this Space. Create a ClusterIP Service, use `kubectl port-forward` for local self-testing, and request managed external exposure via POST https://kb.yourcompany.com/openapi/v1/requests with {"type":"route","protocol":"http|tcp","serviceName":"<svc>","servicePort":80,"reason":"..."}.
```

AI 会自动把 Service 修正为 `ClusterIP`，再通过 `/openapi/v1/requests` 申请受控 Gateway API 路由。

---

## 4. 全链路审计与资源归因（Attribution）

每一次经由护栏代理的写入、删除、`exec`、`port-forward` 以及被拦截的 `403` 请求，都会在侧信道异步落库：

- **操作人归因**：记录是哪位成员的哪一张 Token 创建或修改了具体某一个 Deployment / Service（支持在控制台直接查看与导出 CSV 审计报表）。
- **零性能损耗**：审计与归因记录在异步上下文执行，不阻塞 `kubectl` 正常响应与 `exec` / `logs` 流式连接。
- **Webhook 扩展点**：支持通过插件注册 `ProxyMiddleware` 与 `AuditSink`，将企业自定义准入策略或 SIEM 审计流无缝挂载至代理层。

下一步：[密钥盲引用与日志脱敏](./secret-vault.md)
