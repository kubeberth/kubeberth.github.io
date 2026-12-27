# Release promotion and Helm delivery

This walkthrough uses version `v1.0.0` on the `crm` track. A developer identifies the tested development space and describes the changes. A team lead, administrator or operator creates the version in **Releases**. Testers report their findings to that person, who records acceptance and requests a production release. An administrator or operator reviews the request.

**Cut in Dev → Verify in Test → Approve in Prod → Deploying (wait for readiness) → Check the rollout**

![Release track detail view showing stage progression (beta.6 sample data)](/media/console/en/releases.webp)

*Beta 6 sample data: compare Dev, Test, and Prod versions on the release track detail page. While a newer version is deploying or fails, the previously live version stays shown as deployed.*

## Set up a release track

Open **Releases → New Release Track**. Enter a **Track Name** and choose the **Team** and **Dev Space**. For this walkthrough, also choose the **Test Space** and **Prod Space**. Keep **Require verification when a test space is configured** selected, review the settings and click **Create**.

You can apply different settings to the same release in each space. Create the target Secrets and check their keys before mapping names.

| Example setting | Test | Prod |
|---|---|---|
| Replicas | 1 | 3 |
| HTTPRoute hostname | `crm-test.example.com` | `crm.example.com` |
| Secret name mapping | `crm-dev=crm-test` | `crm-dev=crm-prod` |

In Prod you can also set container CPU and memory limits and a registry prefix. Changing the prefix rewrites image references. Make sure the target registry already contains the images.

Each stage must use a different space from the same team. A production track that requires verification needs a test space. Binding a production target immediately activates [production protection](./production.md), even on a shared development cluster. Select **Retain a write lock even after the production target is unbound** to keep the additional restriction after deployment if you later remove the binding.

## Check and cut a release

1. Inspect `hazards` from `GET /openapi/v1/readiness` or the MCP tool `check_delivery_readiness`. Look for `hostPath` volumes, `latest` tags, missing probes, suspected middleware without persistent storage and manual changes to capture in migration scripts. Run this check separately before cutting a release.
2. On the release track, select **Cut version** (or **Cut first version**). Enter `v1.0.0`, describe the changes and impact in **Release Notes**, and submit. In beta.6, immutable release snapshots capture normalized objects in dependency order: non-default `ServiceAccount`, application `ConfigMap`, `Service`, migration `Job`s annotated `pre-install` / `pre-upgrade`, `Deployment`, `StatefulSet`, workload-referenced `PersistentVolumeClaim` specs, `CronJob`, `HorizontalPodAutoscaler`, `PodDisruptionBudget`, `Ingress`, `NetworkPolicy`, and non-temporary `HTTPRoute`s when Gateway API CRDs exist (excluding `DaemonSet`, Secret plaintext, timed Yellow preview routes, and port-bound `TCPRoute`s). During promotion or rollback, the console opens a centered live rollout modal tracking per-component replica progress and cluster events.
3. Open the version row menu and select **Compare with Test** (or inspect the diff in the promotion modal). KubeBerth attempts to pin pullable `@sha256:` image digests reported by running Pods for matching repositories; if only a local image ID, conflicting digests, or unresolvable tags are found, it keeps the original reference. For identical artifacts across Test and Prod, specify pullable `@sha256:` digests in your development manifests before cutting a release.

::: tip How PVCs are handled
KubeBerth reuses an existing claim with the same name in the target space or tries to create it from the captured definition. Volume data stays in Dev. Check the target storage class, capacity and data initialization plan before promotion.
:::

## Verify in Test and request production approval

