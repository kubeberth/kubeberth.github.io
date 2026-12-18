# Control scope

This page describes **v1.2.0**. Administrators configure clusters, teams, spaces and access grants. Developers and agents use controlled entry points to deploy workloads and request resources.

## Which operations are controlled

| Entry point | Platform checks | What to inspect afterward |
| --- | --- | --- |
| Access-pack kubectl / Kubernetes proxy | Grant validity, cluster and namespace, write/delete/exec permissions, production lock and workload guardrails | Kubernetes responses, Pod readiness and space audit events |
| OpenAPI / MCP | Space authorization, write permission, freeze status and resource approval policy | Request status, approved claim name or route, and actual resource state |
| Console | Login role and team scope; administrators configure policy and reviewers decide requests | Reviewer, review time, decision and resource result |

Independent cluster credentials bypass the KubeBerth proxy. Cluster administrators still manage Kubernetes RBAC and admission policies. ResourceQuota and other cluster settings enforce space limits; an approval screen does not replace cluster quota checks.

### Where control starts and stops

A terminal or agent workspace with an independent, privileged cluster connection can still reach the cluster outside this path. Isolate those credentials and review network access, Kubernetes RBAC and admission policies separately. A space egress policy applies to workloads in the space. It does not isolate an agent running on a developer laptop.

The grant identifies the authorized account and scope. A task ID associates recorded actions, not the originator of a prompt. A shared access pack cannot establish which person entered a command. Never share grants or put prompt text in task IDs.

An in-scope request stops if its assigned space or RBAC cannot be verified. After a denial, inspect the reason and use the resource request or [production review](./production.md) path. Never fall back to an administrator's cluster profile. A cluster connection error leaves runtime state unknown.

## Workload and egress policies

Default guardrails block direct PVC creation, direct external exposure, host-directory mounts and specified stateful deletions. See [Guardrails](./guardrail-proxy.md). Administrators can enable these additional space rules, which default off:

| Setting | Behavior when enabled |
| --- | --- |
| `restrictSecrets` / `allowedSecrets` | Workloads may reference only listed Secrets. An empty list denies every reference. Reference permission does not grant direct read access |
| `restrictServiceAccounts` / `allowedServiceAccounts` | Workloads may use only listed accounts. An omitted account is checked as `default`; an empty list denies every account |
| `disableServiceAccountAutomount` | Pod templates must explicitly set `automountServiceAccountToken: false`; projected ServiceAccount token volumes are denied |
| `restrictEgress` | Submit `kubeberth-space-egress` for all Pods in the namespace, allowing only TCP/UDP 53 to `kube-system` |

Reference rules inspect complete Pod, ReplicationController, Deployment, StatefulSet, DaemonSet, ReplicaSet, Job and CronJob templates, including containers, init containers, environment references, volumes and image-pull references. With reference or automount restrictions enabled, use complete manifests with `kubectl create` or `kubectl replace`. The proxy rejects writes it cannot reliably inspect, including PATCH, server-side apply, custom controllers and ServiceAccount mutations. Existing Pods are not automatically recreated; external controllers need separate controls.

Egress restrictions require a CNI that enforces NetworkPolicy and can interrupt databases, external APIs or NodeLocal DNS. Review dependencies before enabling them, then test DNS and application connections. Allow rules from other NetworkPolicies are additive. `egressPolicyStatus: submitted-enforcement-unverified` means the policy was submitted, not that traffic was blocked. `disabled` means the platform policy is off. Disabling the rule removes only the policy KubeBerth owns for that space.

## Explicit tasks and approval records

An operator can supply a short task label for audit lookup:

- Use `X-KubeBerth-Task-ID` for OpenAPI or the proxy, and `taskId` for MCP tools.
- Labels match `[A-Za-z0-9][A-Za-z0-9._-]{0,63}`. Labels supplied through multiple entry points must agree.
- Correlation uses the space, issuing credential record and label. Same-name tasks from different members or credentials remain separate. Unlabelled historical records are not assigned to a task.

Native kubectl can reuse an issued HTTPS kubeconfig with a task path. This example URL contains only an illustrative hostname and cluster ID:

