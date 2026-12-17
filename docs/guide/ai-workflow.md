# 产品经理 & 开发者 + AI 助手实战指南

**你不需要懂 Kubernetes，电脑上甚至不需要安装 Docker！** 只要跟着下面 4 步，把接入包交给 Cursor / Claude Code / Antigravity，就能安全把应用跑上公司集群并拿到外网预览链接。

## 第 1 步：10 秒自助领取你的 AI 接入包

管理员发给你一个团队邀请链接（如 `http://<平台地址>/#/portal?invite=XXXX`）后：

1. 打开链接，输入你的名字和邀请码（或直接用公司 SSO 登录）。
2. 点 **「按模板创建我的开发空间」**（例如起名 `crm-demo`）。
3. 点 **「领取 AI 接入包」**，下载一个 `.zip` 压缩包（里面自动配好了 `kubeconfig.yaml`、`SKILL.md` 和 MCP 地址）。

::: tip 研发同学也可以一行 CLI 搞定
```bash
kubeberth login --server http://<平台地址> --invite <邀请码>
```
自动写入本机 `kubeconfig` 与 `SKILL.md`，Token 快过期时再敲一次 `kubeberth login` 秒续期！
:::

---

## 第 2 步：把接入包丢进你的项目，让 AI 自己干活

把解压出来的 `kubeconfig.yaml` 和 `SKILL.md` 放进你正在用 Cursor / Claude Code 开发的项目根目录，然后直接对 AI 说：

> “请先阅读当前目录下的 `SKILL.md`，使用 `kubeconfig.yaml` 和里面的 OpenAPI / MCP 工具，把我的应用部署到我的 KubeBerth 空间里，并申请一个可以访问的 HTTP 域名。”

### 背后发生了什么神奇的事？
1. **没装本地 Docker？** AI 读取 `SKILL.md` 后，自动调用 `POST /openapi/v1/builds` 让 KubeBerth 集群内的 Kaniko 引擎帮你编译镜像并推入空间镜像仓（彻底告别 Mac ARM64 镜像在 Linux 集群跑不起来的坑）。
2. **需要填大模型 Key / 数据库密码？** 不要把密码发给 AI！让管理员（或在空间密钥保险箱）填好密钥，AI 调用 `GET /openapi/v1/secrets` 只能看到字段名（看不到明文），自动用 `secretKeyRef` 挂载进去。
3. **AI 忘了看规范、直接硬建 PVC 或 NodePort 怎么办？** KubeBerth 透明护栏会立刻返回 `403` 并在报错信息里把准确的 `curl` 申请命令教给 AI，AI 立刻自我纠错走正规申请流程！

---

## 第 3 步：0 秒拿到外网预览链接

- 在 `dev` 开发空间里，只要你的应用启动健康、申请的存储和域名在空间额度内：
  - 🟢 **绿灯规则**直接 0 秒自动批，平台通过 **Gateway API (`HTTPRoute`)** 自动配好域名，AI 立刻把可访问地址（如 `http://crm-demo.14.103.236.225.nip.io`）发给你点击预览！
  - 如果需要临时演示或超配额，AI 会把审批单号和审批人联系方式（如 `飞书 @张工`）直接报给你。

---

## 第 4 步：应用报错看不懂怎么办？让 AI 一键诊断！

如果打开网页显示 502 或启动失败，你完全不需要自己查 Pod 日志，直接对 AI 说：

> “调用 KubeBerth 的 `diagnose` 接口查一下空间里为什么启动失败，用大白话告诉我原因并修复。”

AI 会调用 `GET /openapi/v1/space/diagnose`（或 MCP 工具 `diagnose_space`），一次性拿到异常 Pod、OOM/拉镜像报错事件、脱敏后的崩溃日志和 Service 连通状态，精准定位修复——而且因为有**有状态防误删护栏**，AI 绝对不会在排障时手滑把你的数据库删掉！

👉 下一步：[做好了想上线？看多环境发布晋级](./releases.md)
