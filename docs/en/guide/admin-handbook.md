# Administrator guide

Already connected your cluster? [Set up a team and test an application](./first-deployment.md#team).

Help your first teammate claim a development space and verify its permissions. Complete the [quickstart](./quickstart.md) first, then configure storage, gateways and registries as needed.

## 1. Verify the cluster and platform URL

Open **Clusters** and check that the target cluster is connected and marked `dev`. The automatically registered `host-cluster` defaults to `dev`. For a test or production cluster, use **Connect Cluster** and select its actual environment. To install on a new host, choose **Bootstrap New Cluster**.

A development cluster can also host production targets. Check the target space and workload in **[Production](./production.md)** before making changes.

Have a teammate open the console URL from their own computer. If only the server can reach it, adjust the listener, HTTPS and `--public-url` before issuing access packs.

## 2. Invite your first teammate

Open **Teams & Access** and complete these steps.

1. Open **Teams → New Team**, configure hard team resource budgets (CPU, memory, storage, and Pod caps enforced across all spaces in the team, with ≥85% alerts on the Workbench), and fill in **Approver Name** and **Approver Contact**. Members can belong to multiple teams with independent per-team roles (`lead / dev / qa / viewer`).
2. Open **Teams & Access → Skills & MCP** to bind built-in or custom team Skills, catalog credential-free external MCPs, and add team instructions shipped automatically in every Access Pack. See [Team AI Kit](./ai-kit.md).
3. Open **Spaces → Space Templates → New Space Template**. Select a development cluster, set CPU, memory and storage limits, choose a lifetime and limit active spaces per member. Keep the required guardrails. Under **Token Preset**, choose **Read-Only Inspector** (`readonly`) for inspection or **Controlled Deploy (No Exec / Raw Secrets)** (`deploy`) for deployment. Optionally select a registry and sleep schedule, then select **Create**.
4. Open **Members → Generate Team Invite**. Select the team and role (**DEV**, **PM** or **QA**), review **Max Uses** and **Valid Days**, then select **Create**. Select **Copy Portal Link** in the list and share it privately with the intended member.
5. Ask the member to [claim a space and verify access](./ai-workflow.md) through **My development environments** (`/#/portal`) or `kubeberth login`.

**Check template visibility** — The Beta 3 template form has no team selector. Templates created by a platform administrator are available to all teams by default. In a separate browser profile or private window, sign in as a member of each team you need to check. In **My development environments**, verify the team name and the templates under **Request a development environment**. You can check visibility without submitting a request.

**Verify the result** — Open the member’s new space in **Spaces** and compare its environment, namespace, permissions and guardrails with the `get_space_context` output.

**Delegate management tasks** — In **Teams & Access → Members (No Login) → Add Member**, select the team and choose **LEAD** or **OPS**. Check **Allow Admin Console Login** if the member needs console access, then select **Create**. A team lead can coordinate releases for their team, record test acceptance and request production changes. Administrators or operators review production releases and changes. Testers [report their results](./releases.md) through the team’s usual channel.

## 3. Set resource approval rules

Open **Clusters → Gateway & Policy Settings**. The examples below keep manual approval enabled for non-development clusters.

| Rule | Example for a development cluster | Expected result |
| --- | --- | --- |
| Green storage threshold | Set the threshold to `10` Gi and request `5Gi` with enough space quota. | Successful provisioning returns `request.claimName`. |
| Automatic HTTP approval | Enable the rule for a healthy Service under the base domain. | Successful routing returns `request.accessUrl`. |
| Yellow preview | Set the default lease to 24 hours. | Temporary routes expire and a background task cleans them up. |
| Red manual review | Request storage above the threshold, expose TCP or request resources outside Dev. | An administrator reviews the reason in **Approvals → Manual Queue**. |

Failed automatic provisioning can also send a request to manual review. Check **Approvals → All Requests** for results. In **Resources**, check **Storage Ledger** and **Gateway API Routes** for actual volumes and routes. See [approval rules](./tri-color-approvals.md).

## 4. Enable optional services

- **External access**. Set the base domain under **Clusters → Gateway & Policy Settings** and configure DNS. In **Plugins**, select the target cluster and expand **Raw detection results** to find a `GatewayClass` such as `eg`. Verify controller readiness separately. Expand **View and select gateway adapter** and click **Activate Gateway** for the desired adapter. Check the HTTP port and click **Bootstrap Default Gateway**. Refresh, check `Gateway` in **Raw detection results** and test the URL after requesting a route.
- **Image registry**. Connect an existing registry under **Resources → Registries → Add Registry**. To deploy Zot, install `local-registry` from **Plugins → Plugin Marketplace** or use **Plugins → Import .tgz**. Bind the registry in the template or **Spaces → Guardrails & Quota**. Verify `defaultRegistry` in `get_space_context`. Source builds also need an available builder.
- **Notifications**. Configure Feishu, DingTalk or WeCom under **Approvals → Notification Channels** and select **Send Test** to verify delivery.

[Install plugins and import offline packages](./plugins.md)

## 5. Maintain existing spaces

- Inside a **Project Space**, inspect the zero-crossing microservice topology (with upstream/downstream path focus and fullscreen zoom) and manage 15 Kubernetes resource kinds (Deployment, StatefulSet, DaemonSet, CronJob, Job, Service, Ingress, HTTPRoute, ConfigMap KV form, Secret Vault, PVC, HPA form, PDB, NetworkPolicy, and ServiceAccount) with direct form/YAML editing, scaling, and restarts in non-production spaces.
- In **Guardrails & Quota**, review the rules for direct storage creation, external exposure, `hostPath` mounts and deleting stateful resources.
- Configure optional Secret / ServiceAccount allowlists and automount restrictions per space. Use listed and unlisted names to check allowed and denied workloads. Before enabling egress restrictions, review DNS and application dependencies. Test actual connectivity afterward. See [control scope](./control-scope.md).
- Enter sensitive values in **Secret Vault** and reference them in workloads with `secretKeyRef`. See [secret references and log redaction](./secret-vault.md).
- Capture a configuration snapshot before making changes. Back up databases and persistent volume data separately because configuration rollback only restores configuration. In a development space, use **Production Lock** to restrict writes or **Sleep Mode** to free idle compute resources.

## 6. Issue, rotate and revoke access {#access-grants}

Open **Teams & Access → AI Access Packs** and check the member, target space, permissions, status and expiry. Space reminders, invitation validity and grant expiry have separate settings. Development templates created in the console issue 30-day grants by default.

- To grant access for the first time or replace an expired grant, select **Issue Access Pack**. Choose a member and an existing space from the same team. Review **Preset**. Under **Token Expiry**, choose 7, 30 or 90 days, or **No expiry**. The default is 30 days. Only administrators and operators can grant production access, using **Read-Only Inspector**.
- To replace a pack for a non-production space, select **Rotate** on the grant and confirm. The console issues a new pack for the same member, space and permissions. The new 30-day term starts at rotation. After successful rotation, new requests using the old pack are denied. Deliver the new pack through a trusted channel and ask the member to [update the client and verify access](./ai-workflow.md#renew-access). Check running tasks and long-lived connections separately.
- When a grant expires, the portal directs the member to an administrator. Check team membership and the required permissions before reissuing access to the existing space. If the operation times out or the original grant has changed, refresh the list and check which grant is active before retrying.
- To revoke one grant, select **Revoke** and confirm. The account and other grants remain unchanged. Select **Show revoked grants** to verify the result. If rotation or revocation reports incomplete cluster cleanup, have an administrator inspect the Roles and RoleBindings in the target namespace.
- To disable an account, open **Teams & Access → Members (No Login)**. Locate the member, select **Offboard** and confirm. The platform disables the account and attempts to end the member’s sessions and revoke all tool grants. Check for **Disabled** and review the cleanup result. If any sessions, grants or cluster permissions still need cleanup, review them and select **Retry cleanup**.

[Explore release promotion](./releases.md)