```bash
kubectl --kubeconfig "${KUBECONFIG:?Set the issued client configuration path}" \
  --server https://kb.example.com/k8s-proxy/CLUSTER_ID/tasks/deploy-01 get pods
```

This task-path method does not apply to `--raw`. See the [OpenAPI / MCP reference](../reference/openapi-mcp.md#explicit-task-audit-v1-1-0-stable-release) for detail APIs and fields.

Approval records show the requester, space, submission time, reviewer, review time and decision. Check PVC binding, route connectivity and application readiness after approval. Caller-supplied labels do not identify an actor as AI or prove application success. Nearby timestamps within one space do not establish causality. An elapsed lease record does not prove resource reclamation.

## Resource usage and idle investigation

Resource governance groups resources by team, space and space owner. Team leads stay within their team; other members are limited to spaces they own. `GET /api/v1/governance` accepts `clusterId` / `teamId` and returns `sampledAt`, `spaces` and `memberBasis: space_owner`. Space ownership differs from attribution to individual resource creators. Inventory aliases for the same cluster and namespace are counted once.

| Field | Meaning |
| --- | --- |
| `usage.cpuRequestMilli` / `usage.memRequestBytes` | Requests from active Pods, in millicores / bytes; not actual consumption |
| `usage.cpuActualMilli` / `usage.memActualBytes` | Actual metrics; each dimension is `null` when it lacks complete usable coverage |
| `usage.pvcRequestBytes` | Requested PVC capacity, not application data volume or used filesystem capacity |
| `usage.podCount` / `usage.runningPods` | Active / running Pod counts; unavailable inventory remains `null` |
| `metricsCoverage.expectedPods` / `cpuMeasuredPods` / `memoryMeasuredPods` | Expected Pod count and separate CPU / memory coverage |
| `metricsCoverage.oldestSampleAt` / `newestSampleAt` | Actual sample range, separate from collection time `sampledAt` |
| `missing` / `candidates` | Missing sources and clues requiring human review |

Check coverage, sample times and missing sources before interpreting values. Partial samples are not complete totals. A confirmed empty active-Pod inventory can yield zero actual values; missing metrics remain unknown and do not prove zero load or idleness.

Sleeping spaces, no running instances, unmounted volumes and old activity records are investigation clues. Owners should consider the observation window and workload purpose before acting. The platform does not reclaim resources automatically from these clues.

## Duplicate requests and concurrent decisions

A member repeating a request for the same target may receive the existing pending or approved request. Protected request handling is serialized per cluster when reviewers approve together or approve and reject simultaneously. Later decisions cannot overwrite a completed decision. A wait timeout returns 409; check the request before retrying.

SQLite file locks coordinate processes accessing the same local database file. PostgreSQL / MySQL use session locks. These controls do not provide a transaction spanning Kubernetes and the database, or establish high availability. If a resource was created but its record could not be saved, or a database connection was lost, an administrator must reconcile the request with actual resources.

## Before deployment

In a development space, check authorization and quota, then try one allowed and one denied operation. Inspect responses, resources and audit events. For Secret/account rules, submit complete workloads using listed and unlisted names. For egress rules, test DNS and required application connections.

See [Compatibility](./compatibility.md) for tested versions and environments. The [v1.0.2 field tutorial](./field-test.md) retains its original version. The [browser walkthrough](../experience.md) explains the workflow without connecting to a cluster.

<span id="integration-evidence"></span>
<span id="rc-cluster-check"></span>
<span id="resource-round3"></span>

Historical test results are now listed in the [compatibility table](./compatibility.md#integration-evidence).

<!-- Preserve existing section links. -->
<span id="control-scope-and-verification-checklist"></span>
<span id="roles-and-boundaries"></span>
<span id="scope-and-evidence-status"></span>
<span id="stable-release-source-contracts"></span>
<span id="explicit-tasks"></span>
<span id="minimum-verification-steps"></span>
<span id="permissions-and-quotas"></span>
<span id="workload-secrets-and-serviceaccounts-stable-release"></span>
<span id="network-restrictions-stable-release"></span>
<span id="explicit-tasks-and-approval-records-stable-release"></span>
<span id="team-space-and-owner-usage-idle-investigation"></span>
<span id="concurrent-acceptance"></span>
<span id="evidence-and-release-gate"></span>
