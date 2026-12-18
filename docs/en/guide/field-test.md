# Field test: storage approval to an HTTP response

This case first used the official **v1.0.2** release on a fresh Ubuntu host, then checked permissions and TLS with a temporarily isolated development build. Sections 1–5 record release tests; section 6 separately records the **unreleased** development build. Start with a verifiable mounted volume and HTTP response, then plan team deployment.

## Environment and scope

| Item | Environment and result |
| --- | --- |
| Date | 2026-12-18 |
| Control plane | Official v1.0.2, Linux AMD64; release SHA-256 matched |
| Host and cluster | Single-node Ubuntu 24.04; k3s v1.37.4+k3s1 |
| Storage | local-path, WaitForFirstConsumer |
| Application | nginx:1.27-alpine, one replica; requests 25m CPU / 32Mi, limits 100m / 64Mi |
| Dev deployment | Scoped proxy created a Deployment and ClusterIP Service; Pod 1/1 and rollout succeeded |
| HTTP and data | Mounted-volume file and actual Service response both returned `KubeBerth storage trial v1` |
| Promotion drill | Three namespaces on the same single-node cluster; Test → QA → Prod passed, frozen writes rejected |
| Control-plane HTTPS and recovery | Restored into a separate directory on the same host; reads with explicit CA succeeded; systemd active/enabled after restart; original app HTTP remained available |

This is one result on one environment, not a complete support matrix. Without a cluster, start with the [example walkthrough](../experience.md).

## 1. Install and handle download failures

Follow the [quickstart](./quickstart.md). Keep the management interface local or restricted before registering the first administrator. Use an SSH tunnel to reach a server over loopback. HTTP evaluation is loopback-only; use HTTPS for teams and remote access.

