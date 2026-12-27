# Connect Cursor or Claude Code to a development space

Already have an access pack? [Run the sample application and check the response](./first-deployment.md#verify).

Regular team members signing in to **My Workspace** (`#/portal`) can inspect assigned project spaces, on-demand service logs, and read-only release status right away without an AI grant. **Local AI Access Packs are an on-demand authorized local tool**: once your team issues a space grant, follow the steps below to obtain your real-name pack, verify permitted scope, and deploy under guardrails. If you already have an access pack, skip to [step 2](#_2-verify-access-without-changing-resources).

![My Workspace member view (beta.6 UI with sample data)](/media/console/en/portal.webp)

*Figure: Member My Workspace view with assigned spaces, on-demand service logs, read-only release versions, and on-demand AI onboarding (beta.6 UI with sample data).*

::: tip Access file boundaries
Use matching CLI and server versions. Keep `kubeconfig.yaml`, `kubeberth.env`, and token-bearing MCP configuration outside Git repositories and AI-indexed directories. Configure trusted local clients privately so the assistant invokes tools without reading raw credentials. See [skill text and access pack safety](#skill-safety).
:::

## 1. Sign in or accept an invite to get an access pack

### Web entry: My Workspace (`/#/portal`)

Distinguish between **invite-code onboarding** and **regular account sign-in**:

1. **Joining with a team invite link (new members or additional teams)**:
   - While signed out, open the invite link (`/#/portal?invite=kb-inv-...`) or click **Open My Workspace** (`#/portal`) on the sign-in screen. Confirm the team, role, and bound spaces, enter the invite code, username, and an optional password (≥6 chars), and click **Join Team**.
   - If you are **already signed in**, opening a new invite link displays a banner at the top of **My Workspace** — click **Accept & claim packs** (or **Accept & join team**) to join the team incrementally and claim newly bound space packs without affecting existing teams or grants.
2. **Signing in with an existing account (no invite code)**:
   - If an administrator enabled web sign-in for your account (or you set a password when joining earlier), sign in on the **main console sign-in page (`/#/`)** using your username/password or Enterprise SSO. Regular team members land automatically in **My Workspace** (`/#/portal`). The unauthenticated `/#/portal` form requires an invite code and cannot be used for password-only login.
3. **Downloading and installing the pack**:
   - When an invite binds non-production spaces (or an admin issues/renews a grant), select **Download Pack (.zip)** on the access card (if multiple spaces were issued together, use the switcher at the top of the card to download each space's pack).
   - In beta.6, the archive bundles `kubeconfig.yaml`, `SKILL.md` / `SKILL.en.md`, your team's `skills/*/SKILL.md`, credential-free `mcp/mcp.template.json`, `mcp/clients.md`, and `install-ai-env.sh`; run `bash ./install-ai-env.sh --client auto` to isolate private credentials under `~/.kubeberth/spaces/<namespace>/` (`0600`) and install pure-rule Skills locally (see [Team AI Kit](./ai-kit.md)). For built-in MCP setup, you can also click **Copy MCP config (sensitive)** and paste it into a trusted local client.
   - If **My Workspace** shows "No project spaces assigned to you yet", ask your Team Admin to grant a space or share a space-bound invite link.

Whenever your team updates Skills or MCP templates, source `kubeberth.env` and run `kubeberth sync` — or download the credential-free rules sync ZIP from **My Workspace → Team AI Skills & MCP Catalog** — without rotating your token.

### Command line (`kubeberth login`, requires server-side space templates)

When space templates have been configured via the platform API, [install the CLI](./quickstart.md) and run `kubeberth login` in an empty private folder outside your project repository:

```bash
kubeberth login \
  --server "${KB_SERVER:?Set KB_SERVER first}" \
  --invite "${KB_INVITE:?Set KB_INVITE first}" \
  --username "${KB_USERNAME:?Set KB_USERNAME first}" \
  --space crm-dev \
  --output-dir ./.kubeberth
```

Look for `Dev Sandbox Ready` and check that `./.kubeberth/` contains `kubeconfig.yaml`, `SKILL.md`, and `mcp.json`. The CLI uses the first available space template unless `--template` is set. Because the web console now centers on admin-created Project Spaces and space-bound invite links rather than a template UI, seeing `No Space Templates configured yet` means no local files were written — open `/#/portal` (**My Workspace**) to download the pack for an assigned space instead.

Keep the generated files private and exclude them from version control. Do not paste their contents into chat.

### Replace an access pack before it expires {#renew-access}

In **My Workspace** (`/#/portal`) → **Project Spaces**, check the space and grant expiry. For an active non-production grant with an expiry date, select **Renew** and confirm. The replacement keeps the same space and permissions for a fresh 30-day term starting immediately (grants with no expiry omit the renewal button).

Successful renewal or administrator rotation immediately invalidates the old pack. Download the new pack, replace the kubeconfig your client uses, update the MCP configuration separately and verify access as described below. If the grant has expired, ask an administrator to [reissue access to the existing space](./admin-handbook.md#access-grants). Revoked grants are also ineligible for self-service renewal.

## 2. Verify access without changing resources

Merge the copied configuration or CLI-generated `mcp.json` into your client’s local MCP settings, keeping any existing servers. The server URL should be the platform base URL followed by `/mcp`. Once connected, ask your assistant to perform a read-only check.

> Call only get_space_context. Report the space, namespace, environment, permissions and enabled guardrails. Do not modify any resources.

Check `space`, `namespace`, `env`, `permissions` and `guardrails` before continuing. Stop if the environment differs from what you expected. The `quota` field shows configured limits.

You can also run kubectl in the directory containing `kubeconfig.yaml`. An empty space may return `No resources found`.

```bash
kubectl --kubeconfig ./kubeconfig.yaml get pods
```

## 3. Deploy in Dev

Check that your template allows writes, the cluster can pull your image and the assistant can run kubectl locally. For an application with an image already selected and listening on port 8080, configure the trusted client privately, then ask the assistant to do the following without giving it the access directory.

> Use the trusted tools already configured by your administrator. In the verified dev space, deploy one replica from the project image and create a ClusterIP Service on port 8080. Do not read, print or upload kubeconfig.yaml, mcp.json, actual environment values or the entire access pack. Use vault references for secrets. Keep external ports closed. Check Pod readiness and Service endpoints and report actual results.

Verify the workload and service with `inspect_space_resources`. For unhealthy Pods, review events and logs with `diagnose_space`. Request a route only after the Service has ready endpoints.

| Scenario | Next step |
| --- | --- |
| Starting from source | Verify the registry, builder and Git repository access. Run `start_source_build` and check progress with `list_space_builds`. |
| Persistent storage | Use `request_storage`. After approval, mount the volume named in `request.claimName`. |
| External access | Once the gateway is configured, call `request_route`. Test `request.accessUrl` after approval. |
| A `pending` request | Send the reviewer the `request.id`, target space and purpose. Pass `request.id` as `requestId` to `get_request_status` to check the decision. If rejected, review the reason. |

If kubectl returns a 403 with `KubeBerth guardrail:`, follow the [guardrail guidance](./guardrail-proxy.md) to adjust the manifest or request resources. Read-only credentials omit MCP mutation tools for requesting resources or starting builds.

After verifying the development deployment, share the space name, image version, and results with a Team Admin, Platform Admin, or operator so they can cut an immutable version in **Releases** (`#/releases`) and deploy it to Test. Testers sign into **My Workspace** (`/#/portal`) and inspect **Current releases for review & preview** (regular members do not have a **Releases** menu), test the endpoint, and report results so the release handler can click **Verify**.

### Trace MCP tool calls {#mcp-audit}

To correlate operations, pass a non-sensitive `taskId` as a tool argument or set the `X-KubeBerth-Task-ID` header. Both values must match if supplied together. Use 1–64 characters. Start with an ASCII letter or digit. Subsequent characters may also include periods, underscores and hyphens. Keep prompts and credentials out of the ID.

Platform Admins and Operators can open **Audit Log** (`#/audit`) in the left sidebar, filter by space and MCP tool calls, expand details to inspect the tool name, actor, request ID, status, and duration, and use **Advanced tracing** (credential + task ID) to open task timelines. (Team Admins do not see global **Audit Log** in the sidebar; they can review team space events under **Spaces → Governance → Activity** or via team-scoped audit APIs.) Records correlate only within the same space, grant, and task ID, and a task ID alone cannot prove who authored a prompt.

- KubeBerth records the outcome of authenticated MCP `tools/call` requests with parseable parameters. The audit event omits tool arguments, prompts, response content and raw downstream diagnostics. Check client-side tools separately.
- `request_storage`, `request_route` and `start_source_build` first record **Started** (102). If that event cannot be saved, the platform stops before submitting the operation. **Tool returned** (200) indicates a completed call. Check approval, volume binding or build status separately.
- The start and result events share the same MCP request ID. If you see only the start event, the client times out or the outcome could not be recorded, check the original request or build with `list_resource_requests`, `get_request_status` or `list_space_builds` before retrying. Use the MCP request ID to trace a call and the resource request’s `request.id` to look up its status.

[Explore MCP tools](../reference/openapi-mcp.md) · [Test sign-off and production release](./releases.md)


[Platform release notes](./changelog.md) · [Environment compatibility](./compatibility.md) · [Browser walkthrough](../experience.md)

## HTTPS certificates

For publicly trusted HTTPS, newly issued kubeconfigs use system trust. Native `--tls-self-signed` deployments can embed the public certificate. Administrators can specify `--access-pack-ca /path/public-ca.pem`, or `--access-pack-ca system` behind a publicly trusted reverse proxy. The certificate SAN must match `--public-url`.

If the server uses a private CA, obtain its public certificate through a trusted channel and add `--ca-file /path/public-ca.pem` to the CLI login command. Configure MCP / OpenAPI client trust separately. Changing `--public-url` does not regenerate existing certificates or access packs. Ask the administrator for a matching certificate and reissued pack rather than disabling verification.

## Skill text and access pack safety {#skill-safety}

Skill files use placeholders such as `KUBECONFIG`, `KB_API`, `KB_TOKEN` and `KB_REGISTRY`. They describe how to use configured tools without embedding authorization values. This does not make `kubeconfig.yaml`, `mcp.json` or actual environment values suitable for AI input.

Use HTTPS for remote access. HTTP access URLs can contain credentials in the path. Keep full URLs and access packs private. If either is exposed, check the grant name and space in **My Workspace** and immediately ask an administrator to [revoke the affected grant and issue a replacement](./admin-handbook.md#access-grants). Keep the access pack and full URL out of the report.

<!-- Preserve existing section links. -->
<span id="stable-release-certificates-and-approval-history"></span>
