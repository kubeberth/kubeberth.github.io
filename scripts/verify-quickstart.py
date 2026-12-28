#!/usr/bin/env python3
"""Verify bilingual quickstart 2A/2B command safety, ordering, and shell syntax.

Default mode performs offline static checks and `sh -n` syntax validation only.
Optionally pass `--binary /path/to/kubeberth` to run a HARDCODED in-code
`init-cluster --dry-run` invocation (parsed Markdown arguments are NEVER passed
to subprocesses). All checks use explicit exceptions so `python3 -O` cannot
disable safety checks.
"""
import argparse
import re
import shlex
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

EXPECTED_DRY_RUN_ARGS = {
    "zh": ["--china-mirror", "--install-systemd", "--public-host", "example.invalid", "--dry-run"],
    "en": ["--install-systemd", "--public-host", "example.invalid", "--dry-run"],
}
EXPECTED_REAL_ARGS = {
    "zh": ["--china-mirror", "--install-systemd", "--public-host", "example.invalid"],
    "en": ["--install-systemd", "--public-host", "example.invalid"],
}
FORBIDDEN_DRY_RUN_PATTERNS = (
    r"^\[[345]\.",
    r"kubernetes-sigs/gateway-api",
    r"envoyproxy/gateway",
    r"gatewayclass",
    r"kubectl\s+apply",
    r"download[^\n]*(?:envoy|gateway-api)",
    r"install[^\n]*envoy\s+gateway\s+controller",
)


def require(cond: bool, msg: str) -> None:
    if not cond:
        raise ValueError(msg)


def extract_section(path: Path, start: str, end: str) -> str:
    text = path.read_text(encoding="utf-8")
    i = text.index(start)
    j = text.index(end, i)
    return text[i:j]


def extract_bash_blocks(section: str) -> list[str]:
    return [m.group(1).strip() for m in re.finditer(r"```bash\n(.*?)```", section, re.S)]


def check_sh_syntax(label: str, idx: int, block: str) -> None:
    res = subprocess.run(["sh", "-n"], input=block, text=True, capture_output=True)
    require(res.returncode == 0, f"{label} block[{idx}] sh -n failed: {res.stderr.strip()}")


def extract_init_cluster_args(block: str) -> list[str]:
    joined = re.sub(r"\\\s*\n\s*", " ", block)
    lines = [ln.strip() for ln in joined.splitlines() if "init-cluster" in ln]
    require(len(lines) == 1, f"Expected exactly 1 init-cluster line, got {len(lines)}")
    line = re.sub(r'"?\$\{KB_HOST:[^}]+\}"?', "example.invalid", lines[0])
    tokens = shlex.split(line)
    require("init-cluster" in tokens, "Missing init-cluster token")
    return tokens[tokens.index("init-cluster") + 1 :]


def verify_init_args_exact(label: str, block: str, expected: list[str], *, require_dry_run: bool) -> list[str]:
    args = extract_init_cluster_args(block)
    require(args == expected, f"{label}: unexpected init-cluster args {args!r}, expected {expected!r}")
    if require_dry_run:
        require(args[-1] == "--dry-run", f"{label}: --dry-run must be a standalone flag, not a value")
    return args


def verify_dry_run_output(label: str, out: str) -> None:
    low = out.lower()
    require("no commands executed" in low, f"{label}: dry-run output missing 'no commands executed'")
    require("gateway: skipped (optional)" in low, f"{label}: dry-run output did not report gateway skipped")
    require("install lightweight k3s" in low, f"{label}: dry-run output missing k3s step")
    require("install & start kubeberth systemd service" in low and "kubeberth.service" in low, f"{label}: dry-run output missing systemd step")
    for pat in FORBIDDEN_DRY_RUN_PATTERNS:
        require(re.search(pat, low, re.M) is None, f"{label}: dry-run output matched forbidden step pattern {pat!r}")


