# 3 分钟快速安装

KubeBerth 提供**两种零门槛部署方式**，全程只需要一个静态二进制文件，无需先装数据库。

## 方式 A：已有 Kubernetes 集群（30 秒接入）

如果你的服务器上已经有 K8s / k3s / RKE2 集群：

```bash
# 1. 下载单个二进制（或在源码目录执行 make build-linux）
curl -fsSL https://kubeberth.github.io/install.sh | sudo sh

# 2. 直接启动控制台（默认内置 SQLite 数据库）
kubeberth serve \
  --addr :8080 \
  --public-url http://<你的服务器IP>:8080 \
  --kubeconfig ~/.kube/config \
  --db-driver sqlite \
  --db-dsn ./data/kubeberth.db
```

打开浏览器访问 `http://<你的服务器IP>:8080`，首次进入会弹出**管理员初始化页面**，设置你的管理员密码后即可进入控制台！

::: tip 生产环境开启 HTTPS 与外置数据库
```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.yourcompany.com:8443 \
  --tls-self-signed \
  --db-driver postgres \
  --db-dsn "postgres://user:pass@127.0.0.1:5432/kubeberth?sslmode=disable"
```
支持 `--tls-cert` / `--tls-key` 传入正式证书，也支持 `--tls-self-signed` 一键生成自签证书。
:::

---

## 方式 B：空白 Linux 服务器一键初始化（无 K8s 也能用）

如果你手头只有一台干净的 Ubuntu / CentOS 云服务器，执行一条命令，KubeBerth 会自动帮你装好 **`k3s` + 官方 Gateway API 实验版 CRD + Envoy Gateway 真实控制器 + systemd 开机自启**：

```bash
sudo kubeberth init-cluster \
  --china-mirror \
  --with-envoy-gateway \
  --install-systemd \
  --public-host <你的服务器公网IP>
```

::: info 什么是 `--dry-run`？
如果你习惯先看执行内容再动手，在上面命令末尾加上 `--dry-run`，KubeBerth 会把全部 6 个安装步骤清晰打印出来，不改动系统。
:::

## 安装后体检（`kubeberth doctor`）

运行内置体检命令，一眼确认集群、SQLite 与 Envoy Gateway 是否全部就绪：

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## 忘记管理员密码怎么办？

```bash
sudo kubeberth reset-password \
  --db-dsn /var/lib/kubeberth/kubeberth.db \
  --username admin \
  --password '<你的新密码>'
```

👉 下一步：[集群管理员保姆级操作手册](./admin-handbook.md)
