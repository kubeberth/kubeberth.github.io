# Control scope and verification checklist

::: warning v1.1.0-rc.1 candidate published · Stable v1.0.2
This page separates an acceptance checklist from the bounded test evidence recorded below; it does not establish coverage for untested environments. The published stable baseline in this guide is v1.0.2; v1.1.0-rc.1 is published as a release candidate; v1.0.2 remains stable. Confirm new features against final code, tests and release assets. Read the [tested version boundaries](./field-test.md#release-boundaries) and [compatibility guide](./compatibility.md) first.
:::

## Roles and boundaries

- **Platform administrator**: configure policies, quotas and test identities in an isolated dev space. Keep the version, policy snapshot, cluster/CNI details and sanitized evidence.
- **Developer / AI operator**: use the space's controlled access path for both allowed and denied cases. Reference Secret names and keys without reading values.
- **Reviewer / team lead**: inspect requests, operation records and team usage. Check resources and application behavior after approval.
- **Acceptance reviewer**: review negative, concurrent and cross-team cases. Record pass / fail / not run / not applicable with reasons. Missing evidence is not a pass.

The proxy, OpenAPI/MCP and console have separate authorization paths. Independent cluster credentials require separate Kubernetes access controls. Use the [quickstart](./quickstart.md) for onboarding. The [browser walkthrough](../experience.md) is a simulation; the [field tutorial](./field-test.md) covers only its stated versions and environment.

## Scope and evidence status

| Scope | What can currently be checked | Pending acceptance for v1.1.0-rc.1 |
| --- | --- | --- |
| Identity, permissions and quotas | Existing space authorization, write/delete/exec permissions, RBAC, ResourceQuota and storage/route requests | Verify readonly request rejection, cross-team isolation, revocation, quota boundaries and races beyond UI checks |
| Workload Secrets | Candidate reference allowlists; an unlisted Secret returned 403 and a compliant deployment succeeded in the bounded RC retest | Continue checking environment, volume and controller variants; direct-read restrictions do not establish every indirect-reference path |
| ServiceAccount | Unlisted accounts and missing explicit automount false returned 403 in the bounded RC retest | Check account variants, existing Pods and update paths separately |
| Egress networking | Allow → restrict → restore passed on the temporary k3s application path; other spaces' policy objects stayed unchanged | Other CNIs, protocols and paths remain separate checks; status alone cannot prove enforcement |
| Tasks and approvals | Existing request IDs, review records and space audit; the existing space timeline does not establish causality | Header and native kubectl task paths passed the bounded RC retest; continue checking propagation and authorization for other clients; never infer ownership from nearby timestamps |
| Resource usage and idle investigation | Team/space/owner views distinguish actual CPU/memory samples, requests/limits and PVC requested capacity | Current fields aligned; bounded Round-3 results below; missing data is not zero and requested PVC capacity is not application data volume |

## Release-candidate source contracts

These contracts come from this round's working tree and must follow subsequent changes. They are not released API commitments.

### Workload and egress policies

Space `guardrails` adds `restrictSecrets` / `allowedSecrets`, `restrictServiceAccounts` / `allowedServiceAccounts`, `disableServiceAccountAutomount` and `restrictEgress`. New switches default off. An enabled name restriction with an empty list permits no corresponding references. Secret reference permission does not grant direct read access.

The controlled proxy inspects complete native Pod, ReplicationController, Deployment, StatefulSet, DaemonSet, ReplicaSet, Job and CronJob templates. With strict reference rules, all PATCH operations (including server-side apply), unparseable templates, custom controllers and ServiceAccount mutations require administrator review. Use complete native manifests with create or replace. Apply can retain unchecked fields and is not an allowed alternative under these strict rules. An omitted account is checked as `default`. Disabling automount requires explicit `automountServiceAccountToken: false` and also restricts projected ServiceAccount tokens. Inspect existing Pods, external controllers and independent credentials separately.

The `kubeberth-space-egress` policy selects all Pods in the space and currently allows only TCP/UDP 53 to `kube-system`. Assess dependencies and CNI behavior first. Server-owned `egressPolicyStatus` values include `submitted-enforcement-unverified` for submission and `disabled` for the platform policy being off. Other NetworkPolicies can affect effective connectivity; status is not an isolation test. Name conflicts must not overwrite policies owned by others.

### Explicit tasks

OpenAPI and the proxy accept `X-KubeBerth-Task-ID`; they can also parse `kubeberth-task/<id>` in User-Agent, and the proxy supports task paths. Every MCP tool accepts optional `taskId`; write tools propagate it to OpenAPI, while reads do not create a mutation timeline. IDs contain 1–64 ASCII letters, digits, dots, underscores or hyphens, starting with a letter or digit. Do not include business content or sensitive data. Conflicting identifiers must be rejected.

Console-authenticated `GET /api/v1/audit/task` requires `spaceId`, `tokenId` (the issuance record ID, never the authorization value) and `taskId`. Audit permission plus team/space and credential checks apply. A name alone never joins identities. Audit results are limited to 500 and the build query window to 100; this is not an unlimited complete history. Caller-supplied tags do not authenticate an actor as AI or prove business success. The old same-space approval audit still cannot establish causality from timing.

For kubectl, use `--server` with the controlled `/tasks/<id>` path. The following is an illustrative **HTTPS URL without embedded authorization**; replace only the public hostname and non-sensitive cluster ID with your approved endpoint. Keep the issued kubeconfig outside AI-readable files. Do not adapt this example to legacy URLs containing authorization in the path, and do not disable certificate verification.

```bash
kubectl --kubeconfig "${KUBECONFIG:?Set the issued client configuration path}" \
  --server https://kb.example.com/k8s-proxy/CLUSTER_ID/tasks/acceptance-01 get pods
```

### Resource usage and idle investigation

Resource governance groups resources by team, space and responsible owner. Current source registers console-authenticated `GET /api/v1/governance`, with optional `clusterId` / `teamId` filters. Global administrators can inspect authorized clusters; leads stay within their team, while other members are further limited to spaces they own. The response contains `sampledAt`, `spaces` and `memberBasis: space_owner`: owner attribution is not resource-creator attribution. Inventory aliases for the same cluster/namespace are counted once. The source fields below are aligned; the bounded Round-3 cluster results are recorded below.

Keep these measurements separate:

- **Actual CPU/memory samples**: observations from the metrics source, with sample time, source and availability. They are not historical usage totals; missing or failed samples must not become zero.
- **Resource requests and limits**: configured scheduling requests and limits. Requests are not measured consumption. A sleeping or scaled-down workload's retained template requests are not proof of current activity.
- **PVC requested capacity**: capacity requested by the claim. This is neither the amount of application data nor used filesystem capacity.

Current per-space fields:

| Field | Meaning |
| --- | --- |
| `usage.cpuRequestMilli` / `usage.memRequestBytes` | Requests from active Pod specifications, in millicores / bytes; not measured use |
| `usage.cpuActualMilli` / `usage.memActualBytes` | Actual metrics, independently nullable when a dimension lacks complete usable coverage |
| `usage.pvcRequestBytes` | Requested PVC capacity in bytes; not application data volume or used capacity |
| `usage.podCount` / `usage.runningPods` | Active and running Pod counts; unavailable inventory remains `null` |
| `metricsCoverage.expectedPods` / `cpuMeasuredPods` / `memoryMeasuredPods` | Expected active Pods and separately covered CPU/memory Pods; partial coverage is not a complete total |
| `metricsCoverage.oldestSampleAt` / `newestSampleAt` | Actual sample time range; the snapshot's `sampledAt` is a separate collection time |
| `missing` / `candidates` | Missing sources and review clues; inspect these before interpreting numeric fields |

A confirmed empty active-Pod inventory can return zero actual values without metric samples; distinguish this inventory-derived empty state from measured activity by checking coverage and sample times. Pod/PVC inventory failures remain unavailable, and a partial actual sample is not exposed as a complete total. Round-3 exercised complete and partial coverage on the environment below; repeat these checks on other target environments.

Idle candidates such as sleeping spaces, no running instances, unmounted volumes or old recorded activity require human review. Absent activity history and missing samples do not prove idleness. Unmounted volumes can hold important data. Check the observation window, workload type and owner before making a decision; this workflow does not authorize automatic reclamation.

## Minimum verification steps

Use disposable test resources and isolated identities. Keep only HTTP status, resource kind/name, non-sensitive correlation IDs and sanitized errors. Do not retain access packs, full request URLs, environment values or Secret bodies.

### Permissions and quotas

1. Configure a space with available quota and issue readonly and deployment identities.
2. Deploy an ordinary application with the deployment identity. Attempt writes and resource requests as readonly: expect rejection without resource creation. Inspect HTTP responses and cluster state, beyond disabled buttons.
3. Try another team's identity against the space, requests and records. Revoke the original identity and retry access.
4. Request resources beyond space/team budgets and inspect both rejection and Kubernetes quota. Check allowed actions alongside blocked deletion, exec, storage and exposure operations.

### Workload Secrets and ServiceAccounts (release candidate)

1. Prepare acceptance-only Secret names and ServiceAccounts without exposing values to AI. Configure an allowed name and an unlisted name.
2. Check regular/init containers, individual and bulk environment references, Secret volumes, projected sources and image-pull references. Confirm supported workload kinds against final code.
3. Test allowed/unlisted names, empty allowlists and disabled restrictions with CREATE, PUT and PATCH. Initial creation alone is insufficient.
4. Test explicit/default accounts and automount settings. Confirm denied requests never reach upstream writes. Inspect existing Pods after policy updates; do not assume retroactive cleanup.

### Network restrictions (release candidate)

1. Record the CNI and its NetworkPolicy support. Establish application, DNS and required dependency behavior in a test space.
2. Enable egress restrictions and inspect policy objects and platform status. Test expected allowed and denied connections; record destination categories without sensitive addresses.
3. Simulate policy submission failure and confirm that UI/API status does not claim enforcement. Disable the restriction and verify cleanup and connectivity.
4. Check IPv4/IPv6, established connections and deployment-specific boundaries separately. Mark unrun cases explicitly. Avoid default-deny experiments in shared application spaces.

### Explicit tasks and approval records (release candidate)

1. Once the interface is final, use two distinct tasks for allowed, denied and pending operations. Check correlation IDs across submission, lookup, review and audit.
2. Operations without a task must remain unassociated. A shared space, actor or nearby timestamp is insufficient.
3. Check requester, space, submission time, reviewer, review time, decision and resource result. Missing fields remain unrecorded. Verify readiness and business endpoints separately after approval.
4. Query with an identity lacking access to that team's task and check for record leaks. The existing latest-200 space audit is a troubleshooting clue, not an approval execution chain.

### Team, space and owner usage / idle investigation

1. Compare team, space and responsible-owner views with a test application's known requests/limits. Document ownership rules explicitly; unattributed resources must not be assigned to individuals automatically.
2. Test available/unavailable metrics and partial cluster failures. Keep CPU/memory requests, limits and actual use distinct. Missing actual metrics do not mean zero load or idleness.
3. Inspect actual CPU/memory sample timestamps and availability independently from configured requests/limits. Verify PVC requested capacity against the claim spec; never label it application data volume or used capacity.
4. Review idle candidates using an observation window, workload state, requests and actual use. Explain absent metrics, scheduled workloads and scaled-down spaces. This checklist does not authorize automatic deletion or reclamation.

## Concurrent acceptance

These are end-to-end acceptance scenarios, not throughput or concurrency guarantees. The isolated PostgreSQL/MySQL Store concurrency checks below cover only their stated persistence paths; they do not complete these cluster scenarios. Submit two operations together in an isolated environment. Keep non-sensitive IDs, response codes and final state; inspect persisted records and cluster side effects for every case.

| Scenario | Final invariant to check |
| --- | --- |
| Two reviewers approve one request | One effective resource allocation; consistent decision, reviewer and result; explicit duplicate-operation response |
| Approve and reject the same request together | One final state, without a rejected request allocating resources |
| Two requests compete for the remaining quota | No final quota overrun; unsuccessful requests do not claim approval or leave unexplained resources |
| Workload submission races with policy update | Document effective ordering and inspect actual policy; an old-policy allowance is not evidence of new-policy protection |
| Two tasks operate in one space | Preserve separate explicit associations; unassociated operations stay unassociated |

Do not assume every conflict returns 409. Record final response codes and retry semantics from the implemented contract.

## Integration evidence received {#integration-evidence}

The integration coordinator reported the following on 2026-12-18. They are bounded results, not a full RC acceptance report:

| Scope | Result and limit |
| --- | --- |
| Offline binary installation | The current `scripts/package-offline.sh` fetched official **v1.0.2** assets on macOS. The transferred bundle installed on Linux amd64 inside `unshare --net`; the binary SHA matched. This verifies the disconnected binary installation, not RC assets, k3s, images or application delivery. |
| External-database concurrency | Two Store instances sharing an isolated PostgreSQL database, and separately MySQL **8.4**, passed request/approval concurrency regression **three consecutive times each**. The PostgreSQL version was not supplied. This is not full-platform external-DB production, upgrade/recovery, task-audit or HA acceptance. |

The original [v1.0.2 field evidence](./field-test.md) remains unchanged. A bounded RC cluster retest is recorded below; the resource-interface Round-3 result is recorded below; v1.1.0-rc.1 is a published candidate and v1.0.2 remains stable. See [compatibility](./compatibility.md#integration-evidence) for the same boundaries.

## Bounded RC cluster retest {#rc-cluster-check}

The coordinator supplied these RC results on 2026-12-18. The environment was a **single Linux amd64 host**, with a separate TLS instance and database on the original host; the existing service was unaffected. These results do not announce release publication or establish other environments.

| Check | Observed result |
| --- | --- |
| Egress restriction and rollback | A temporary application inside k3s was reachable, became blocked after `restrictEgress` was enabled, and was reachable again after withdrawal. NetworkPolicy objects in other spaces remained unchanged. |
| Workload references and automount | An unlisted Secret, an unlisted ServiceAccount, and omission of explicit `automountServiceAccountToken: false` each returned 403. A compliant deployment succeeded. |
| Explicit task correlation | Both task-ID headers and the native kubectl task path were queryable. Rejection and request reuse left separate records. |
| Frozen and revoked access | A frozen write returned 403; access after revocation returned 401. |
| Latest resource interface | The bounded [Round-3 resource check](#resource-round3) verified complete/partial coverage, request/sample separation, PVC requested capacity and space-owner attribution. |

The egress result applies to this k3s test path only, not every CNI, protocol, established connection or network destination. Queryable task records do not prove business success or an unlimited immutable history. The original [v1.0.2 field tutorial](./field-test.md) remains unchanged.

## Round-3 resource evidence {#resource-round3}

On 2026-12-18, the coordinator reported an independent **v1.1.0-rc.1** service on a real **k3s / Linux AMD64** environment. The following values are the observations from this run, not universal performance or compatibility claims. No actual endpoint or access configuration is published here.

| Check | Observed result |
| --- | --- |
| Configured requests | Two Pods requested a combined **50m CPU / 64Mi memory**. These are scheduling requests, not measured consumption. |
| Complete actual sample | In the same sample, actual CPU was **0m** and memory **25,739,264 bytes (about 24.55 MiB)**. CPU and memory coverage were both **2/2**; values matched the direct Metrics API output. The CPU value describes this sample only. |
| Partial coverage and recovery | Adding a Pod waiting for scheduling changed coverage to **2/3**. Both actual CPU and memory became **`null`**, displayed as unknown rather than zero or a partial total. Removing that Pod restored the complete-coverage state. |
| PVC requested capacity | Total **2Gi**: one **1Gi** claim was Bound; another **1Gi** claim waited for a consumer and appeared as an unmounted-volume clue. This is requested capacity, not application data volume or used capacity; the clue is not permission to delete it. |
| Responsible owner | The space was attributed to its owner. This is space ownership, not attribution to every resource creator. |
| Historical task timeline | An existing task timeline remained queryable after this RC instance upgrade. This is one observed upgrade path, not proof of every cross-version migration or a complete immutable history. |

The run covers one cluster, architecture, independent service and observed sample window. It does not establish a long-term resource trend, every team's visibility rules, other metrics providers, high availability or external-database upgrade compatibility. Keep the earlier [RC checks](#rc-cluster-check) and [v1.0.2 field evidence](./field-test.md) within their separate boundaries. v1.1.0-rc.1 is published as a candidate; v1.0.2 remains stable.

## Evidence and release gate

Each record needs: target version/commit, environment, role, policy/input summary, expectation, observation, status, evidence location, reviewer and date. Evidence contains sanitized metadata only. Record code inspection, unit tests, browser simulation and real-cluster verification separately.

Before adopting the candidate, check actual source fields, test results and uncovered boundaries. Unrun items remain unverified. This checklist does not replace [upgrade recovery rehearsal](./compatibility.md) or [application data and rollback checks](./releases.md).