The website installer was reachable during this test, but the server could not finish downloading GitHub release assets. A tried third-party proxy also failed DNS resolution. The successful fallback was downloading the Linux AMD64 binary and `sha256sums.txt` from [official v1.0.2](https://github.com/kubeberth/kubeberth/releases/tag/v1.0.2) on a workstation, verifying, transferring to the server and verifying again before installation. There was no automatic third-party fallback.

```bash
sha256sum -c sha256sums.txt --ignore-missing
sudo install -m 0755 ./kubeberth-linux-amd64 /usr/local/bin/kubeberth
kubeberth version
```

Check the matching downloaded asset and confirm its `OK` result before installing. On macOS, compare `shasum -a 256` output with the official checksum file.

The cluster used the Rancher China source for k3s and reachable image mirrors. A running platform does not prove nodes can pull application images. Check nodes, storage and images separately. This host already had Gateway API v1.7.0; the v1.0.2 `init-cluster` step that force-applies older CRDs was not run. Envoy Gateway and public routes were not tested.

## 2. Create a space and check storage approvals

An administrator connected the cluster and created a writable dev template. Follow [agent onboarding](./ai-workflow.md) to obtain scoped access. This test set the automatic storage approval limit to **1 GiB**, which differs from the browser example policy.

| Action | Observed result |
| --- | --- |
| Direct PVC creation through the scoped proxy | HTTP 403; resource requests remained required |
| Request 1 GiB | Automatically approved; volume later Bound and mounted |
| Request 2 GiB | Initially pending, then approved by an administrator |
| Unconsumed 2 GiB volume | PVC Pending because the storage class waits for a consumer; not an approval failure |

This test submitted storage through OpenAPI `POST /openapi/v1/requests` and created workloads through the scoped Kubernetes proxy API. It did not use MCP. MCP `request_storage` and `get_request_status` are alternative entry points for reproduction and need separate verification. Read the actual approved `claimName`. Approval and volume binding are separate states. Complete access URL paths can contain authorization material: do not print, screenshot or paste them into chat.

## 3. Deploy and verify HTTP

The downloadable manifest passed YAML parsing and local initialization-script checks without a cluster: the first write ends with a real newline, and existing `index.html` files, including empty files, are preserved. This local check does not replace image, mount or cluster deployment verification.

Copy the [minimal application manifest](/examples/storage-trial.yaml) to reproduce the storage mount. It is a reproducible example without access configuration. Request a NEW dedicated empty test PVC and replace `trial-content` with its approved claimName, set `$DEV_NAMESPACE` to your namespace and use your own scoped kubeconfig. The example writes only if `index.html` is absent, using the container startup command without exec. Do not mount business volumes. The kubectl steps below are reproduction alternatives; the test applied manifests through the scoped API.

```bash
kubectl --kubeconfig ./kubeconfig.yaml -n "$DEV_NAMESPACE" apply -f storage-trial.yaml
kubectl --kubeconfig ./kubeconfig.yaml -n "$DEV_NAMESPACE" rollout status deployment/storage-trial --timeout=2m
kubectl --kubeconfig ./kubeconfig.yaml -n "$DEV_NAMESPACE" port-forward service/storage-trial 18081:80
```

Port-forward is a suggested local reproduction method; this proxy path was not separately tested here. Keep it running and open another terminal:

```bash
curl -fsS http://127.0.0.1:18081/
```

An administrator read the mounted file using a trusted cluster context and requested the ClusterIP Service directly on the server, which returned `KubeBerth storage trial v1` in this test. Also check PVC Bound and Pod 1/1. Applying manifests alone does not establish availability. The default deploy role permits port-forward and denies exec. If your template disables port-forward, have an administrator verify the Service through a trusted context rather than broadening permissions.

## 4. Promote across Test and Prod namespaces

This drill used **three namespaces on the same single-node cluster**. It does not establish independent production-cluster or high-availability readiness.

| Operation | Observed result |
| --- | --- |
| Request production before QA | HTTP 400; acceptance could not be skipped |
| Promote to Test | HTTP 200; target PVC Bound; business HTTP returned example content |
| Record QA acceptance | HTTP 200 |
| Request production | HTTP 202, pending |
| Administrator approves | HTTP 200; Prod rollout succeeded, PVC Bound, HTTP returned example content |
| Scoped PATCH after production freeze | HTTP 403; write rejected |

Requests and promotion used platform APIs. The QA sign-off endpoint requires admin, ops or a lead from the release’s team; an ordinary qa role or space access pack cannot sign off directly. Release tracks require Test acceptance and automatically freeze Prod by default, but both settings are configurable: confirm they are enabled. For console or MCP alternatives, follow [release promotion](./releases.md), checking Test, diff and approvals. Prepare data independently in each environment; promoting PVC definitions does not copy data.

Freeze blocks create, update, PATCH, delete and exec/attach through the scoped proxy, and rejects new OpenAPI resource requests. It does not freeze application data writes or prevent administrators from using a trusted cluster context. Port-forward is outside the freeze block and remains subject to access-pack permissions. This test specifically verified a scoped PATCH returning 403 after freeze.

## 5. HTTPS control plane and recovery checks

**Control-plane configuration and recovery checks are separate from the Prod namespace promotion drill above.** The official v1.0.2 `backup` command produced a mode-0600 archive. The database and matching encryption material were restored into a separate directory on the same host. The original control plane was stopped before starting a loopback-only, self-signed TLS systemd service. An untrusted client rejected the connection (curl 60); Python HTTPS requests using the explicit public CA returned 200 and read back 3 spaces, 5 requests and 1 release track. This verifies certificate trust for that client, not certificate verification in v1.0.2-generated kubeconfigs.

The systemd service was active/enabled after a service restart, and the original Prod application passed rollout and HTTP checks again. The host was not rebooted. A second backup was extracted into an isolated directory: SQLite `PRAGMA integrity_check` returned `ok`, and record counts matched 3 spaces, 5 requests, 1 release track, 1 release and 4 audit entries. This was an offline check; that copy was not started again, and counting audit entries is not a complete audit review. Database, master-key, TLS private-key and archive permissions were 0600.

This round does not cover public-domain certificates, high availability, independent production clusters or PVC business-data recovery. No recovery-time or data-loss window is promised. Continue with [HTTPS and maintenance](./quickstart.md#team-deployment-and-maintenance) and [compatibility and recovery](./compatibility.md) before team use.

An initial loopback-only kubelet listener also prevented metrics readiness. Moving it to a protected private interface made the metrics API ready. No public kubelet or management endpoint was required.

## 6. Separate release risks from unreleased development checks {#release-boundaries}

**The published v1.0.2 release still has these risks; development results do not replace release verification:**

- OpenAPI resource requests lack a write-permission check. Readonly access packs can still submit requests in an unfrozen space and may trigger automatic approval.
- Generated HTTPS kubeconfigs skip server certificate verification, and the release CLI has no `--ca-file` option. HTTPS alone does not prove the client verified the server’s identity.
- CLI-generated `SKILL.md` contains authorization material but is created with mode 0644. Restrict access files to the owner. HTTP kubeconfig URL paths also contain authorization material: never display or share them.

The temporarily isolated **`v1.0.2-dev.20261218-governance` build is unreleased**. It was used only for these additional checks, not as a release download or upgrade procedure:

| Check | Development-build server result |
| --- | --- |
| HTTPS access pack | Included the public CA without skipping certificate verification; actual `kubectl get pods` succeeded |
| Negative check with CA removed | Client rejected the connection |
| Readonly identity requests storage | HTTP 403 |
| Writable identity requests 2 GiB | Initially pending; after administrator rejection, the status query returned rejected |

Development source also tightens access-file permissions and changes new skill text to environment placeholders. These generator changes are separate from the server tests above; old packs remain sensitive. See [onboarding](./ai-workflow.md#skill-safety). MCP, scoped port-forward and the complete new-user onboarding flow still need separate verification.

## 7. Cleanup and authorization revocation

Final HTTPS reads from the official release returned 3 spaces, 5 requests and 4 audit entries, with Prod freeze still enabled. All 4 temporary trial authorizations were revoked. After administrator logout, the same session returned 401. A final official backup was created with mode 0600; historical archives remain sensitive recovery material and are not public downloads.

An unreleased development CLI with `reset-password --password-stdin` recovered this trial account. Database integrity and old-release readability were checked on an isolated restored copy first. The product command was then used without direct database edits or replacing the official v1.0.2 service. A trusted program passed the password from memory to standard input. This does not establish database compatibility across all versions; see [CLI version boundaries](../reference/cli.md#kubeberth-reset-password).

Temporary development services, namespaces and data were removed and their authorization revoked; the official service remained v1.0.2. Workstation connections to the protected management ports failed, with the final platform listening on loopback only. Public application routing was not verified.
