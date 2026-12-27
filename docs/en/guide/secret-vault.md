# Secret references and log redaction

To deploy an application, the assistant needs the Secret name and key. An administrator stores the value in the cluster. The assistant writes a reference and Kubernetes supplies the value when the container starts.

**Store the Secret → list keys → reference a key → review redacted diagnostics**

## 1. Store a Secret

In the target space, open **Storage & Config → Secret Vault**. Create a Secret named `vault-app-secrets` and add a `DATABASE_URL` key. Enter the value only in the console and keep the description free of sensitive information.

The vault creates or updates a Kubernetes `Opaque` Secret directly in the target namespace. KubeBerth uses AES-256-GCM for sensitive database fields such as cluster configuration. Verify the cluster's own encryption at rest and access policies separately.

## 2. Look up available keys

The `readonly`, `deploy` and `edit` presets disable `AllowSecrets` by default. With this setting, the guardrail proxy denies direct reads and writes of Secrets. Ask the assistant to call `list_vault_secrets` or query the metadata through OpenAPI.

Set `KB_API` to your platform URL followed by `/openapi/v1`. Supply `KB_TOKEN` locally from the access pack.

```bash
curl -sS "$KB_API/secrets" -H "Authorization: Bearer $KB_TOKEN"
```

OpenAPI returns the list under `items`. The MCP tool uses `secrets`. Both return metadata such as names and keys and omit the values. An excerpt from the OpenAPI response follows.

```json
{
  "items": [
    {
      "name": "vault-app-secrets",
      "keys": ["DATABASE_URL"],
      "managed": true
    }
  ]
}
```

## 3. Reference the key in a workload

Add this fragment to the relevant container in `spec.template.spec.containers[]` in a Deployment. The referenced Secret must exist in the same namespace. Match the `key` exactly.

```yaml
env:
  - name: DATABASE_URL
    valueFrom:
      secretKeyRef:
        name: vault-app-secrets
        key: DATABASE_URL
```

If the space enables `restrictSecrets`, the administrator must add this Secret name to `allowedSecrets`. Metadata visibility and reference permission are separate. With strict workload rules, submit a complete native manifest using `kubectl create` or `kubectl replace`.

Verify Pod readiness and application connectivity without printing environment variables. If a container reports a missing Secret or key, check the spelling and case against the metadata in the target space.

Before [promoting a release](./releases.md), provision the corresponding Secret in the target space. If the Secret names differ, set `vaultSecretMap` in the environment overlay. The mapping changes references only. Keep the key names consistent and provision production values independently.

## What log redaction covers

| Entry point | Scope |
| --- | --- |
| `diagnose_space` or `GET /openapi/v1/space/diagnose` | Processes issue messages, Warning events and container logs. For the first five unhealthy Pods, it skips Pending Pods and requests up to 50 recent lines from the affected container |
| `kubectl logs` or `kubectl logs -f` through the proxy | Filters the Pod log stream when the grant lacks `AllowSecrets` |

KubeBerth collects available Secret values from the namespace, excluding service account tokens and Helm release records. It trims surrounding whitespace and replaces exact matches of at least six bytes with `***REDACTED***`. For example, a log line can still show the error type after a matching connection string has been replaced.

```text
Database connection failed for ***REDACTED*** (connection refused)
```

::: warning Scope of protection
Unavailable, short, partial or encoded values may remain visible. Avoid logging sensitive information. Workloads can use the credentials injected into them, so grant deployment, container execution and Secret permissions only as needed.
:::

Continue to [Tri-color approvals and Gateway API](./tri-color-approvals.md).
