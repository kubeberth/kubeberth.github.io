#!/usr/bin/env sh
# KubeBerth v0.1.1 单机快速体验启动器（POSIX sh）。
# 支持 macOS / Linux / WSL；无 eval、无 agent 转发、无公网管理端口。
set -eu

VERSION="v0.1.1"
LOCAL_PORT="18080"
REMOTE_PORT="8080"
BIN_AMD64_SHA256="934a701dc3803f9b148f2d05d93db77fadd30d9e8dcd3926b672fcc83d4788b7"
BIN_ARM64_SHA256="7522e2f1c95a1eefdf38472b2e252e7b8b6a891400606df57fe2d0120ad9f688"
GITHUB_BASE="https://github.com/kubeberth/kubeberth/releases/download"
CNB_BASE="https://cnb.cool/kubeberth/releases/-/releases/download"

REGION="cn"
DRY_RUN=0

usage() {
  cat <<'EOF'
用法: sh try-v0.1.1.sh [--cn | --global] [--dry-run]
  --cn       默认。使用 CNB 国内源并附加 --china-mirror
  --global   使用 GitHub Release 源
  --dry-run  仅打印执行计划，不发起 SSH 或任何网络请求
EOF
}

fail() {
  printf '%s\n' "错误: $1" >&2
  exit 1
}

REGION_SET=0
while [ "$#" -gt 0 ]; do
  case "$1" in
    --cn)
      [ "$REGION_SET" = 0 ] || fail "请只指定 --cn 或 --global 之一"
      REGION="cn"
      REGION_SET=1
      ;;
    --global)
      [ "$REGION_SET" = 0 ] || fail "请只指定 --cn 或 --global 之一"
      REGION="global"
      REGION_SET=1
      ;;
    --dry-run)
      DRY_RUN=1
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      fail "未知参数: $1（支持 --cn / --global / --dry-run）"
      ;;
  esac
  shift
done

if [ "$REGION" = "cn" ]; then
  SOURCE_LABEL="CNB"
  REMOTE_BASE="$CNB_BASE"
  REMOTE_MIRROR="--china-mirror"
else
  SOURCE_LABEL="GitHub"
  REMOTE_BASE="$GITHUB_BASE"
  REMOTE_MIRROR=""
fi

sh_quote() {
  printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\\\''/g")"
}

