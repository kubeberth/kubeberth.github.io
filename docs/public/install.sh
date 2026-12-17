#!/usr/bin/env sh
set -eu

# KubeBerth Official One-Line Installer
# Usage:
#   curl -fsSL https://kubeberth.github.io/install.sh | sudo sh
#   curl -fsSL https://kubeberth.github.io/install.sh | sudo GH_PROXY=https://ghfast.top/ sh
#   curl -fsSL https://kubeberth.github.io/install.sh | sudo KUBEBERTH_VERSION=v1.0.2 sh

REPO="kubeberth/kubeberth"
INSTALL_DIR="${KUBEBERTH_INSTALL_DIR:-/usr/local/bin}"
VERSION="${KUBEBERTH_VERSION:-latest}"
GH_PROXY="${GH_PROXY:-}"

OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)
case "$ARCH" in
  x86_64|amd64) ARCH="amd64" ;;
  aarch64|arm64) ARCH="arm64" ;;
  *)
    echo "Unsupported architecture: $ARCH" >&2
    exit 1
    ;;
esac

if [ "$OS" != "linux" ] && [ "$OS" != "darwin" ]; then
  echo "Unsupported OS: $OS" >&2
  exit 1
fi

BINARY="kubeberth-${OS}-${ARCH}"
if [ "$VERSION" = "latest" ]; then
  URL="${GH_PROXY}https://github.com/${REPO}/releases/latest/download/${BINARY}"
else
  URL="${GH_PROXY}https://github.com/${REPO}/releases/download/${VERSION}/${BINARY}"
fi

echo "==> Installing KubeBerth (${OS}/${ARCH}, version: ${VERSION})..."
echo "==> Downloading ${URL}"
TMP_FILE=$(mktemp)
trap 'rm -f "$TMP_FILE"' EXIT

curl -fSL "$URL" -o "$TMP_FILE"
chmod +x "$TMP_FILE"
mkdir -p "$INSTALL_DIR"
mv "$TMP_FILE" "${INSTALL_DIR}/kubeberth"

echo ""
echo "KubeBerth installed to ${INSTALL_DIR}/kubeberth"
"${INSTALL_DIR}/kubeberth" version || true
echo ""
echo "Next steps:"
echo "  1) Connect an existing Kubernetes cluster:"
echo "       kubeberth serve --addr :8080 --public-url http://<YOUR_IP>:8080"
echo "  2) Or bootstrap a clean Linux host with k3s + Gateway API + Envoy Gateway:"
echo "       sudo kubeberth init-cluster --china-mirror --with-envoy-gateway --install-systemd --public-host <YOUR_IP>"
