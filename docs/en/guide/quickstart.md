# Quickstart

KubeBerth ships as a single static binary (`CGO_ENABLED=0`) with an embedded pure-Go SQLite database — no external database is required to get started.

## Option A: Connect an Existing Kubernetes Cluster

### 1. Install the `kubeberth` Binary

::: code-group
```bash [Online 1-Line Install]
curl -fsSL https://kubeberth.github.io/install.sh | sudo sh
```

```bash [China Mirror Accelerated (GH_PROXY)]
curl -fsSL https://kubeberth.github.io/install.sh | sudo GH_PROXY=https://ghfast.top/ sh
```

```bash [Air-Gapped / Offline Install]
# 1. Download the binary (linux-amd64 / linux-arm64 / darwin-amd64 / darwin-arm64) on an internet-connected host,
#    or build from source via `make build-linux`.
# 2. Copy it to the target server and install:
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
kubeberth version
```
:::

### 2. Launch the Control Plane

```bash
kubeberth serve \
  --addr :8080 \
  --public-url http://<YOUR_HOST>:8080 \
  --kubeconfig ~/.kube/config \
  --db-driver sqlite \
  --db-dsn ./data/kubeberth.db
```

Open `http://<YOUR_HOST>:8080` in your browser to complete the initial administrator setup.

::: tip Production HTTPS, External Database & Consistent Backups
```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.example.com:8443 \
  --tls-cert /etc/ssl/kubeberth.crt \
  --tls-key /etc/ssl/kubeberth.key \
  --db-driver postgres \
  --db-dsn "postgres://user:pass@127.0.0.1:5432/kubeberth?sslmode=disable"
```

- Use `--tls-self-signed` in internal or staging environments to auto-generate an ECDSA TLS certificate.
- If running production on embedded SQLite, schedule `kubeberth backup --db-dsn /var/lib/kubeberth/kubeberth.db` to produce consistent `0600` archives containing both `kubeberth.db` and `.kubeberth.key`.
:::

---

## Option B: Bootstrap a Clean Linux Host

On a fresh Linux server without Kubernetes, install the `kubeberth` binary above and run `init-cluster` to provision `k3s`, Kubernetes Gateway API v1.2.1 Experimental CRDs, Envoy Gateway, and a `systemd` service automatically:

```bash
sudo kubeberth init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host <YOUR_PUBLIC_IP>
```

Append `--china-mirror` for mainland China networks, or `--dry-run` to preview the 6-step plan without modifying the host.

::: warning Mainland China Cloud Port 80 & `nip.io` Notice
On mainland China public clouds (Alibaba Cloud, Tencent Cloud, Volcengine), un-filed domains — including `<PUBLIC_IP>.nip.io` wildcard test domains — are blocked on HTTP/HTTPS ports **80 / 443** by cloud ICP filters. Use an ICP-filed wildcard domain in production, or test via internal networks, non-80 ports, or `kubectl port-forward`.
:::

## Preflight Check (`kubeberth doctor`)

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## Reset Administrator Password

```bash
sudo kubeberth reset-password \
  --db-dsn /var/lib/kubeberth/kubeberth.db \
  --username admin \
  --password '<NEW_PASSWORD>'
```

Next: [Administrator Guide](./admin-handbook.md)
