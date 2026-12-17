# Quickstart

KubeBerth ships as a single static binary (`CGO_ENABLED=0`) with an embedded pure-Go SQLite database — no external database is required to get started.

## Option A: Connect an Existing Kubernetes Cluster

```bash
# 1. Install the static binary
curl -fsSL https://kubeberth.github.io/install.sh | sudo sh

# 2. Launch the KubeBerth control plane
kubeberth serve \
  --addr :8080 \
  --public-url http://<YOUR_HOST>:8080 \
  --kubeconfig ~/.kube/config \
  --db-driver sqlite \
  --db-dsn ./data/kubeberth.db
```

Open `http://<YOUR_HOST>:8080` in your browser to complete the initial administrator setup.

## Option B: Bootstrap a Clean Linux Host

On a fresh Linux server without Kubernetes, run `init-cluster` to provision `k3s`, Kubernetes Gateway API CRDs, Envoy Gateway, and a `systemd` service automatically:

```bash
sudo kubeberth init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host <YOUR_PUBLIC_IP>
```

Append `--china-mirror` for mainland China networks, or `--dry-run` to preview the installation plan without making changes.

Verify cluster, database, and Gateway readiness:

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## Production HTTPS & External Database

```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.example.com:8443 \
  --tls-cert /etc/ssl/kubeberth.crt \
  --tls-key /etc/ssl/kubeberth.key \
  --db-driver postgres \
  --db-dsn "postgres://user:pass@127.0.0.1:5432/kubeberth?sslmode=disable"
```

Next: [Administrator Guide](./admin-handbook.md)
