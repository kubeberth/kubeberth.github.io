# Connect Cursor or Claude Code to a development space

Claim a space with your team invitation, check the AI assistant’s permissions, then deploy. An administrator must [create a space template](./admin-handbook.md) first. If you already have an access pack, skip to step 2.

::: warning Check the access-pack version first
Original v1.0.2 HTTP access URLs can embed authorization in their paths, and old skill files can contain authorization material. Keep the whole pack out of chat and AI-readable files. Development skill text uses environment placeholders, but actual client configuration remains sensitive and old files are not rewritten automatically. HTTP examples are for local loopback evaluation; use HTTPS for team access. Read [skill safety and migration](#skill-safety) before connecting an assistant.
:::

## 1. Get an access pack

Choose either the portal or the CLI. Both create a new space. You only need one to configure MCP.

### Employee portal

1. Open your invite link or append `/#/portal` to the platform URL. Enter the invite code and username. If your team uses SSO, start from the console sign-in page.
2. Select a template, name the space and click **Vend New Sandbox**.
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

::: warning Protect your access files
The access pack and MCP configuration contain credentials. Store them in a private local directory outside version control and keep their contents out of chat. v1.0.2 skill files can also contain authorization material and must not be handed to the assistant. Use trusted tools to load configuration without exposing its contents; see the candidate fix and old-pack handling below.
:::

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

## Release candidate: certificates and approval history

These improvements are available in the v1.1.0-rc.1 release candidate, not stable v1.0.2. Confirm your installed version and its `--help` before use:

- New HTTPS kubeconfigs use system certificate verification by default. `--tls-self-signed` can embed the native public certificate; `--public-url` must match its SAN.
- `--access-pack-ca /path/public-ca.pem` selects an external public CA. With a trusted reverse proxy and native self-signed TLS, `--access-pack-ca system` avoids automatic native certificate embedding. Accept public PEM only, never private key files.
- Embedded CA trust applies to kubectl only. Configure MCP/OpenAPI client trust separately. Existing access packs need reissuing. HTTP compatibility remains, but can transmit access credentials and URLs in plaintext; prefer HTTPS.
- Approval history adds requester, space, request time, reviewer, review time, approve/reject and existing resource results. Related audit shows the latest 200 events for the same SpaceID in ascending order, without a request correlation ID. Do not infer that an approval caused an event.

The v1.1.0-rc.1 CLI `login --ca-file /path/to/public-ca.pem` trusts a public CA for that login only and still verifies SAN. Obtain the CA through a trusted independent channel. Changing `--public-url` does not regenerate an existing native certificate; configure a matching certificate and reissue access packs.

Use HTTP compatibility only for local loopback evaluation. Access URL paths can contain authorization material. Do not print, screenshot, share, log or paste complete access URLs into chat. Use HTTPS for teams and remote access.

## Development build: skill text and sensitive access configuration {#skill-safety}

Published v1.0.2 `SKILL.md` / `SKILL.en.md` files can contain authorization material. Mode 0600 does not make them suitable for AI input. Treat the entire old access pack as sensitive: do not let an agent read old skill files, `kubeconfig.yaml`, `mcp.json` or the whole access directory. Do not print or upload these files or actual environment values.

The v1.1.0-rc.1 candidate changes skill text to reference environment placeholders such as `KUBECONFIG`, `KB_API`, `KB_TOKEN` and `KB_REGISTRY` only. Plugin tool references use safe relative paths or placeholders. Operators set actual environment values privately outside AI-readable files. Actual access addresses and authorization remain in configuration for trusted clients. Agent instructions refer to already configured trusted tools without including actual access URLs.

This candidate change does not make existing packs safe. Regenerate access files after adopting a version containing the fix; existing files are not rewritten automatically. Revoke affected authorization and remove shared content if old files entered chat or another shared environment. New skill text does not authorize agents to read underlying configuration or actual environment values.
