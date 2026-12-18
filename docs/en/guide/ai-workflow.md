# Connect Cursor or Claude Code to a development space

Claim a space with your team invitation, check the AI assistant’s permissions, then deploy. An administrator must first [create a space template](./admin-handbook.md) in **Teams & Access**. If you already have an access pack, skip to step 2.

::: tip Access files
This guide covers v1.2.0. Use matching CLI and server versions. Keep kubeconfig and MCP configuration outside AI-readable files and version control. An operator configures trusted tools privately; the assistant uses them without reading their configuration. For older packs, see [migration](#skill-safety).
:::

## 1. Get an access pack

Choose either the portal or the CLI. Both create a new space. You only need one to configure MCP.

### My development environments

1. Open your invite link or append `/#/portal` to the platform URL. Enter the invite code and username. If your team uses SSO, start from the console sign-in page.
2. Select a template, fill in **Application name** and click **Request a development environment**.
3. On the access card, select **Download Pack (.zip)** and then **Copy MCP Config**. The archive contains `kubeconfig.yaml`, `SKILL.md`, `SKILL.en.md` and `README.txt`. Save the MCP configuration separately in your client.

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
| A `pending` request | Pass `request.id` to `get_request_status` as `requestId`. Wait for approval or review the reason for rejection. |

If kubectl returns a 403 with `KubeBerth guardrail:`, follow the [guardrail guidance](./guardrail-proxy.md) to adjust the manifest or request resources. Read-only credentials exclude MCP write tools.

[Explore MCP tools](../reference/openapi-mcp.md) · [Promote a verified release](./releases.md)


Continue reading: [platform changelog](./changelog.md) · [compatibility and upgrades](./compatibility.md) · [browser walkthrough](../experience.md)

## HTTPS certificates

For publicly trusted HTTPS, newly issued kubeconfigs use system trust. Native `--tls-self-signed` deployments can embed the public certificate. Administrators can specify `--access-pack-ca /path/public-ca.pem`, or `--access-pack-ca system` behind a publicly trusted reverse proxy. The certificate SAN must match `--public-url`.

When the server uses a private CA, the v1.1.0 CLI accepts `login --ca-file /path/public-ca.pem`; obtain that public CA through a trusted channel. Configure MCP / OpenAPI client trust separately. Changing `--public-url` does not regenerate existing certificates or access packs. Ask the administrator for a matching certificate and reissued pack rather than disabling verification.

## Skill text and older access packs {#skill-safety}

v1.1.0 skill files use placeholders such as `KUBECONFIG`, `KB_API`, `KB_TOKEN` and `KB_REGISTRY`. They describe how to use configured tools without embedding authorization values. This does not make `kubeconfig.yaml`, `mcp.json` or actual environment values suitable for AI input.

v1.0.2 skill files may contain authorization material, and HTTP access URLs may embed it in the path. Upgrade and reissue the pack before sharing skill text with an assistant. Existing files are not rewritten automatically. If an old pack was shared, revoke the affected grant and issue a new one. Use HTTPS for remote access.

<!-- Preserve existing section links. -->
<span id="stable-release-certificates-and-approval-history"></span>
