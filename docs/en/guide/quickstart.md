# Quickstart (3 Minutes)

KubeBerth ships as a **single static binary (`CGO_ENABLED=0`)** with embedded pure-Go SQLite — zero external database required to start.

## Option A: Connect an Existing Kubernetes Cluster

```bash
# 1. Install the static binary
curl -fsSL https://kubeberth.github.io/install.sh | sudo sh

# 2. Launch KubeBerth Control Console
kubeberth serve \
  --addr :8080 \
  --public-url http://<YOUR_IP>:8080 \
  --kubeconfig ~/.kube/config \
  --db-driver sqlite \
  --db-dsn ./data/kubeberth.db
```

Open `http://<YOUR_IP>:8080` in your browser to complete the 1-step Admin initialization.

## Option B: Bootstrap a Clean Linux Host (k3s + Gateway API + Envoy Gateway)

```bash
sudo kubeberth init-cluster \
  --with-envoy-gateway \
  --install-systemd \
  --public-host <YOUR_PUBLIC_IP>
```

For mainland China networks, append `--china-mirror`. Verify readiness with:

```bash
sudo kubeberth doctor \
  --kubeconfig /etc/rancher/k3s/k3s.yaml \
  --db-dsn /var/lib/kubeberth/kubeberth.db
```

## Production HTTPS & External PostgreSQL / MySQL

```bash
kubeberth serve \
  --addr :8443 \
  --public-url https://kb.example.com:8443 \
  --tls-cert /etc/ssl/kubeberth.crt \
  --tls-key /etc/ssl/kubeberth.key \
  --db-driver postgres \
  --db-dsn "postgres://user:pass@127.0.0.1:5432/kubeberth?sslmode=disable"
```
