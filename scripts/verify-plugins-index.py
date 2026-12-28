#!/usr/bin/env python3
"""Offline verifier for docs/public/plugins/index.json.

Validates every catalog entry against the local .tgz file sitting in the same directory:
- packageUrl filename exists locally and matches <id>-<version>.tgz
- sha256 matches actual file SHA-256
- sizeBytes matches actual file byte length
- plugin.yaml inside the .tgz matches entry id and version
- no duplicate entry IDs
"""

from __future__ import annotations

import hashlib
import json
import pathlib
import sys
import tarfile
import urllib.parse


def extract_plugin_yaml_meta(tgz_path: pathlib.Path) -> tuple[str | None, str | None]:
    with tarfile.open(tgz_path, "r:gz") as tf:
        for member in tf.getmembers():
            if not member.isfile():
                continue
            name = member.name.lstrip("./")
            if name == "plugin.yaml" or name.endswith("/plugin.yaml"):
                fh = tf.extractfile(member)
                if fh is None:
                    continue
                text = fh.read().decode("utf-8")
                pid = None
                ver = None
                for raw_line in text.splitlines():
                    line = raw_line.strip()
                    if line.startswith("id:"):
                        pid = line.split(":", 1)[1].strip().strip("\"'")
                    elif line.startswith("version:"):
                        ver = line.split(":", 1)[1].strip().strip("\"'")
                return pid, ver
    return None, None


def verify_index(index_path: pathlib.Path) -> list[str]:
    errors: list[str] = []
    if not index_path.is_file():
        return [f"Index file missing: {index_path}"]

    data = json.loads(index_path.read_text(encoding="utf-8"))
    plugins = data.get("plugins")
    if not isinstance(plugins, list):
        return ["Invalid index: 'plugins' must be a list"]

    plugins_dir = index_path.parent
    seen_ids: set[str] = set()

    for i, entry in enumerate(plugins):
        eid = str(entry.get("id", "")).strip()
        ever = str(entry.get("version", "")).strip()
        pkg_url = str(entry.get("packageUrl", "")).strip()
        want_sha = str(entry.get("sha256", "")).strip().lower()
        want_size = entry.get("sizeBytes")

        prefix = f"[{i}:{eid or '?'}]"
        if not eid or not ever:
            errors.append(f"{prefix} missing id or version")
            continue
        if eid in seen_ids:
            errors.append(f"{prefix} duplicate id '{eid}'")
        seen_ids.add(eid)

        url_filename = urllib.parse.urlsplit(pkg_url).path.rsplit("/", 1)[-1]
        expected_filename = f"{eid}-{ever}.tgz"
        if url_filename != expected_filename:
            errors.append(
                f"{prefix} packageUrl filename '{url_filename}' does not match '{expected_filename}'"
            )

        local_file = plugins_dir / url_filename
        if not local_file.is_file():
            errors.append(f"{prefix} local archive missing: {local_file.name}")
            continue

        raw = local_file.read_bytes()
        actual_size = len(raw)
        actual_sha = hashlib.sha256(raw).hexdigest().lower()

        if want_size != actual_size:
            errors.append(f"{prefix} sizeBytes mismatch: index={want_size}, actual={actual_size}")
        if want_sha != actual_sha:
            errors.append(f"{prefix} sha256 mismatch: index={want_sha}, actual={actual_sha}")

        tgz_id, tgz_ver = extract_plugin_yaml_meta(local_file)
        if tgz_id != eid:
            errors.append(f"{prefix} plugin.yaml id mismatch: index={eid}, archive={tgz_id}")
        if tgz_ver != ever:
            errors.append(f"{prefix} plugin.yaml version mismatch: index={ever}, archive={tgz_ver}")

    return errors


def main() -> int:
    default_index = pathlib.Path(__file__).resolve().parent.parent / "docs" / "public" / "plugins" / "index.json"
    target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else default_index
    errors = verify_index(target)
    if errors:
        print(f"FAIL ({len(errors)} error(s)) for {target}:")
        for err in errors:
            print(f"  - {err}")
        return 1
    data = json.loads(target.read_text(encoding="utf-8"))
    print(f"PASS ({len(data.get('plugins', []))} entries verified) for {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
