# Connect Cursor or Claude Code to a development space

Already have an access pack? [Run the sample application and check the response](./first-deployment.md#verify).

Claim a space with your team invitation, check the AI assistant’s permissions, then deploy. An administrator must first [create a space template](./admin-handbook.md) in **Teams & Access**. If you already have an access pack, skip to step 2.

::: tip Access files
Use matching CLI and server versions. Keep kubeconfig and MCP configuration outside AI-readable directories and version control. An operator sets up trusted tools privately so the assistant can use them without reading their configuration. See [skill text and access pack safety](#skill-safety).
:::

## 1. Get an access pack

Choose either the portal or the CLI. Both create a new space. You only need one to configure MCP.

### My development environments

1. Open your invite link or append `/#/portal` to the platform URL. Check the team and role, enter the invite code and username, then select **Join Team Now**. If your team uses SSO, start from the console sign-in page.
2. In **My development environments**, select a template, fill in **Application name** and click **Request a development environment**. If the team has no available environments, ask an administrator to [check template visibility](./admin-handbook.md).
3. On the access card, select **Download Pack (.zip)**. In addition to `kubeconfig.yaml` and `SKILL.md` / `SKILL.en.md`, the upgraded Access Pack bundles your team's `skills/*/SKILL.md`, credential-free `mcp/mcp.template.json`, `mcp/clients.md`, and `install-ai-env.sh`; see [Team AI Kit (Skills & MCP)](./ai-kit.md). For direct MCP setup, follow the script or select **Copy MCP config (sensitive)** and confirm, pasting only into a trusted local client.

Whenever your team updates Skills or MCP templates, run `kubeberth sync` or download the credential-free sync archive from `/#/portal` without rotating your token.

### Command line

[Install the CLI](./quickstart.md) and set `KB_SERVER` to the platform’s base URL, `KB_INVITE` to your invitation code and `KB_USERNAME` to your username. Choose an empty output directory to avoid overwriting an existing configuration.

```bash
kubeberth login \
  --server "${KB_SERVER:?Set KB_SERVER first}" \
  --invite "${KB_INVITE:?Set KB_INVITE first}" \
  --username "${KB_USERNAME:?Set KB_USERNAME first}" \
  --space crm-dev \
  --output-dir ./.kubeberth
```

Look for `Dev Sandbox Ready` and check that `./.kubeberth/` contains `kubeconfig.yaml`, `SKILL.md` and `mcp.json`. The CLI uses the first available template unless you specify its ID with `--template`. If you see `No Space Templates configured yet`, ask the administrator to check the templates. No files have been generated yet.

Keep the generated files private and exclude them from version control. Do not paste their contents into chat.

### Replace an access pack before it expires {#renew-access}

In **My development environments → My access grants**, check the space and expiry. For an active development grant with an expiry date, select **Renew access** and confirm. The replacement keeps the same space and permissions. Its 30-day term starts immediately, so renewing early can shorten the remaining term. Grants with no expiry have no renewal button.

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

If kubectl returns a 403 with `KubeBerth guardrail:`, follow the [guardrail guidance](./guardrail-proxy.md) to adjust the manifest or request resources. Read-only credentials exclude MCP write tools.

After verifying the development deployment, give the space name, image version and results to a team lead, administrator or operator. They create a version in **Releases** and arrange testing. If you have the **QA** role, use the supplied test URL and acceptance criteria. Send the version number, results and any issues to the person handling the release, who checks the feedback and records acceptance in the console.

### Trace MCP tool calls {#mcp-audit}

To correlate operations, pass a non-sensitive `taskId` as a tool argument or set the `X-KubeBerth-Task-ID` header. Both values must match if supplied together. Use 1–64 characters. Start with an ASCII letter or digit. Subsequent characters may also include periods, underscores and hyphens. Keep prompts and credentials out of the ID.

Administrators, operators and team leads can open **Audit Log**, select a space, set **Action** to **call** and choose **Search operations**. Expand **Operation details** to check the tool, actor, request ID, tool status and duration. Under **Advanced filters**, select the credential and enter the task ID to open **Task details**. The timeline groups records by space, grant and task ID. The ID alone cannot establish who wrote the prompt.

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

Use HTTPS for remote access. HTTP access URLs can contain credentials in the path. Keep full URLs and access packs private. If either is exposed, check the grant name and space in **My development environments → My access grants**. Ask an administrator to [revoke the affected grant and issue a replacement](./admin-handbook.md#access-grants). Keep the access pack and full URL out of the report.

<!-- Preserve existing section links. -->
<span id="stable-release-certificates-and-approval-history"></span>