def verify_locale(
    label: str,
    rel_path: str,
    s2a: str,
    s2b: str,
    sopt: str,
    snext: str,
    binary: Path | None,
) -> None:
    path = ROOT / rel_path
    sec2a = extract_section(path, s2a, s2b)
    b2a = extract_bash_blocks(sec2a)
    require(len(b2a) >= 2, f"{label}: expected >=2 bash blocks in 2A")
    require(b2a[0].startswith('"$HOME/.local/bin/kubeberth" serve'), f"{label}: 2A serve must use $HOME/.local/bin/kubeberth")
    require("test -f ./data/kubeberth.db" in b2a[1] and "test -s ./data/kubeberth.db" in b2a[1], f"{label}: 2A doctor missing test -f/-s guard")
    require(b2a[1].index("test -f") < b2a[1].index("test -s") < b2a[1].index("doctor"), f"{label}: 2A doctor guard order invalid")
    for i, b in enumerate(b2a):
        check_sh_syntax(f"{label}:2A", i, b)

    sec2b = extract_section(path, s2b, sopt)
    b2b = extract_bash_blocks(sec2b)
    require(len(b2b) >= 5, f"{label}: expected >=5 bash blocks in 2B")
    host_block, dry_block, real_block, check_block, ssh_block = b2b[:5]
    for i, b in enumerate(b2b):
        check_sh_syntax(f"{label}:2B", i, b)

    require("export KB_HOST=" in host_block, f"{label}: missing export KB_HOST=")
    require(dry_block.startswith('"$HOME/.local/bin/kubeberth" init-cluster'), f"{label}: dry-run must use $HOME/.local/bin/kubeberth")
    require('sudo install -m 0755 "$HOME/.local/bin/kubeberth" /usr/local/bin/kubeberth' in real_block, f"{label}: missing sudo install step")
    require(real_block.index("sudo install") < real_block.index("sudo /usr/local/bin/kubeberth init-cluster"), f"{label}: install must precede init-cluster")

    verify_init_args_exact(f"{label}:dry", dry_block, EXPECTED_DRY_RUN_ARGS[label], require_dry_run=True)
    verify_init_args_exact(f"{label}:real", real_block, EXPECTED_REAL_ARGS[label], require_dry_run=False)

    require("sudo test -f /var/lib/kubeberth/kubeberth.db" in check_block, f"{label}: missing sudo test -f")
    require("sudo test -s /var/lib/kubeberth/kubeberth.db" in check_block, f"{label}: missing sudo test -s")
    require(check_block.index("test -f") < check_block.index("test -s") < check_block.index("doctor"), f"{label}: 2B doctor guard order invalid")
    require("k3s kubectl get nodes" in check_block and "k3s kubectl get pods -A" in check_block, f"{label}: missing k3s readiness checks")
    require("--kubeconfig /etc/rancher/k3s/k3s.yaml" in check_block, f"{label}: missing kubeconfig flag")
    require("--db-driver sqlite" in check_block and "--db-dsn /var/lib/kubeberth/kubeberth.db" in check_block, f"{label}: missing db flags")

    require("<user>@<host>" not in sec2b, f"{label}: forbidden <user>@<host> placeholder")
    require("export KB_SSH_TARGET=" in ssh_block, f"{label}: missing export KB_SSH_TARGET=")
    require('ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18080:127.0.0.1:8080 "$KB_SSH_TARGET"' in ssh_block, f"{label}: SSH tunnel command mismatch")
    require("http://127.0.0.1:18080" in sec2b, f"{label}: missing local tunnel URL http://127.0.0.1:18080")

    sec_opt = extract_section(path, sopt, snext)
    for i, b in enumerate(extract_bash_blocks(sec_opt)):
        check_sh_syntax(f"{label}:opt", i, b)
    require("bundle-version" in sec_opt, f"{label}: missing bundle-version CRD annotation check")
    require("api-resources --api-group=gateway.networking.k8s.io" in sec_opt, f"{label}: missing api-resources cross-check")

    if binary is not None:
        # Execute ONLY the hardcoded in-code dry-run argument array (never parsed Markdown tokens).
        fixed_args = EXPECTED_DRY_RUN_ARGS[label]
        res = subprocess.run([str(binary), "init-cluster", *fixed_args], capture_output=True, text=True, timeout=15)
        out = res.stdout + "\n" + res.stderr
        require(res.returncode == 0, f"{label}: dry-run failed ({res.returncode}): {out}")
        verify_dry_run_output(label, out)
        print(f"PASS [{label}] static=OK sh-n=OK dry-run=OK fixed-args={fixed_args}")
    else:
        print(f"PASS [{label}] static=OK sh-n=OK exact-args=OK")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--binary", type=Path, help="Optional kubeberth binary path for hardcoded --dry-run check")
    args = parser.parse_args()
    if args.binary is not None and not args.binary.is_file():
        print(f"Binary not found: {args.binary}", file=sys.stderr)
        return 2
    verify_locale("zh", "docs/guide/quickstart.md", "## 2A. 已有开发集群", "## 2B. 空白 Linux 主机", "## 可选网关与引导下载源", "## 3. 验证并邀请成员", args.binary)
    verify_locale("en", "docs/en/guide/quickstart.md", "## 2A. Existing development cluster", "## 2B. Fresh Linux host", "## Optional gateway and bootstrap download sources", "## 3. Verify setup and invite your team", args.binary)
    print("VERIFY_QUICKSTART_OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