validate_ssh_target() {
  target="$1"
  [ -n "$target" ] || return 1
  nl="$(printf '\nX')"; nl="${nl%X}"
  cr="$(printf '\r')"
  tab="$(printf '\t')"
  case "$target" in
    -*) return 1 ;;
    *:*|*/*|*\?*|*\#*|*" "*|*"$tab"*|*"$nl"*|*"$cr"*) return 1 ;;
    *\;*|*\&*|*\|*|*\$*|*\`*|*\'*|*\"*|*\(*|*\)*|*\<*|*\>*|*\\*) return 1 ;;
    *\**|*\[*|*\]*|*\{*|*\}*) return 1 ;;
  esac
  printf '%s\n' "$target" | LC_ALL=C grep -Eq '^([A-Za-z_][A-Za-z0-9._-]{0,31}@)?[A-Za-z0-9][A-Za-z0-9._-]{0,252}$'
}

print_plan() {
  target_display="$1"
  mirror_hint=""
  [ -n "$REMOTE_MIRROR" ] && mirror_hint=" --china-mirror"
  cat <<EOF
KubeBerth ${VERSION} 单机快速体验计划
  渠道: ${REGION} (${SOURCE_LABEL})
  目标: ${target_display}（推荐使用普通 SSH 账号配合 sudo；仅限全新 Linux 主机）
  改动: 会在目标主机安装 K3s 与 kubeberth systemd 服务（默认不装网关、不开公网管理口）
        执行 init-cluster --install-systemd --addr 127.0.0.1:${REMOTE_PORT}${mirror_hint}
  访问: 控制台实际就绪后才提示本机转发地址（仅限本机访问，不可用于邀请外部成员；关闭终端不卸载）
  重连（仅在安装成功后适用）:
        ssh -N -o ForwardAgent=no -o ExitOnForwardFailure=yes -L 127.0.0.1:${LOCAL_PORT}:127.0.0.1:${REMOTE_PORT} -- ${target_display}
EOF
}

if [ "$DRY_RUN" = "1" ]; then
  print_plan "user@host"
  printf '%s\n' "[DRY-RUN] 未发起 SSH 连接或任何网络请求。"
  exit 0
fi

printf '%s' "请输入 SSH 目标（推荐普通 user@host 或 SSH 别名，不含端口/密码/选项）: "
IFS= read -r SSH_TARGET || fail "未读取到 SSH 目标"
validate_ssh_target "$SSH_TARGET" || fail "SSH 目标格式不合法（仅允许 user@host 或别名）"

print_plan "$SSH_TARGET"
printf '%s' "确认在该全新 Linux 主机安装 K3s 与 kubeberth？输入 yes 继续: "
IFS= read -r CONFIRM || fail "已取消"
case "$CONFIRM" in
  yes|YES) ;;
  *) fail "用户已取消，未连接远端。" ;;
esac

command -v ssh >/dev/null 2>&1 || fail "未找到 ssh 命令"

# Construct the constant root-phase POSIX script (zero user input interpolated).
ROOT_SCRIPT='set -eu
umask 077
PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
export PATH

VERSION="'"$VERSION"'"
BASE_URL="'"$REMOTE_BASE"'"
MIRROR_FLAG="'"$REMOTE_MIRROR"'"
AMD64_SHA="'"$BIN_AMD64_SHA256"'"
ARM64_SHA="'"$BIN_ARM64_SHA256"'"
LOCAL_PORT="'"$LOCAL_PORT"'"
REMOTE_PORT="'"$REMOTE_PORT"'"
LOCK_DIR="/run/kubeberth-try-install.lock"

rfail() { printf "%s\n" "失败: $1" >&2; exit 1; }

[ "$(id -u)" = "0" ] || rfail "此阶段需要 root 权限"
[ "$(uname -s)" = "Linux" ] || rfail "远端必须是 Linux 主机"
case "$(uname -m)" in
  x86_64|amd64) ARCH="amd64"; BIN_SHA="$AMD64_SHA" ;;
  aarch64|arm64) ARCH="arm64"; BIN_SHA="$ARM64_SHA" ;;
  *) rfail "不支持的架构（仅 amd64/arm64）" ;;
esac
BIN_NAME="kubeberth-linux-${ARCH}"

for c in curl systemctl ss install mktemp date; do
  command -v "$c" >/dev/null 2>&1 || rfail "缺少必要命令: $c"
done

# 原子互斥锁，防止并发安装
[ -d /run ] || rfail "缺少 /run 目录，无法创建安装互斥锁"
mkdir "$LOCK_DIR" 2>/dev/null || rfail "检测到另一安装正在进行或存在遗留锁: $LOCK_DIR"

RTMP=""
cleanup() {
  [ -n "$RTMP" ] && rm -rf "$RTMP" || true
  rmdir "$LOCK_DIR" 2>/dev/null || true
}
trap cleanup 0
trap '\''exit 1'\'' HUP INT TERM

# 检查 systemd 整体状态与既有 unit（含 inactive/failed/masked）
SYS_STATE="$(systemctl is-system-running 2>/dev/null || true)"
case "$SYS_STATE" in
  running|degraded) ;;
  *) rfail "systemd 状态异常（${SYS_STATE:-unknown}），中止安装" ;;
esac
for u in k3s.service k3s-agent.service rke2-server.service rke2-agent.service kubelet.service kubeberth.service; do
  LOAD_STATE="$(systemctl show -p LoadState --value "$u" 2>/dev/null || true)"
  if [ -n "$LOAD_STATE" ] && [ "$LOAD_STATE" != "not-found" ]; then
    rfail "检测到既有 systemd 服务 ${u}（LoadState=${LOAD_STATE}），拒绝覆盖或接管"
  fi
  ACTIVE_STATE="$(systemctl is-active "$u" 2>/dev/null || true)"
  case "$ACTIVE_STATE" in
    active|activating|reloading|failed) rfail "检测到既有服务 ${u} 状态为 ${ACTIVE_STATE}，拒绝接管" ;;
  esac
done

# 检查既有集群/平台路径与符号链接
for p in /etc/rancher /etc/rancher/k3s/k3s.yaml /etc/rancher/rke2/rke2.yaml \
         /var/lib/rancher/k3s /var/lib/rancher/rke2 /etc/kubernetes /var/lib/kubelet \
         /root/.kube/config /var/lib/kubeberth /etc/systemd/system/kubeberth.service \
         /etc/systemd/system/k3s.service /etc/systemd/system/k3s-agent.service /usr/local/bin/kubeberth; do
  if [ -e "$p" ] || [ -L "$p" ]; then
    rfail "检测到已有集群/平台路径: $p（拒绝覆盖或接管）"
  fi
done

# 端口占用检查（ss 失败即拒绝）
LISTENING="$(ss -lnt 2>/dev/null)" || rfail "无法通过 ss 检查端口占用，中止安装"
for port in 8080 6443 10250; do
  if printf "%s\n" "$LISTENING" | awk "{print \$4}" | grep -Eq "(:|\\])${port}$"; then
    rfail "端口 ${port} 已被占用"
  fi
done

# root 私有日志（/var/log 下 mktemp，0600，失败保留）与私有下载临时目录（退出即删）
[ -d /var/log ] || rfail "缺少 /var/log 目录"
LOG_FILE="$(mktemp /var/log/kubeberth-try-install.XXXXXXXX.log)" || rfail "无法创建私有安装日志"
chmod 600 "$LOG_FILE"
RTMP="$(mktemp -d /tmp/kb-try.XXXXXXXX)" || rfail "无法创建私有临时目录"
chmod 700 "$RTMP"

sha256_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk "{print \$1}"
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256 "$1" | awk "{print \$1}"
  else
    rfail "缺少 sha256sum 或 shasum"
  fi
}

echo "[1/4] 下载并校验 ${VERSION} (${BIN_NAME})..."
curl -q -fLs --proto "=https" --proto-redir "=https" --connect-timeout 15 --max-time 300 \
  "${BASE_URL}/${VERSION}/${BIN_NAME}" -o "${RTMP}/kubeberth" >>"$LOG_FILE" 2>&1 || \
  rfail "下载 ${BIN_NAME} 失败（日志保留在 ${LOG_FILE}）"
[ "$(sha256_file "${RTMP}/kubeberth")" = "$BIN_SHA" ] || rfail "${BIN_NAME} SHA256 校验不匹配（日志保留在 ${LOG_FILE}）"

echo "[2/4] 安装二进制并初始化单机 K3s 与 kubeberth（不装网关）..."
install -m 0755 "${RTMP}/kubeberth" /usr/local/bin/kubeberth
if [ -n "$MIRROR_FLAG" ]; then
  /usr/local/bin/kubeberth init-cluster --install-systemd --addr "127.0.0.1:${REMOTE_PORT}" --china-mirror >>"$LOG_FILE" 2>&1 || \
    rfail "init-cluster 执行失败（日志保留在 ${LOG_FILE}）"
else
  /usr/local/bin/kubeberth init-cluster --install-systemd --addr "127.0.0.1:${REMOTE_PORT}" >>"$LOG_FILE" 2>&1 || \
    rfail "init-cluster 执行失败（日志保留在 ${LOG_FILE}）"
fi

# 等待控制台 HTTP 200 且 mode=control（禁代理），就绪即打印可点本机地址
echo "[3/4] 等待控制台就绪..."
CONSOLE_OK=0
CONSOLE_DEADLINE=$(( $(date +%s) + 90 ))
while [ "$(date +%s)" -lt "$CONSOLE_DEADLINE" ]; do
  RESP="$(curl -q --noproxy "*" -sS --max-time 3 -w "\n%{http_code}" "http://127.0.0.1:${REMOTE_PORT}/api/v1/auth/status" 2>/dev/null || true)"
  CODE="$(printf "%s\n" "$RESP" | tail -n 1)"
  BODY="$(printf "%s\n" "$RESP" | sed "\$d")"
  if [ "$CODE" = "200" ] && printf "%s" "$BODY" | grep -Eq "\"mode\"[[:space:]]*:[[:space:]]*\"control\"" && printf "%s" "$BODY" | grep -q "\"initialized\""; then
    CONSOLE_OK=1
    break
  fi
  sleep 2
done

if [ "$CONSOLE_OK" != "1" ]; then
  KB_STATE="$(systemctl is-active kubeberth 2>/dev/null || true)"
  echo "诊断: 控制台未在 90s 内返回 HTTP 200 (mode=control)，kubeberth 状态=${KB_STATE:-unknown}。" >&2
  rfail "控制台启动失败（完整日志保留在 ${LOG_FILE}）"
fi

echo "控制台已就绪（仅本机访问，不可用于邀请外部成员；关闭终端不卸载）:"
echo "  http://127.0.0.1:${LOCAL_PORT}"

# 墙钟上限 5 分钟（300s）分别等待 Node Ready 与 CoreDNS Ready（非 Running），单项超时明确标注
echo "[4/4] 检查系统组件（墙钟上限 300s）与只读体检..."
NODE_OK=0
DNS_OK=0
SYS_DEADLINE=$(( $(date +%s) + 300 ))
while [ "$(date +%s)" -lt "$SYS_DEADLINE" ]; do
  if [ "$NODE_OK" = "0" ] && command -v kubectl >/dev/null 2>&1; then
    NSTAT="$(KUBECONFIG=/etc/rancher/k3s/k3s.yaml kubectl get nodes --request-timeout=5s -o jsonpath="{range .items[*]}{range .status.conditions[?(@.type==\"Ready\")]}{.status}{\"\n\"}{end}{end}" 2>/dev/null || true)"
    if printf "%s\n" "$NSTAT" | grep -qx "True"; then
      NODE_OK=1
    fi
  fi
  if [ "$DNS_OK" = "0" ] && command -v kubectl >/dev/null 2>&1; then
    DSTAT="$(KUBECONFIG=/etc/rancher/k3s/k3s.yaml kubectl -n kube-system get pods -l k8s-app=kube-dns --request-timeout=5s -o jsonpath="{range .items[*]}{range .status.conditions[?(@.type==\"Ready\")]}{.status}{\"\n\"}{end}{end}" 2>/dev/null || true)"
    if printf "%s\n" "$DSTAT" | grep -qx "True"; then
      DNS_OK=1
    fi
  fi
  if [ "$NODE_OK" = "1" ] && [ "$DNS_OK" = "1" ]; then
    break
  fi
  sleep 3
done
echo "  控制台(auth/status): 就绪"
[ "$NODE_OK" = "1" ] && echo "  Node Ready: 就绪" || echo "  Node Ready: 未就绪（300s 超时）"
[ "$DNS_OK" = "1" ] && echo "  CoreDNS Ready: 就绪" || echo "  CoreDNS Ready: 未就绪（300s 超时）"

DOC_RC=0
if command -v timeout >/dev/null 2>&1; then
  DOCTOR_OUT="$(timeout 20s /usr/local/bin/kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml --db-driver sqlite --db-dsn /var/lib/kubeberth/kubeberth.db 2>&1)" || DOC_RC=$?
else
  DOCTOR_OUT="$(/usr/local/bin/kubeberth doctor --kubeconfig /etc/rancher/k3s/k3s.yaml --db-driver sqlite --db-dsn /var/lib/kubeberth/kubeberth.db 2>&1)" || DOC_RC=$?
fi
printf "\n--- doctor (rc=%s) ---\n%s\n" "$DOC_RC" "$DOCTOR_OUT" >>"$LOG_FILE"
DB_OK=0
API_OK=0
HAS_FAIL=0
HAS_WARN=0
printf "%s\n" "$DOCTOR_OUT" | grep -Eq "^\[ OK \] Database" && DB_OK=1
printf "%s\n" "$DOCTOR_OUT" | grep -Eq "^\[ OK \] Kubernetes API" && API_OK=1
printf "%s\n" "$DOCTOR_OUT" | grep -q "^\[FAIL\]" && HAS_FAIL=1
printf "%s\n" "$DOCTOR_OUT" | grep -q "^\[WARN\]" && HAS_WARN=1
if [ "$DOC_RC" -ne 0 ] || [ "$HAS_FAIL" = "1" ] || [ "$DB_OK" = "0" ] || [ "$API_OK" = "0" ]; then
  echo "  Doctor: 未通过（rc=${DOC_RC}，日志: ${LOG_FILE}）"
elif [ "$HAS_WARN" = "1" ]; then
  echo "  Doctor: 核心通过（含可选 WARN，日志: ${LOG_FILE}）"
else
  echo "  Doctor: 通过（日志: ${LOG_FILE}）"
fi'

QUOTED_ROOT="$(sh_quote "$ROOT_SCRIPT")"
OUTER_SCRIPT='set -eu
if [ "$(id -u)" = "0" ]; then
  sh -c '"$QUOTED_ROOT"'
  echo "隧道保持中（当前为 root SSH 会话；建议日常改用普通 SSH 账号+sudo）；按 Ctrl+C 断开（远端服务不会被卸载）。"
else
  command -v sudo >/dev/null 2>&1 || { echo "错误: 需要 sudo 权限" >&2; exit 1; }
  sudo sh -c '"$QUOTED_ROOT"'
  echo "隧道保持中（非特权 SSH 会话）；按 Ctrl+C 断开（远端服务不会被卸载）。"
fi
while :; do
  sleep 60
done'

REMOTE_CMD="sh -c $(sh_quote "$OUTER_SCRIPT")"

RC=0
ssh -t \
  -o ForwardAgent=no \
  -o ExitOnForwardFailure=yes \
  -o ConnectTimeout=15 \
  -o ServerAliveInterval=15 \
  -o ServerAliveCountMax=3 \
  -L "127.0.0.1:${LOCAL_PORT}:127.0.0.1:${REMOTE_PORT}" \
  -- "$SSH_TARGET" "$REMOTE_CMD" || RC=$?

if [ "$RC" -ne 0 ]; then
  printf '\n%s\n' "SSH 或远端执行失败（退出码: ${RC}）。若远端预检拒绝或未完成安装，请先排查原因，不要盲目重试。" >&2
  exit "$RC"
fi

printf '\n%s\n' "隧道已断开。如需仅重连本机转发（不重装）:"
printf '  ssh -N -o ForwardAgent=no -o ExitOnForwardFailure=yes -L 127.0.0.1:%s:127.0.0.1:%s -- %s\n' \
  "$LOCAL_PORT" "$REMOTE_PORT" "$SSH_TARGET"