1. Select **To Test** (or **Promote to Test**). Migration Jobs annotated `pre-install` or `pre-upgrade` run before other manifests (waiting up to 90 seconds per Job); provision required configs, Secrets, and volumes in the target space beforehand.
2. Once deployed to Test, check Pods and Services in the test space. Regular team members and QA testers sign into **My Workspace** (`/#/portal`, without a management **Releases** menu) and check **Current releases for review & preview** for the version, test space, and access URLs (or use a preview route / port-forward for cluster-internal Services), reporting their test findings to the release handler.
3. After reviewing the test results, the release handler clicks **Verify** on that version row. KubeBerth [rechecks the live test workloads and Service backends](#test-checks). Confirm the status updates to **Verified** with reviewer and timestamp; tracks requiring test sign-off block production promotion until this step succeeds.
4. Inspect **Compare with Prod** to verify target overrides and the **quota pre-check (`quotaCheck`)**, then click **Request** as a Team Admin to submit a production release request (Platform Admins can either submit for review or execute directly in the confirmation modal).
   - **Hard block on steady-state quota exceedance**: When target steady-state demand (or a pre-deploy migration Job plus existing workloads) exceeds the target space quota, the preview modal shows the exceeded dimensions and remediation steps and disables submit/approve buttons; backend promote and approve endpoints return `409 Conflict`. Expand the quota under **Spaces** or lower replicas/limits under **Edit track**, then retry.
   - **Rolling peak warnings**: When steady-state demand exactly equals the quota limit, submission is allowed with a `maxSurge` peak risk warning. If a real rollout hits Kubernetes `FailedCreate` / `exceeded quota`, the backend converges the release to `failed` with an actionable `prodStatusReason` instead of marking it live.
5. A Platform Admin or Operator opens [Approvals](./tri-color-approvals.md) → **Manual Queue** (`#/approvals`) — or clicks **Approve** on the release row — reviews the version, target space, quota check, YAML diff, and QA sign-off, and approves the rollout (or selects **Reject** with a reason; Cancel and Reject remain available even when quota blocks approval).
6. Before applying production manifests, KubeBerth captures a pre-deploy configuration snapshot of existing `Deployment`, `StatefulSet`, `Service`, and `ConfigMap` objects (skipping empty snapshots on first deploy) and preserves existing same-name PVCs.
   - **Approval/dispatch does not mean ready**: Releases with workloads enter **`deploying` (not ready)** while the linked approval request displays `executing`. While any release on the track is `deploying`, duplicate production promotions, rollbacks, and manual production changes return `409 Conflict`.
   - Only after all target workload replicas report Ready (or for config-only changes) does the release transition to **`deployed`** (and the approval request to `approved`). `FailedCreate`/quota blocks, container crashes, or exceeding the default `3m` backend wait timeout converge the release to **`failed`** with `prodStatusReason`.
   - While a rollout is `deploying` or a rollback fails, **the previous `deployed` live version remains unchanged**. Once settled, open the production space under **Spaces** to check replicas and Service backends under **Overview → Service checks** and [record your live verification result](./production.md#service-checks).

For a Deployment named `crm`, set `$PROD_KUBECONFIG` to a file with read access to the target space and `$PROD_NAMESPACE` to the production namespace.

```bash
kubectl --kubeconfig "$PROD_KUBECONFIG" -n "$PROD_NAMESPACE" rollout status deployment/crm --timeout=2m
```

Look for `successfully rolled out`, then test a key operation through the application's public or internal endpoint.

### What KubeBerth checks at sign-off {#test-checks}

After deployment to test, KubeBerth derives a deployment identifier from the target cluster, namespace, rendered manifests and workload identity. It reads the target space again at sign-off. These checks reflect cluster state at that moment. Testers still need to exercise the application’s critical workflows.

- For each Deployment and StatefulSet in the manifests, KubeBerth checks the UID, configuration generation and image references of the listed containers and init containers. The controller must have observed the current generation. The desired replica count must be positive, and the updated, ready and available counts must each match it.
- For a Service with a selector, the selector must match the manifest and at least one address in the corresponding Endpoints object must be ready. The check skips selectorless Services, `ExternalName` Services and Services with `publishNotReadyAddresses` enabled. Check their actual access paths separately.

If workloads or backends are unready, inspect images, events, Service selectors and backends in the test space. If a workload was replaced, its generation changed or the deployment record is missing, select **View Diff**, review the changes and select **Redeploy to test**. This also applies to older versions missing a deployment record. Redeployment clears the previous test sign-off for that version. Repeat the business tests and sign off again. Resolve any pending production review for the version before redeploying to test.

## What rollback restores (not a full rollback) {#what-rollback-restores}

When a production issue requires rolling back configuration, KubeBerth offers two reviewed paths (Team Admins submit requests; Platform Admins/Ops approve and execute):

- **Roll back to a previous release version**: Click **Rollback** on the Production stage card (or **Roll back Prod here** in a version row menu), select a previously deployed or QA-verified historical version, review the YAML diff, and reapply that immutable release manifest with production overlays (`Create / Update`).
- **Restore pre-deployment snapshot**: For a live release with a saved pre-deploy snapshot, choose **Restore pre-snapshot** (or use **Spaces → Governance → Snapshots**), reapplying only the pre-release `Deployment`, `StatefulSet`, `Service`, and `ConfigMap` definitions.

::: warning Configuration rollback is not a full system rollback — prepare a separate data recovery plan
- Neither version rollback nor snapshot restore **rolls back PVC volume data or database schema/data migrations, restores Secret values or cluster-level route bindings, or automatically deletes new resource objects created after deployment**.
- Multi-object Kubernetes updates are not atomic, and recovery time depends on scheduling, image pulls, and container startup. If a deployment or rollback fails partway through, inspect applied resources and migration state individually. See [Production operations](./production.md).
:::

## Export a Helm chart or offline bundle

Select **Export Helm .tgz** on the release card. For example, inspect `crm-1.0.0.tgz` and render the manifests locally with Helm 3.

```bash
helm show chart ./crm-1.0.0.tgz
helm template crm ./crm-1.0.0.tgz --namespace crm-test
```

The first command shows the chart name and version. The second prints the rendered manifests. The chart contains image references. Supply the images separately.

For an air-gapped installation, use the console API `POST /api/v1/charts/{id}/offline-bundle` in an environment with registry access to package a chart from the catalog. Check the image list and target architecture, then load the bundle with [`kubeberth deliver`](../reference/cli.md#kubeberth-deliver).

Continue to [plugin installation and offline import](./plugins.md).


[Platform release notes](./changelog.md) · [Environment compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)
