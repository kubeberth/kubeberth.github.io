# Release promotion and Helm delivery

Save a version of the manifests in Dev, verify it in Test, then ask an approver to deploy it to Prod. This walkthrough uses application version `v1.0.0` on the `crm` track.

**Cut in Dev → Verify in Test → Approve in Prod → Check the rollout**

## Set up a release track

In **Release Promotion → New Release Track**, bind the Dev, Test and Prod spaces. Keep the default QA requirement and automatic production freeze for this walkthrough. The freeze restricts writes through the KubeBerth proxy.

You can apply different settings to the same release in each space. Create the target Secrets and check their keys before mapping names.

| Example setting | Test | Prod |
|---|---|---|
| Replicas | 1 | 3 |
| HTTPRoute hostname | `crm-test.example.com` | `crm.example.com` |
| Secret name mapping | `crm-dev=crm-test` | `crm-dev=crm-prod` |

In Prod you can also set container CPU and memory limits and a registry prefix. Changing the prefix rewrites image references. Make sure the target registry already contains the images.

All stages must use different spaces within the same team. Choose a test space if the production track requires test acceptance. Binding a production target immediately activates [production protection](./production.md), even on a shared development cluster.

## Check and cut a release

1. Inspect `hazards` from `GET /openapi/v1/readiness` or the MCP tool `check_delivery_readiness`. Look for `hostPath` volumes, `latest` tags, missing probes, suspected middleware without persistent storage and manual changes to capture in migration scripts. Run this check separately before cutting a release.
2. In Dev, select **Create version** and enter `v1.0.0`. The release captures Deployments, StatefulSets, Services, application ConfigMaps, referenced PVC definitions, migration hook Jobs and non-temporary HTTPRoutes. Request temporary preview routes and TCPRoutes separately in the target environment.
3. Select **View Diff** to inspect the target manifests. KubeBerth tries to resolve image digests from Pod status. Unresolved references retain their original tags. If Test and Prod must use the same images, verify that every container and init container has an `@sha256:` reference. Fix missing digests in Dev and cut a new version.

::: tip How PVCs are handled
KubeBerth reuses an existing claim with the same name in the target space or tries to create it from the captured definition. Volume data stays in Dev. Check the target storage class, capacity and data initialization plan before promotion.
:::

## Verify in Test and request production approval

1. Select **Promote to Test**. Migration Jobs marked `pre-install` or `pre-upgrade` run before other manifests. KubeBerth waits up to 90 seconds per Job. Prepare any required configuration, Secrets and volumes in advance.
2. Check the Pods and services in Test. After acceptance testing, select **QA Verify**. A track with a Test space and the QA requirement enabled blocks production requests until verification.
3. Review **Prod Diff** and select **Request production release**. Production requests require manual approval in [Approvals](./tri-color-approvals.md). Configured notification channels can alert reviewers.
4. After approval, KubeBerth saves existing configuration and applies the approved manifests. The first release may have no previous configuration and no snapshot. Check application readiness after the manifests are applied.

For a Deployment named `crm`, set `$PROD_KUBECONFIG` to a file with read access to the target space and `$PROD_NAMESPACE` to the production namespace.

```bash
kubectl --kubeconfig "$PROD_KUBECONFIG" -n "$PROD_NAMESPACE" rollout status deployment/crm --timeout=2m
```

Look for `successfully rolled out`, then test a key operation through the application's public or internal endpoint.

## What rollback restores

The Production column offers rollback for **deployed releases with a saved pre-deployment snapshot**. It reapplies the saved Deployments, StatefulSets, Services and ConfigMaps. Recovery time depends on scheduling, image pulls and application startup.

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
