# Release promotion and Helm delivery

This walkthrough uses version `v1.0.0` on the `crm` track. A developer identifies the tested development space and describes the changes. A team lead, administrator or operator creates the version in **Releases**. Testers report their findings to that person, who records acceptance and requests a production release. An administrator or operator reviews the request.

**Cut in Dev → Verify in Test → Approve in Prod → Check the rollout**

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
2. On the release track, select **Cut version** (or **Create version**). Enter `v1.0.0` in **Version Tag**, describe the changes and their impact in **Release Notes**, then submit. Release snapshots capture 12 core Kubernetes resource kinds (`Deployment`, `StatefulSet`, `DaemonSet`, `CronJob`, `Service`, `Ingress`, `HTTPRoute`, application `ConfigMap`, referenced `PVC` specs, `HPA`, `PDB`, and migration hook `Job`s). Request temporary preview routes and TCPRoutes separately in the target environment. During promotion or rollback, a centered live rollout modal tracks per-component image updates and Pod readiness in real time.
3. Select **View Diff** to inspect the target manifests. Beta 3 tries to pin images using digests reported by running Pods for the same repository. If it finds only a local image ID, conflicting digests or an unresolvable reference, it keeps the original reference. If the version warns about unpinned images, check the images on the target nodes. For identical artifacts in test and production, specify a pullable `@sha256:` reference for each container and init container in development, then create a new version.

::: tip How PVCs are handled
KubeBerth reuses an existing claim with the same name in the target space or tries to create it from the captured definition. Volume data stays in Dev. Check the target storage class, capacity and data initialization plan before promotion.
:::

## Verify in Test and request production approval

1. Select **Promote to Test**. Migration Jobs marked `pre-install` or `pre-upgrade` run before other manifests. KubeBerth waits up to 90 seconds per Job. Prepare any required configuration, Secrets and volumes in advance.
2. When the version shows **Awaiting review**, check the Pods and Services in Test. Give the tester the track name, version, an accessible test URL and the acceptance criteria. A member with the **QA** role tests the application and reports results or issues through the team’s usual ticket or communication channel. That role opens **My development environments** and has no **Releases** menu.
3. After reviewing the business test results, select **QA Verify** in the **Test** column for that version. The platform [rechecks the test target and readiness](#test-checks). Look for **Verified** and check the reviewer and time. Tracks that require verification block production requests until sign-off.
4. Check the target space and settings in **Prod Diff**, then select **Request production release**. Record the request ID and use **View approval** to follow its progress. Configured notification channels can also alert reviewers.
5. An administrator or operator opens [Approvals](./tri-color-approvals.md) → **Manual Queue**, locates the production release request by ID and selects **Approve**. Check the version, target and acceptance record in the confirmation flow. Select **Approve release** to proceed. To return the request for changes, choose **Reject** and give a reason.
6. KubeBerth saves existing configuration and applies the approved manifests. The first deployment may have no previous configuration and no snapshot. When the status reads **Applied to production · verification pending**, select **View application** and check the replicas and Service backends. An administrator or operator can [record the result](./production.md#service-checks) after testing the application endpoint.

For a Deployment named `crm`, set `$PROD_KUBECONFIG` to a file with read access to the target space and `$PROD_NAMESPACE` to the production namespace.

```bash
kubectl --kubeconfig "$PROD_KUBECONFIG" -n "$PROD_NAMESPACE" rollout status deployment/crm --timeout=2m
```

Look for `successfully rolled out`, then test a key operation through the application's public or internal endpoint.

### What KubeBerth checks at sign-off {#test-checks}

After deployment to test, Beta 3 derives a deployment identifier from the target cluster, namespace, rendered manifests and workload identity. It reads the target space again at sign-off. These checks reflect cluster state at that moment. Testers still need to exercise the application’s critical workflows.

- For each Deployment and StatefulSet in the manifests, KubeBerth checks the UID, configuration generation and image references of the listed containers and init containers. The controller must have observed the current generation. The desired replica count must be positive, and the updated, ready and available counts must each match it.
- For a Service with a selector, the selector must match the manifest and at least one address in the corresponding Endpoints object must be ready. The check skips selectorless Services, `ExternalName` Services and Services with `publishNotReadyAddresses` enabled. Check their actual access paths separately.

If workloads or backends are unready, inspect images, events, Service selectors and backends in the test space. If a workload was replaced, its generation changed or the deployment record is missing, select **View Diff**, review the changes and select **Redeploy to test**. This also applies to older versions missing a deployment record. Redeployment clears the previous test sign-off for that version. Repeat the business tests and sign off again. Resolve any pending production review for the version before redeploying to test.

## What rollback restores

For **deployed releases with a saved pre-deployment snapshot**, administrators and operators select **Restore pre-deployment configuration** in the Production column. Team leads select **Request restore**. The restore reapplies the saved Deployments, StatefulSets, Services and ConfigMaps. Recovery time depends on scheduling, image pulls and application startup.

::: warning Prepare a separate data recovery plan
A snapshot excludes PVC data, database migrations, Secrets and gateway routes. Rollback leaves newly created resources in place. An incomplete snapshot read or failed save stops the deployment. Test database backups and migration reversal before promotion. If deployment fails, inspect the resources already applied and the migration results.
:::

See [Production operations](./production.md) for the impact preview, required reason and role checks before a restore.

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
