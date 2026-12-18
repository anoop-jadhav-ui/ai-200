# Hands-on labs

<div id="lab-index" class="lab-index" tabindex="-1" markdown="1">

<p class="home-lead">Build and test a tiny HTTP API on your computer without Azure, then use what you learn to practice with Azure services.</p>

<div class="hero-actions lab-actions">
  <a class="ui-button ui-primary" href="#l0-build-the-developer-foundation">Start with L0</a>
  <a class="ui-button" data-lab-resume hidden>Resume lab</a>
  <button class="ui-button" type="button" data-lab-refresh hidden>Refresh page</button>
</div>

<p class="lab-safety">Using Azure? Read <a href="#before-any-azure-lab">Before any Azure lab</a> first. Use synthetic data and dedicated resources. Check prices and cleanup before creating anything; budget alerts don't cap charges.</p>

<nav aria-labelledby="choose-a-lab">
  <h2 id="choose-a-lab">Choose a lab</h2>
  <section class="guide-group">
    <h3 id="start-locally">Start locally</h3>
    <p class="guide-summary">Begin with L0. The other labs in this group can start locally before you try Azure.</p>
    <ul class="lesson-list lab-grid" role="list">
      <li class="lesson-card"><a href="#l0-build-the-developer-foundation"> <span class="lesson-number">L0</span> <strong>Developer foundation</strong> <span class="lab-outcome">Build a health endpoint.</span> <span class="lab-setup">Local only: Python and a terminal.</span> </a></li>
      <li class="lesson-card"><a href="#l2-images-acr-and-cloud-builds"> <span class="lesson-number">L2</span> <strong>Images and ACR</strong> <span class="lab-outcome">Build and test a container.</span> <span class="lab-setup">Docker locally; Azure for registry and cloud builds.</span> </a></li>
      <li class="lesson-card"><a href="#l5-kubernetes-manifests-and-aks-diagnosis"> <span class="lesson-number">L5</span> <strong>Kubernetes and AKS</strong> <span class="lab-outcome">Diagnose an unhealthy deployment.</span> <span class="lab-setup">Start with kubectl and a local cluster; AKS optional.</span> </a></li>
      <li class="lesson-card"><a href="#l9-postgresql-vector-retrieval-and-query-planning"> <span class="lesson-number">L9</span> <strong>PostgreSQL and pgvector</strong> <span class="lab-outcome">Compare vector queries and plans.</span> <span class="lab-setup">Start with local PostgreSQL and pgvector.</span> </a></li>
      <li class="lesson-card"><a href="#l10-redis-caching-invalidation-and-vector-search"> <span class="lesson-number">L10</span> <strong>Redis</strong> <span class="lab-outcome">Reproduce stale cache results.</span> <span class="lab-setup">Start with local Redis Stack.</span> </a></li>
    </ul>
  </section>
  <section class="guide-group">
    <h3 id="practice-azure-services">Practice Azure services</h3>
    <p class="guide-summary">Choose one service at a time. Check the setup on each card for earlier labs or tools you'll need.</p>
    <ul class="lesson-list lab-grid" role="list">
      <li class="lesson-card"><a href="#l1-identity-key-vault-and-dynamic-configuration"> <span class="lesson-number">L1</span> <strong>Identity and configuration</strong> <span class="lab-outcome">Read a secret and refresh a setting.</span> <span class="lab-setup">Azure: Key Vault and App Configuration.</span> </a></li>
      <li class="lesson-card"><a href="#l3-app-service-custom-container-hosting"> <span class="lesson-number">L3</span> <strong>App Service</strong> <span class="lab-outcome">Host a container with managed identity.</span> <span class="lab-setup">Azure: reuses L1 and L2.</span> </a></li>
      <li class="lesson-card"><a href="#l4-container-apps-revisions-and-event-driven-scaling"> <span class="lesson-number">L4</span> <strong>Container Apps</strong> <span class="lab-outcome">Split traffic and scale a worker.</span> <span class="lab-setup">Azure: start with L2/L3; worker also needs L6/L9.</span> </a></li>
      <li class="lesson-card"><a href="#l6-service-bus-reliability"> <span class="lesson-number">L6</span> <strong>Service Bus</strong> <span class="lab-outcome">Inspect retries and dead letters.</span> <span class="lab-setup">Azure: use a topic-capable tier for the topic exercise.</span> </a></li>
      <li class="lesson-card"><a href="#l7-functions-custom-events-and-event-grid-filters"> <span class="lesson-number">L7</span> <strong>Functions and Event Grid</strong> <span class="lab-outcome">Route and filter events.</span> <span class="lab-setup">Start with Python and Functions tools; Azure for publishing.</span> </a></li>
      <li class="lesson-card"><a href="#l8-cosmos-db-queries-rus-vectors-and-change-feed"> <span class="lesson-number">L8</span> <strong>Cosmos DB</strong> <span class="lab-outcome">Measure query cost and project changes.</span> <span class="lab-setup">Check vector support; projection also needs L7/L9.</span> </a></li>
      <li class="lesson-card"><a href="#l11-tracing-and-kql-investigation"> <span class="lesson-number">L11</span> <strong>Tracing and KQL</strong> <span class="lab-outcome">Follow a request across services.</span> <span class="lab-setup">Start with local traces; Azure for hosted telemetry.</span> </a></li>
    </ul>
  </section>
  <section class="guide-group">
    <h3 id="capstone">Capstone</h3>
    <ul class="lesson-list lab-grid" role="list">
      <li class="lesson-card"><a href="#l12-capstone-a-small-tenant-scoped-retrieval-backend"> <span class="lesson-number">L12</span> <strong>Tenant-scoped retrieval backend</strong> <span class="lab-outcome">Combine code from earlier labs into one backend.</span> <span class="lab-setup">Choose a host and a data store.</span> </a></li>
    </ul>
  </section>
</nav>

</div>

<details>
<summary>Before any Azure lab: safety, costs, and setup</summary>

These are exercises for you to perform, not a record of deployments already completed. Do not copy placeholders literally. Command examples offer **Bash** (Linux, macOS, or WSL) first, with **PowerShell** (Windows) retained in a second tab in the web app. Use one shell consistently: Bash assignments are `name=value`, PowerShell assignments are `$name = value`, and their environment variables and Python paths differ. Replace every `YOUR_...` or angle-bracket placeholder before running a command. Docker/Kubernetes resource paths and HTTP URLs retain their native syntax. HTTP examples use curl 7.76 or later for `--fail-with-body`.

Each lab has an implementation task, expected evidence, a controlled failure, and cleanup. Use only synthetic documents and a study subscription/resource group. Do not expose a production service or record secrets in screenshots.

**From reading to building:** the guide explains the ideas; here you make a small system, observe it working, deliberately break one disposable part, and restore it. Read the relevant guide lesson, identify the files and services the lab needs, then follow one shell's commands. A successful command is only one checkpoint: use the lab's evidence to check the application behavior too. These are learning exercises, not production deployment templates.

**Choose the command context:** run shell commands in your own terminal, not in a Python prompt or database query editor. Run Python files with the lab's virtual-environment interpreter; run SQL in a PostgreSQL client connected to the intended lab database; run KQL in the specified Azure query editor. A virtual environment keeps a project's Python packages separate. Commands that build or publish use files in the current folder, so check that folder first. A separately opened terminal does not automatically inherit variables you set in an existing one: set the required values again without exposing secrets. Bash and PowerShell tabs are alternatives, not consecutive steps.

**Reading labels:** L0-L12 identify labs; W1-W14 identify the collapsed implementation sections within this workbook; P1-P16 identify Python/API guide lessons. **Covers** codes identify the assessed skills. Links after **Read** open the relevant source documentation directly for optional depth and current configuration. Where a step uses a guide project or W implementation, start with that code; not every fragment is a standalone application.

## Before any Azure lab

See Microsoft Learn's [Plan to manage Azure costs](https://learn.microsoft.com/en-us/azure/cost-management-billing/understand/plan-manage-costs) for cost estimates, budgets, and cost analysis.

1. Inspect the selected subscription and current regional prices. Set a budget/alerts at a level you choose; an alert is not a spending cap.
2. Create a dedicated, clearly named resource group through the portal. Keep a list of the exact resources created in it.
3. Use your developer identity locally and a managed identity when hosting. Grant narrow data-plane access. Keep network access limited to what the exercise needs.
4. Provision one exercise at a time. AKS nodes, Managed Redis, PostgreSQL, ACR, paid App Service plans, storage, and monitoring can remain billable when idle.
5. Before deletion, inspect the exact resource and dependencies. Remove only dedicated study resources. Key Vault soft-delete and retained disks, networking, storage, or logs may need separate attention.

Your **subscription** is the billing and access boundary; a **resource group** holds related Azure resources but does not stop their charges. Check the subscription ID as well as its display name before creation or deletion. A **principal** is the user or application identity receiving access. A managed identity lets an Azure-hosted application authenticate without storing an application password. **RBAC** (role-based access control) grants a role at a **scope**, such as one vault. Management-plane permission creates/configures a service; data-plane permission reads or writes its contents. Having one does not automatically grant the other.

Use the portal's cost view during the exercise, not only a budget notification afterward. Before starting a lab that reuses a service, note which later steps still need it. At the end, remove resources you no longer need and review the resource list again for leftovers. Stopping an application or closing a terminal is not the same as deleting its paid hosting resources. Do not delete the whole study group until you have checked that everything in it is disposable. Soft-delete can retain a deleted resource for recovery; check the service's retention, name-reuse, and billing rules rather than assuming immediate permanent removal.

**Local-first route:** complete L0; build/run L2 locally; practice L5 on a local Kubernetes cluster; use local pgvector and Redis for L9/L10. Then perform the Azure-specific identity, managed configuration, scaling, and diagnostics exercises deliberately. Local substitutes do not prove Azure RBAC, network, or managed-service behavior.

Lab numbers organize topics, not a fully linear deployment script. L3 reuses L1/L2; L4 Part A reuses L2/L3, while Part B also needs L6 messaging and L9 PostgreSQL before [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger)'s worker can run. L8's projection exercise also needs PostgreSQL and L7's hosting setup. You can finish each lab's simpler local or read/query portion first, then return to its integration portion. Keep reused resource names and non-secret settings in your own exercise record.

Provisioning commands below are **manual, learner-run steps**, not an automatic setup or deletion script. Check each command's subscription, names, price, permissions, and output before continuing; stop on a nonzero exit code.

Review each command separately; pasting a whole block does not guarantee that later commands stop after a failure. Azure CLI commands with `--output none` can succeed without printing a result. Verify the resource or behavior in the next inspection step. Permission changes may take time to reach a service; distinguish that delay from a wrong identity, missing role, or blocked network path before changing access.

</details>

<details>
<summary>Azure portal reference: create, connect, and inspect</summary>

## Portal walkthrough: create, connect, and inspect

The Azure portal is the browser interface at [portal.azure.com](https://portal.azure.com). You need your own Azure sign-in and subscription; reading these materials does not provide either. The portal and CLI operate on the **same resources**. If you already created a resource using one route, open it using the other rather than creating a second paid copy. Portal labels can change: search within the resource menu for the named capability and compare its current official instructions.

Use this sequence for each Azure lab:

1. Use the portal's top search box to find **Resource groups**, select **Create**, and choose the subscription, study-group name, and supported region. Review the summary before selecting **Create**. If your study group already exists, open it instead.
2. Search for the required service, select **Create**, and choose that same subscription/group. Review **all** wizard tabs, especially pricing/compute, networking, authentication, backup/retention, and monitoring. Do not copy a quickstart's production-sized default or turn on public access just to remove an error.
3. After **Review + create**, wait for deployment completion and select **Go to resource**. In **Overview**, confirm the exact subscription/group, resource name, region, endpoint, and selected tier. A successful deployment means the Azure resource exists, not that your Python app works.
4. On a hosting resource, open **Identity** to enable/select the app identity and record its principal/object ID. On the **target** service, use **Access control (IAM) > Add role assignment** for supported Azure data roles: choose the role, select that identity as the member, review the scope, then assign. Your setup identity needs permission to assign roles. Cosmos native data roles, PostgreSQL users/grants, and Redis user access need their own service-specific setup; IAM is not a universal database-permission editor.
5. Configure only the endpoints and nonsecret settings requested by the lab. Keep secret values, connection strings, function keys, and resource keys out of screenshots and notes. Test the application, then inspect the service-specific evidence below; portal visibility under your developer identity does not prove a hosted identity has access.
6. Finish the lab's cleanup checklist. In the study group's **Resources** list, inspect exact names and dependencies before deleting anything. Review **Cost Management** again later because costs can arrive with a delay. Delete the group only when every remaining resource is yours and disposable; never delete the Azure billing subscription.

### Find the lab's controls and prove the result

These are inspection routes alongside the existing implementation steps, not instructions to deploy every service at once. L0 stays entirely local. L12 reuses only the services you deliberately selected.

| Lab | Portal route and settings to inspect | Checkpoint: what the screen does and does not prove |
|---|---|---|
| L1: Key Vault | Search **Key vaults**, create/open the study vault, use its RBAC permission model, then **Objects > Secrets > Generate/Import** for `ai200-demo`. Open the secret's version list without revealing its value. | A saved version proves vault storage, not that the backing service accepts the credential or that a consumer refreshed. Verify with the selected principal's SDK call. |
| L1: App Configuration | Search **App Configuration**, create/open the store, then **Configuration management > Configuration explorer > Create > Key-value**. Add `retrieval:k` and `sentinel` with the lab's exact labels. | Filter the explorer by label. Save the setting first, sentinel last, then observe an eligible refresh in the running process; portal edits alone do not mutate Python variables. |
| L2: ACR | Search **Container registries**, review the tier and **Properties** permission mode, then inspect **Repositories** and **Tasks** after your build. Do not enable the admin password to bypass missing identity grants. | Open the image tag to compare its digest with the intended release; inspect task step/run logs for test-before-push. A registry has no application `/health` endpoint. |
| L3: App Service | Open the web app, inspect **Deployment Center** container configuration, **Identity**, **Environment variables** app settings, and **Log stream**. Inspect the referenced vault's permissions separately. | Match the classic/sidecar hosting model before setting its target port. Verify `/health` and Key Vault reference resolution separately; the health fixture does not consume the secret. |
| L4: Container Apps | Open the app and **Revisions and replicas**, **Ingress**, **Scale**, and **Log stream**. Use **Create new revision** for the HTTP environment-variable change and inspect traffic allocation. Open the worker as a separate app. | HTTP revision weights should total 100. For the worker, inspect backlog, replica activation, console processing evidence, and later scale-in. A healthy API or successful image pull does not validate queue scaling/receiving. |
| L5: AKS | If using Azure, open the dedicated cluster's **Workloads**, **Services and ingresses**, and node/resource views. Check the subscription/cluster before using any write or delete action. | Compare pod events/readiness, Service selectors, and endpoints with `kubectl`. The portal is another view of the cluster, not a replacement for learning the manifests. Local clusters do not appear in the AKS resource list. |
| L6: Service Bus | Search **Service Bus**, create/open the namespace, then **Entities > Queues > Queue** for `ingest`. Use a tier supporting **Topics** for the subscription exercise. Inspect the queue's settings, counts, and **Service Bus Explorer**. | Prefer **Peek** for inspection; Receive/Delete can change work availability. A DLQ count is only a symptom: inspect the reason and saved business state before replaying or completing anything. |
| L7: Functions | Search **Function App**, review the supported Python/Flex region, deployment/host storage authentication, and identity. After publication inspect **Functions**, **Environment variables**, and invocation monitoring. | Confirm all three functions are discovered and cloud settings exist. A local `local.settings.json` is not a cloud setting, and a 202 does not prove downstream processing. |
| L7: Event Grid | Search **Event Grid Topics**, create/open the custom topic, then **Event Subscriptions > + Event Subscription**. Inspect the event schema, Function destination, event-type/subject filters, advanced filters, and retry/dead-letter configuration. | A successful publish proves acceptance, not delivery. Compare matched versus filtered events with the handler invocation. The lab uses Event Grid schema; [W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering)'s CloudEvents route is separate. |
| L8: Cosmos DB | Search **Azure Cosmos DB**, select **Azure Cosmos DB for NoSQL**, then **Data Explorer > New Container**. Set database/container, partition key, and compatible vector/index policies before loading the lab data. | Inspect the tenant-scoped items/query and request diagnostics. Resource IAM is not Cosmos native data authorization; a portal query under your identity does not test the Function's source/lease grants. |
| L9: PostgreSQL | Open **Azure Database for PostgreSQL flexible servers**. Review **Compute + storage**, **Networking**, **Authentication**, **Server parameters**, and **Monitoring > Metrics**. Allowlist `vector` in `azure.extensions` before enabling it in the target database. | Server parameters do not execute `CREATE EXTENSION` or create the table. Use your SQL client for those steps/plans; compare memory/I/O/connection metrics over the same load interval before resizing. |
| L10: Managed Redis | Search **Azure Managed Redis**, review size/tier and the creation wizard's **Advanced** module/clustering settings for supported RediSearch. Configure its documented Entra user access and network route. | Record the actual hostname/TLS connection settings; do not copy localhost's port or credentials. A provisioned instance or successful `PING` does not prove a vector index exists or tenant filtering works. |
| L11: telemetry | Open **Application Insights** for application transactions/failures and **Logs**, or the linked **Log Analytics workspace > Logs**. Set the intended resource scope and time range before running matching-schema KQL. | An empty query may mean wrong scope/time/schema, ingestion delay, or missing export. Inspect trace parentage and the exporter path instead of assuming no requests occurred. |

**Official portal references:** [resource groups](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/manage-resource-groups-portal), [role assignment steps](https://learn.microsoft.com/en-us/azure/role-based-access-control/role-assignments-portal), [Key Vault secrets](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-portal), [App Configuration creation/key-values](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-azure-app-configuration-create), [Service Bus queue creation](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-quickstart-portal), [Flex app creation and management](https://learn.microsoft.com/en-us/azure/azure-functions/flex-consumption-how-to), [Event Grid custom topics/subscriptions](https://learn.microsoft.com/en-us/azure/event-grid/custom-event-quickstart-portal), [Cosmos Data Explorer](https://learn.microsoft.com/en-us/azure/cosmos-db/quickstart-portal), and [Managed Redis creation](https://learn.microsoft.com/en-us/azure/redis/quickstart-create-managed-redis). For model-specific container settings, vector prerequisites, PostgreSQL configuration, and query schemas, use [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container), [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions), [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [C-ACR-AUTH](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions), [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity), and [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests) from the linked documentation. Some official quickstarts demonstrate shared keys or broader setup permissions; retain this workbook's identity-based runtime path rather than silently switching authentication methods.

</details>

<details>
<summary>How to use lab implementation files</summary>

## Implementation code

Each lab keeps its required implementation files and setup in a collapsed **Implementation** section. Expand it when a step names W1-W14; these are local code labels, not another page or extra exam objectives. Use a separate exercise folder and virtual environment for each implementation. Install only its required packages and keep credentials out of these documents.

</details>

## L0 - Build the developer foundation

[Back to labs](#lab-index)

**Covers:** prerequisites. **Cost:** local only. **Needs:** Python 3.12 or another supported Python 3 release; Bash or PowerShell.

**Goal:** Start a tiny API, confirm it returns JSON, then tell the difference between a missing route and a server that never started.

<nav class="lab-actions" aria-label="L0 steps">
  <a class="ui-button" href="#l0-prepare">Prepare</a>
  <a class="ui-button" href="#l0-build">Build</a>
  <a class="ui-button" href="#l0-verify">Verify</a>
  <a class="ui-button" href="#l0-break-and-fix">Break &amp; fix</a>
  <a class="ui-button" href="#l0-clean-up">Clean up</a>
</nav>

### L0 Prepare

Check that `python3 --version` (Bash) or `python --version` (PowerShell) reports Python 3. Create a separate exercise folder and open two terminals. Need help with installation or using a terminal? See Microsoft Learn's [Get started with Python programming](https://learn.microsoft.com/en-us/training/paths/get-started-with-python-fundamentals/) or the guide's [Python/API lessons](02-study-guide.md#python-and-api-fluency).

![Local request sequence: run the API and client separately, check health, follow pages, and send validated JSON.](assets/diagrams/py-local-api.svg)

### L0 Build

You are building a tiny HTTP API: a program that answers requests at a URL. Its `/health` endpoint returns JSON, a structured text format, so you can check that the process is reachable and see which version setting it read. `localhost` means your own computer; `8080` is the listening port. The server binds to all local interfaces (`0.0.0.0`), so keep this fixture on a trusted local machine/network and do not open a public firewall rule for it.

Save this file as `app.py`. It is the health endpoint reused by the container labs.

```python
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8080"))
APP_VERSION = os.environ.get("APP_VERSION", "local")

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/health":
            self.send_error(404)
            return
        body = json.dumps({"status": "ok", "version": APP_VERSION}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
```

In your exercise folder, run `python3 app.py` (Bash) or `python .\app.py` (PowerShell). Leave that terminal running: it is now the server, not a prompt ready for the next command. No startup message is required for success.

### L0 Verify

In the second terminal, run the matching command below. This terminal is the client sending a request to the server:

```bash
curl --fail-with-body http://localhost:8080/health
```

```powershell
Invoke-RestMethod http://localhost:8080/health
```

Stop the process with Ctrl+C. Set `export APP_VERSION='v1'` (Bash) or `$env:APP_VERSION = 'v1'` (PowerShell), restart, and verify the returned version changes.

### L0 Break and fix

1. Request `/missing` and inspect the 404.
2. Stop the server, set `export PORT='not-a-number'` (Bash) or `$env:PORT = 'not-a-number'` (PowerShell) in its terminal, and run it again to observe the startup error.
3. Remove the override with `unset PORT` (Bash) or `Remove-Item Env:PORT` (PowerShell), restart, and confirm `/health` works again.

**Evidence:** a successful JSON response, a 404, and an explanation of the startup error. The standard-library server is a small study fixture, not a production hosting recommendation.

The first response should contain `status: ok` and `version: local`; after the setting change, the version is `v1`. HTTP 404 means the server answered but has no handler for that path. The invalid `PORT` fails before the server starts because it cannot convert the text to a number. Connection refused instead means no listener was reached; check the server terminal and port rather than treating it as an HTTP error.

### L0 Clean up

Stop the process with Ctrl+C and remove only the temporary environment variables from the server terminal. Keep `app.py` for L2.

## L1 - Identity, Key Vault, and dynamic configuration

[Back to labs](#lab-index)

![Access-check map: distinguish the selected identity, token audience, data permission, and network path before changing settings.](assets/diagrams/identity-gates.svg)

**Covers:** S1, S2. **Cost:** low-volume Azure operations; verify the chosen tiers. **Needs:** Azure CLI signed in, Python environment, dedicated Key Vault and App Configuration store.

Build a program that reads a secret from **Key Vault** and a changeable, non-secret setting from **App Configuration**. Keeping the two separate lets you protect credentials while adjusting behavior such as how many results to retrieve. `retrieval:k` is a key name; its value is the result count. A **sentinel** is a key you change to signal that a related group of settings is ready to refresh. A **label** selects a named configuration variant; this first exercise uses no label.

1. Create those two resources in your study group. For Key Vault, use the documented RBAC model. For App Configuration, select a suitable low-cost offering after checking limits.
2. Grant your developer principal the appropriate **secret-read** permission and **App Configuration Data Reader** permission. Use a separate setup principal/role if you need to create values; do not broaden the application's read role for convenience.
3. Create a synthetic secret `ai200-demo`, and App Configuration keys `retrieval:k=3` and `sentinel=1`, both with no label.
4. In a Python virtual environment, install only the packages needed for this lab:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install azure-identity azure-keyvault-secrets azure-appconfiguration-provider
export KEY_VAULT_URL='https://<your-vault>.vault.azure.net/'
export APPCONFIG_ENDPOINT='https://<your-store>.azconfig.io'
```

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install azure-identity azure-keyvault-secrets azure-appconfiguration-provider
$env:KEY_VAULT_URL = 'https://<your-vault>.vault.azure.net/'
$env:APPCONFIG_ENDPOINT = 'https://<your-store>.azconfig.io'
```

5. Adapt the chapter 5 `SecretClient` and App Configuration examples. Run them with the virtual-environment Python from step 4, in the terminal where you set the endpoints. The SDK (software development kit) is the Python library calling the Azure service; an endpoint identifies that service, not a password. Report only secret metadata/version or whether retrieval succeeded; never print the secret value.
6. Keep the provider alive in a loop that calls `config.refresh()` and prints only `retrieval:k`. Change that key to 5, then change `sentinel` to 2. Wait for the refresh interval and invoke another refresh check.
7. Create a new secret version with a second synthetic value. Compare a version-pinned read with a versionless read. Explain why an application that cached the old value can remain stale.
8. Run [W13](03-lab-workbook.md#w13-recoverable-rotation-with-overlapping-synthetic-credentials)'s complete synthetic rotation exercise. Inject a crash after the backing credential changes, resume with consumer refresh disabled, and verify that retirement is blocked. Resume normally and verify authentication with the new version. Explain the real service's overlap/mismatch/rollback contract before applying this to Azure; do not rotate a shared real credential for practice.
9. When using this pattern in L3/L4, repeat retrieval using the **host's managed identity** and its own read permissions.

Watch for `retrieval:k` changing from 3 to 5 after the sentinel change and an eligible refresh check. Saving a portal value does not push it into an already running Python object automatically. A version-pinned secret read requests one specific saved version; a versionless read requests the current version, but it does not replace a value the application already cached. **Rotation** means replacing a credential and moving its consumers safely: [W13](03-lab-workbook.md#w13-recoverable-rotation-with-overlapping-synthetic-credentials)'s blocked retirement demonstrates why you must not remove the old credential before consumers can authenticate with the new one. The simulator does not prove a real service supports overlapping credentials or rollback.

**Controlled failure:** remove only your disposable lab principal's read assignment, or use a separate unprivileged test principal. Observe the authorization failure, account for propagation, and restore only the intended access. Do not alter shared principals.

**Evidence:** principal ID, role/scope, secret version metadata, and before/after configuration values. Explain management-plane versus data-plane access.

**Cleanup:** remove study role assignments and resources when finished; inspect Key Vault retention/soft-delete behavior.

**Read:** [F-IDENTITY](https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/overview), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python), [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation), [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python).

<details>
<summary>Implementation W9: App Configuration defaults, labels, and repeated refresh</summary>

### W9 - App Configuration defaults, labels, and repeated refresh

![Configuration order: load defaults before label overrides, update the sentinel last, then refresh consumers.](assets/diagrams/config-overlay.svg)

**Objective:** S2. **Use with:** L1. **Prerequisites:** provider/identity packages from L1 and a store with:

| Key | Label | Value |
|---|---|---|
| retrieval:k | No label | 3 |
| retrieval:k | study | 5 |
| sentinel | study | 1 |

A centralized configuration store lets an application read settings without hard-coding them. A **label** selects a named variant of a key, such as the study environment's value. Here, `retrieval:k` is the maximum result count used by the example, and the study value should override the shared default.

A **sentinel** is a key watched as a signal that a set of settings is ready to reload. Change the related values first, then the sentinel, so consumers are prompted after those edits. This is a refresh convention, not a transaction that makes separate store edits atomic.

```python
import os
import time
from azure.appconfiguration.provider import SettingSelector, WatchKey, load
from azure.identity import DefaultAzureCredential

with DefaultAzureCredential() as credential:
    with load(
        endpoint=os.environ["APPCONFIG_ENDPOINT"],
        credential=credential,
        selects=[
            SettingSelector(key_filter="retrieval:*", label_filter="\0"),
            SettingSelector(key_filter="retrieval:*", label_filter="study"),
            SettingSelector(key_filter="sentinel", label_filter="study"),
        ],
        refresh_on=[WatchKey("sentinel", label="study")],
        refresh_interval=10,
    ) as config:
        for _ in range(12):
            config.refresh()
            print("Synthetic retrieval limit:", int(config["retrieval:k"]))
            time.sleep(2)
```

**Expected:** 5, because the later matching study selector overlays the unlabeled default. During the bounded loop, change the study value to 7, then increment the **study-labeled** sentinel. A refresh check after the interval should observe the updated value. If the loop ends first, rerun it deliberately.

The selectors load the unlabeled keys first (`"\0"`), then overwrite matching keys with study-labeled values. `refresh()` asks the provider to check for changes, but the refresh interval limits how often that check is due. Calling it every two seconds does not mean the store is read every two seconds. Each printed `Synthetic retrieval limit:` line reads the current provider value and converts it to an integer.

Watch the right label; changing an unlabeled sentinel does not demonstrate a watch on a study-labeled sentinel. Do not reverse selector order unintentionally. A typed application setting such as an integer must still be parsed/validated.

For Key Vault references, configure the provider's documented secret resolver/credential path and vault permissions separately; this sample intentionally handles nonsecret settings only.

**Without notes:** change the default while keeping the study override, predict the value, and prove that capturing `config["retrieval:k"]` once in another variable does not make that variable live.

Distinguish reloading the provider from updating its consumers. Reading the provider again can obtain a refreshed value; a value copied earlier into another variable does not automatically change. The same issue applies to an application component initialized only once from a setting.

**Sources:** [S-CONFIG](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-python-provider), [S-REFRESH](https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python).

</details>

<details>
<summary>Implementation W13: Recoverable rotation with overlapping synthetic credentials</summary>

### W13 - Recoverable rotation with overlapping synthetic credentials

![Rotation coordinates backing credential, stored version, consumer refresh, verification, and eventual retirement.](assets/diagrams/keyvault-rotation.svg)

**Objective:** S1. **Use with:** L1. This standard-library program models a service that accepts **two overlapping credentials**. It uses synthetic fixed tokens in a local SQLite database, never a real secret or an Azure credential. It persists each transition so a new process can resume after the backing credential changes but before vault publication or consumer refresh.

Credential rotation replaces an old credential without leaving applications unable to authenticate. There are three places to coordinate: the backing service decides which credentials it accepts, the vault stores the version applications can retrieve, and consumers actually use a selected version. Writing a new vault value alone changes only the second of those places.

The local tables model those roles: `backing` lists accepted tokens, `vault` maps stored versions to tokens, and `consumers` records which version each application uses. `rotation` stores progress. “Overlapping” means the service accepts old and new credentials during the transition, giving consumers time to move before the old one is retired.

**Complete file: `rotation.py`**

```python
import argparse
import sqlite3
from contextlib import contextmanager


@contextmanager
def database(path):
    connection = sqlite3.connect(path)
    try:
        with connection:
            connection.executescript("""
                CREATE TABLE IF NOT EXISTS backing(token TEXT PRIMARY KEY);
                CREATE TABLE IF NOT EXISTS vault(version INTEGER PRIMARY KEY, token TEXT);
                CREATE TABLE IF NOT EXISTS consumers(name TEXT PRIMARY KEY, version INTEGER);
                CREATE TABLE IF NOT EXISTS rotation(id INTEGER PRIMARY KEY, stage INTEGER);
            """)
        yield connection
    finally:
        connection.close()


def initialize(connection):
    with connection:
        connection.execute("INSERT OR IGNORE INTO backing VALUES ('synthetic-old')")
        connection.execute("INSERT OR IGNORE INTO vault VALUES (1, 'synthetic-old')")
        connection.executemany(
            "INSERT OR IGNORE INTO consumers VALUES (?, 1)", [("api",), ("worker",)]
        )
        connection.execute("INSERT OR IGNORE INTO rotation VALUES (1, 0)")


def authenticated(connection, consumer):
    row = connection.execute(
        """SELECT 1 FROM consumers c JOIN vault v ON c.version=v.version
           JOIN backing b ON v.token=b.token WHERE c.name=?""",
        (consumer,),
    ).fetchone()
    return row is not None


def advance(connection, fail_after=None, refresh=True):
    stage = connection.execute("SELECT stage FROM rotation WHERE id=1").fetchone()[0]
    while stage < 4:
        with connection:
            if stage == 0:
                connection.execute(
                    "INSERT OR IGNORE INTO backing VALUES ('synthetic-new')"
                )
            elif stage == 1:
                connection.execute(
                    "INSERT OR IGNORE INTO vault VALUES (2, 'synthetic-new')"
                )
            elif stage == 2:
                if not refresh:
                    raise RuntimeError("Consumer refresh has not completed")
                connection.execute("UPDATE consumers SET version=2")
            else:
                ready = connection.execute(
                    """SELECT COUNT(*) FROM consumers c
                       JOIN vault v ON c.version=v.version
                       JOIN backing b ON v.token=b.token
                       WHERE c.version=2"""
                ).fetchone()[0]
                total = connection.execute("SELECT COUNT(*) FROM consumers").fetchone()[0]
                if ready != total or total == 0:
                    raise RuntimeError("New credential is not verified for all consumers")
                connection.execute("DELETE FROM backing WHERE token='synthetic-old'")
            stage += 1
            connection.execute("UPDATE rotation SET stage=? WHERE id=1", (stage,))
        if fail_after == stage:
            raise RuntimeError(f"Injected crash after durable stage {stage}")
    return stage


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("path")
    parser.add_argument("--fail-after", type=int, choices=range(1, 5))
    parser.add_argument("--no-refresh", action="store_true")
    args = parser.parse_args()
    with database(args.path) as connection:
        if connection.execute("SELECT COUNT(*) FROM rotation").fetchone()[0] == 0:
            initialize(connection)
        stage = advance(connection, args.fail_after, not args.no_refresh)
        print("stage", stage, "api", authenticated(connection, "api"),
              "worker", authenticated(connection, "worker"))
```

Run `python .\rotation.py rotation-lab.sqlite --fail-after 1`. The explicit injected failure happens **after** committing the new backing credential; the old consumers remain authorized. Run again with `--no-refresh`: publication succeeds, retirement does not. Run a third time without flags: expected `stage 4 api True worker True`. A fourth run is a no-op. Use another exact database filename to restart the experiment; the program does not re-enable the old credential when resumed.

**Read the stages as completed steps:** stage 1 means the new backing credential is accepted; stage 2 means its vault version is published; stage 3 means consumers have refreshed; stage 4 means verification allowed old-credential retirement. Each stage and its progress update commit together in this local model. `--fail-after` raises an intentional exception after that commit, so the next process resumes from stored progress rather than starting over.

The first failure is expected evidence of interruption, not evidence that the earlier stage rolled back. `--no-refresh` then blocks progress because consumers still need to move. The final `True` values come from checking that each consumer's selected vault token is accepted by the modeled backing service. They do not prove authentication to Azure.

Map the model to Azure: an authorized rotation Function receives the relevant Key Vault expiry Event Grid notification, creates/updates the **actual backing credential**, publishes its vault version, refreshes the **real** consumers, verifies new authentication, and retires the old credential only after those checks. Persist a rotation job/stage and make each external step safely retryable; SQLite's local transaction is **not** an atomic transaction across Key Vault and the service. Handle duplicate notifications and protect the job with a distributed lease/conditional update.

The documented SQL rotation tutorial has a different order and an acknowledged mismatch window. Do not assume every backing service supports overlap, every notification is immediate, or that vault publication rotates the real password. For a single-password service, plan a maintenance/rollback protocol and test the mismatch failure path. Prefer managed identity where supported instead of inventing password rotation unnecessarily. This simulator tests the coordination invariant, not Key Vault RBAC, an Event Grid delivery, or a real service's credential API.

**Without notes:** stop after each durable stage and resume in a new process. Verify that retirement cannot happen while any consumer is still pinned to version 1. Never print real secret values while collecting evidence.

For each stop, identify which credentials the service accepts and which version each consumer uses. The safety rule is not “the new secret exists”; it is “all required consumers can use the new credential before the old one is removed.”

**Sources:** [S-ROTATE](https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation), [S-KV-REF](https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references), [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry).

</details>

## L2 - Images, ACR, and cloud builds

[Back to labs](#lab-index)

![Release gate: build and test before publishing, then deploy the chosen digest separately.](assets/diagrams/acr-gate.svg)

**Covers:** C1, C2. **Cost:** local first; ACR storage/tasks incur charges.

Package L0's API as a container **image**, a reusable filesystem and startup recipe. A **container** is a running instance of that image. Azure Container Registry (**ACR**) stores images so a hosting service can pull them later; storing or building an image does not host your API.

1. Put L0's `app.py` and this `Dockerfile` in a dedicated exercise folder:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY app.py .
EXPOSE 8080
USER 10001
CMD ["python", "app.py"]
```

2. Ensure Docker is available and running. Run these commands from the folder containing both files; the final dot tells Docker to use that folder as the build context (the files available during the build). If L0 still owns port 8080, stop that lab process first. Build and run:

```bash
docker build -t ai200-api:v1 .
docker run --name ai200-api-lab -d -p 127.0.0.1:8080:8080 -e APP_VERSION=v1 ai200-api:v1
curl --fail-with-body http://localhost:8080/health
docker logs ai200-api-lab
```

```powershell
docker build -t ai200-api:v1 .
docker run --name ai200-api-lab -d -p 127.0.0.1:8080:8080 -e APP_VERSION=v1 ai200-api:v1
Invoke-RestMethod http://localhost:8080/health
docker logs ai200-api-lab
```

3. Change only `APP_VERSION` on a new run to prove configuration is not baked into the image. Stop/remove the specifically named old lab container before reusing its name.
4. Create ACR through the portal. In the exercise folder, substitute the registry name:

```bash
az acr build --registry YOUR_REGISTRY_NAME --image ai200-api:v1 .
az acr repository show-tags --name YOUR_REGISTRY_NAME --repository ai200-api --output table
```

```powershell
az acr build --registry <registry-name> --image ai200-api:v1 .
az acr repository show-tags --name <registry-name> --repository ai200-api --output table
```

5. Inspect the image digest in the registry. Explain why the tag and digest answer different questions.
6. In ACR Tasks, inspect/create a task for your own permitted source repository or use a quick task. Identify the source, Dockerfile, image tag, and trigger. Study the linked multi-step task example for a build -> run test container -> push workflow.
7. Run a small task container command/test as described by the ACR Tasks documentation. Do not confuse an ACR task's run with deploying a persistent web app.
8. Compare source-commit, base-image, and scheduled triggers. Explain which would address a changed base image and which component would roll the rebuilt image into hosting.

The Dockerfile starts from a Python base image, copies your application, selects a non-root user, and sets the startup command. `EXPOSE` documents the port; the run command's `127.0.0.1:8080:8080` maps your computer's local-only port to the container's port. `-d` leaves the container running in the background. The health response should report `v1`; logs help distinguish a running container from a process that exited during startup.

A **tag** such as `v1` is a name that can later point to different image content. A **digest** identifies particular content. An ACR **task** runs build/test commands; a **trigger** decides when to start it. Use [W1](03-lab-workbook.md#w1-acr-build-container-test-and-conditional-push)'s build/test/push sequence for the dependency gate: a failed test must prevent publishing that candidate. A successful ordinary quick build alone is not evidence that this test gate ran. Rebuilding an image also does not automatically update an existing host.

**Controlled failure:** attempt to pull a nonexistent image tag and inspect the error. Do not break registry permissions for shared workloads.

**Evidence:** successful local response, cloud build run, repository/tag/digest, and task trigger explanation.

**Cleanup:** stop/remove only your named local container. Review ACR artifacts/tasks and remove the study registry if no longer needed.

**Read:** [C-ACR](https://learn.microsoft.com/en-us/azure/container-registry/), [C-TASKS](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview).

<details>
<summary>Implementation W1: ACR build, container test, and conditional push</summary>

### W1 - ACR build, container test, and conditional push

![Build and release decision: publish only after the container test succeeds; deployment remains a separate operation.](assets/diagrams/acr-gate.svg)

**Objectives:** C1, C2. **Use with:** L2. **Prerequisites:** L0's `app.py` and L2's Dockerfile in the build context; an authorized study ACR.

Azure Container Registry (ACR) stores container images: packaged application files and their runtime dependencies. This task adds a release gate: build the package, test it, and publish it only if the test passes. The **build context** is the folder sent to the build service, so it must include the application and Dockerfile. Publishing makes an image available to pull; it does not deploy or start your application.

Save this as `acr-task.yaml` beside those files:

```yaml
version: v1.1.0
steps:
  - id: build
    build: -t {{.Run.Registry}}/ai200-api:{{.Run.ID}} .
  - id: test
    cmd: >-
      {{.Run.Registry}}/ai200-api:{{.Run.ID}}
      python -c "import app; assert app.PORT == 8080"
    when: ["build"]
  - id: publish
    push:
      - "{{.Run.Registry}}/ai200-api:{{.Run.ID}}"
    when: ["test"]
```

From that exercise directory, use the commands for your shell:

```bash
az acr run --registry YOUR_REGISTRY --file ./acr-task.yaml .
```

```powershell
az acr run --registry YOUR_REGISTRY --file .\acr-task.yaml .
```

**Reasoning:** `build` creates an image; `cmd` runs the built image with a test command; `push` is gated on successful test completion. The test imports the actual study application and checks its default port; it is not an HTTP/integration test. `Run.ID` supplies a run-specific tag, but a tag is still movable unless protected by policy; use a digest for exact content identity.

Read `when` as a dependency inside this run: the test waits for the build to succeed, and publishing waits for the test. A tag is an image's readable label; a digest identifies its content. The Python assertion checks a value in the imported module. It does not show that the container accepts a web request or can reach its dependencies.

**Expected:** all three steps succeed and the run's image tag is available. To test the gate, change the assertion to a deliberately wrong value and use a new task run: test must fail and publish must not run.

Use the task's step logs to distinguish a successful build from a successful release. In the deliberate failure run, an image being built is not a failure of the gate; publishing that failed run's image would be.

**Without notes:** explain why `when` is different from a commit/base-image trigger. Extend the test to check another harmless application property.

For this checkpoint, separate **what starts a task run** from **which step may run next**. A commit or base-image change can start work; the dependencies above control work after it starts.

**Failure clues:** task data-plane permissions, source context, Dockerfile location, image naming, and task logs. ABAC-enabled registries have different role requirements; assigning only legacy AcrPush/AcrPull may not work.

**Sources:** [C-TASK-YAML](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml), [C-ACR-AUTH](https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-abac-repository-permissions).

</details>

## L3 - App Service custom-container hosting

[Back to labs](#lab-index)

![App Service diagnosis map: verify registry access, image pull, process startup, and HTTP listener configuration.](assets/diagrams/appservice-start.svg)

**Covers:** C3. **Cost:** a container-capable App Service plan can have continuing charges.

Move the same API into **App Service**, which runs the web container for you. The web app holds its settings and URL; the **App Service plan** provides the paid compute. There are separate checks for pulling the image, starting Python, routing HTTP to port 8080, and resolving a Key Vault setting. Use the result of each check to find which part failed.

1. Using [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container)'s current Linux custom-container instructions, create a study web app/plan and select the image from L2.
2. Enable a managed identity. Grant the appropriate ACR pull access for the registry's authorization mode and configure the app's image-pull authentication.
3. Configure the port for the actual hosting model: classic custom container versus sidecar-enabled. The L0 process listens on 8080.
4. Set `APP_VERSION=appservice-v1` as an app setting. Verify `/health` over the app URL.
5. Add a synthetic Key Vault reference as a separate setting; authorize the app identity and inspect reference-resolution status without displaying secret contents.
6. Inspect startup/container logs and application settings. Explain which filesystem paths, if any, are persistent under your chosen configuration.

### Complete classic-container command path

This route deliberately selects the **classic** model, not sidecars. Use the existing L1 vault and L2 registry/image. Set your existing study group/region, a globally unique app name, and names of resources created solely for this lab. A B1 plan is billable; review current pricing before running the create step.

Run the following groups in order in the same chosen shell. The first group creates the hosting resources and captures the app identity and resource IDs for later grants. Names identify resources within commands; IDs identify the exact resources and permission scopes. Creating role assignments requires an authorized setup identity, not merely the application's read permissions.

```bash
rg='YOUR_STUDY_GROUP'
location='YOUR_SUPPORTED_REGION'
acr='YOUR_EXISTING_ACR'
vault='YOUR_EXISTING_VAULT'
web='YOUR_GLOBALLY_UNIQUE_WEBAPP'
plan='ai200-web-plan'
image="${acr}.azurecr.io/ai200-api:v1"
az account show --query '{subscription:name,id:id}' --output table
az acr show --name "$acr" --query '{id:id,permissionMode:roleAssignmentMode}' --output json
az appservice plan create --resource-group "$rg" --name "$plan" --location "$location" --is-linux --sku B1
az webapp create --resource-group "$rg" --plan "$plan" --name "$web" --container-image-name "$image" --sitecontainers-app false --https-only true
principal=$(az webapp identity assign --resource-group "$rg" --name "$web" --query principalId --output tsv)
acrId=$(az acr show --name "$acr" --query id --output tsv)
vaultId=$(az keyvault show --name "$vault" --query id --output tsv)
```

```powershell
$rg = 'YOUR_STUDY_GROUP'
$location = 'YOUR_SUPPORTED_REGION'
$acr = 'YOUR_EXISTING_ACR'
$vault = 'YOUR_EXISTING_VAULT'
$web = 'YOUR_GLOBALLY_UNIQUE_WEBAPP'
$plan = 'ai200-web-plan'
$image = "$acr.azurecr.io/ai200-api:v1"
az account show --query '{subscription:name,id:id}' --output table
az acr show --name $acr --query '{id:id,permissionMode:roleAssignmentMode}' --output json
az appservice plan create --resource-group $rg --name $plan --location $location --is-linux --sku B1
az webapp create --resource-group $rg --plan $plan --name $web --container-image-name $image --sitecontainers-app false --https-only true
$principal = az webapp identity assign --resource-group $rg --name $web --query principalId --output tsv
$acrId = az acr show --name $acr --query id --output tsv
$vaultId = az keyvault show --name $vault --query id --output tsv
```

Select **one** correct registry role for the mode you inspected. In Bash, set `pullRole='AcrPull'` for legacy RBAC Registry Permissions, or `pullRole='Container Registry Repository Reader'` for RBAC+ABAC repository mode; in PowerShell, use `$pullRole='AcrPull'` or `$pullRole='Container Registry Repository Reader'` respectively. A registry-scoped grant is broad across repositories in this disposable lab; in a shared registry use reviewed repository conditions instead.

RBAC+ABAC adds attribute-based conditions, such as which repository may be read. Use the registry's reported mode, not whichever role name looks familiar. The next group authorizes image/secret reads, tells App Service to use its identity for the image pull, and sets the classic HTTP target port. A Key Vault **reference** is a setting that asks the platform to resolve a secret URI; it is not the secret itself.

```bash
az role assignment create --assignee-object-id "$principal" --assignee-principal-type ServicePrincipal --role "$pullRole" --scope "$acrId" --output none
az role assignment create --assignee-object-id "$principal" --assignee-principal-type ServicePrincipal --role 'Key Vault Secrets User' --scope "$vaultId" --output none
az webapp config set --resource-group "$rg" --name "$web" --generic-configurations '{"acrUseManagedIdentityCreds":true}' --output none
az webapp config appsettings set --resource-group "$rg" --name "$web" --settings WEBSITES_PORT=8080 APP_VERSION=appservice-v1 "DEMO_SECRET=@Microsoft.KeyVault(SecretUri=https://${vault}.vault.azure.net/secrets/ai200-demo)" --output none
az webapp log config --resource-group "$rg" --name "$web" --docker-container-logging filesystem --output none
az webapp restart --resource-group "$rg" --name "$web"
curl --fail-with-body "https://${web}.azurewebsites.net/health"
az webapp log tail --resource-group "$rg" --name "$web"
```

```powershell
az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --role $pullRole --scope $acrId --output none
az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --role 'Key Vault Secrets User' --scope $vaultId --output none
az webapp config set --resource-group $rg --name $web --generic-configurations '{\"acrUseManagedIdentityCreds\":true}' --output none
az webapp config appsettings set --resource-group $rg --name $web --settings WEBSITES_PORT=8080 APP_VERSION=appservice-v1 "DEMO_SECRET=@Microsoft.KeyVault(SecretUri=https://$vault.vault.azure.net/secrets/ai200-demo)" --output none
az webapp log config --resource-group $rg --name $web --docker-container-logging filesystem --output none
az webapp restart --resource-group $rg --name $web
Invoke-RestMethod "https://$web.azurewebsites.net/health"
az webapp log tail --resource-group $rg --name $web
```

Expected JSON: `status=ok`, `version=appservice-v1`. Stop log streaming with Ctrl+C. Initial pull failures before the identity grant takes effect are not application exceptions. If the role update has propagated but pulls still fail, inspect selected identity/mode, then registry network access. The Bash tab passes ordinary single-quoted JSON; the escaped JSON in the PowerShell tab is for Windows PowerShell/native CLI argument passing. If your PowerShell version passes native arguments differently, use a small JSON file and `--generic-configurations @YOUR_FILE` rather than guessing.

L0's health fixture **does not use** `DEMO_SECRET`; a green `/health` is not proof of vault resolution. Inspect the reference's resolution status in the app's configuration diagnostics. For the controlled routing failure, set `WEBSITES_PORT=8081`, observe startup/routing failure, then restore **8080** and restart. Sidecar apps instead require their own container target-port settings; do not copy this classic-only setting into them.

**Controlled failure:** change only the disposable app's expected target port, observe failed health/routing, and restore it. Do not solve this by opening unrelated ports.

**Evidence:** public HTTPS health response, correct environment-derived version, resolved reference status, and startup log diagnosis.

**Cleanup:** review/remove the study app and its dedicated plan; deleting only the app may leave paid compute.

**Read:** [C-APP](https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container), [S-VAULT](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python).

## L4 - Container Apps revisions and event-driven scaling

[Back to labs](#lab-index)

![Container Apps map: distinguish revision changes, replica scaling, and the scaler's own authorization.](assets/diagrams/aca-concepts.svg)

**Covers:** C4, C5, C7. **Cost:** Consumption may reduce idle execution cost; environment/network/logging resources can still cost money.

Build two different applications: an HTTP API for comparing releases, and a background worker for processing queue messages. A Container Apps **environment** provides their shared hosting boundary. A **revision** is a versioned application configuration; a **replica** is a running copy of a revision. **Ingress** routes incoming HTTP requests to the API. A queue worker needs no HTTP endpoint.

### Part A: HTTP revisions

1. Create a study Container Apps environment. Deploy the L2 API image, enable ingress, and set target port 8080.
2. Configure registry pull identity/access and `APP_VERSION=aca-v1`. Verify `/health`.
3. Select multiple-revision mode. Deploy `APP_VERSION=aca-v2` as a revision-scoped environment change.
4. Split HTTP traffic between the two healthy revisions, for example 90/10. Send repeated requests and inspect revision traffic/metrics. A small sample is not guaranteed to match the percentage exactly.
5. Return traffic to the older revision. Explain what this rollback does not revert.

The health response's version tells you which revision answered. Traffic rollback changes where new requests go; it does not undo database writes, external actions, or every app-wide setting. Check that the selected older revision is healthy before sending traffic back.

### Part B: queue worker scaling

1. Complete L6 and [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger). Save [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger)'s complete worker, requirements, and Dockerfile in a separate build directory, create its shared database tables/runtime grants, and verify the duplicate-operation experiment locally against your lab services.
2. Deploy it as a **separate, single-revision, non-HTTP** Container App. Do not reuse the API's multi-revision traffic experiment for the queue scaling exercise.
3. Grant the application identity the minimum Service Bus receive access. Configure a KEDA Service Bus rule with the namespace/queue and supported identity/authentication.
4. Set min replicas 0 and a small max, such as 2. Use a modest queue-length threshold and publish a small controlled batch of synthetic messages.
5. Observe queue depth, active replicas, processing logs, and eventual scale-in. Confirm work was processed, not merely that the scaler created a replica.
6. Identify the polling/cooldown behavior from the actual rule and explain why scale-in is not instantaneous.

**KEDA** is the event-driven scaling component: it observes queue backlog and requests replicas. The worker separately receives messages and performs the database update. **Scale-to-zero** means no worker replicas remain when idle; it does not mean every supporting Azure resource is free. Polling checks the queue periodically, and cooldown delays scaling down, so collect observations over time rather than judging one snapshot.

### Complete environment, HTTP revisions, and worker commands

Reuse `$rg`, `$location`, `$acr`, `$acrId`, `$vault`, `$vaultId`, and the reviewed `$pullRole` from L3 in the same shell session (these `$name` references work in both shells; assignments differ). Existing PostgreSQL comes from L9: create [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger)'s `study_worker` role using your database's approved authentication setup and execute its table/grant SQL. Use Key Vault's secure portal editor to store **that restricted role's verified-TLS connection string** as `ai200-pg-worker`. No password is passed in these CLI arguments. Allow only the actual lab workload/developer network paths to PostgreSQL, Service Bus, ACR, and Key Vault; a private deployment additionally needs deliberate VNet/DNS configuration, not a blanket public-firewall exception.

```bash
environment='ai200-environment'
api='ai200-api'
worker='ai200-worker'
namespace='YOUR_EXISTING_SERVICEBUS_NAMESPACE'
workerIdentity='ai200-worker-identity'
az extension show --name containerapp --output table
# If absent, install the current supported extension before continuing.
az containerapp env create --resource-group "$rg" --name "$environment" --location "$location" --logs-destination none
az identity create --resource-group "$rg" --name "$workerIdentity" --location "$location" --output none
identityId=$(az identity show --resource-group "$rg" --name "$workerIdentity" --query id --output tsv)
clientId=$(az identity show --resource-group "$rg" --name "$workerIdentity" --query clientId --output tsv)
principal=$(az identity show --resource-group "$rg" --name "$workerIdentity" --query principalId --output tsv)
busId=$(az servicebus namespace show --resource-group "$rg" --name "$namespace" --query id --output tsv)
az role assignment create --assignee-object-id "$principal" --assignee-principal-type ServicePrincipal --role "$pullRole" --scope "$acrId" --output none
az role assignment create --assignee-object-id "$principal" --assignee-principal-type ServicePrincipal --role 'Azure Service Bus Data Receiver' --scope "$busId" --output none
az role assignment create --assignee-object-id "$principal" --assignee-principal-type ServicePrincipal --role 'Key Vault Secrets User' --scope "$vaultId" --output none
```

```powershell
$environment = 'ai200-environment'
$api = 'ai200-api'
$worker = 'ai200-worker'
$namespace = 'YOUR_EXISTING_SERVICEBUS_NAMESPACE'
$workerIdentity = 'ai200-worker-identity'
az extension show --name containerapp --output table
# If absent, install the current supported extension before continuing.
az containerapp env create --resource-group $rg --name $environment --location $location --logs-destination none
az identity create --resource-group $rg --name $workerIdentity --location $location --output none
$identityId = az identity show --resource-group $rg --name $workerIdentity --query id --output tsv
$clientId = az identity show --resource-group $rg --name $workerIdentity --query clientId --output tsv
$principal = az identity show --resource-group $rg --name $workerIdentity --query principalId --output tsv
$busId = az servicebus namespace show --resource-group $rg --name $namespace --query id --output tsv
az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --role $pullRole --scope $acrId --output none
az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --role 'Azure Service Bus Data Receiver' --scope $busId --output none
az role assignment create --assignee-object-id $principal --assignee-principal-type ServicePrincipal --role 'Key Vault Secrets User' --scope $vaultId --output none
```

For brevity this lab selects the **same UAMI** (user-assigned managed identity, an Azure identity resource you attach to an application) for image pulling, scaling, and receiving. They are separate authorization paths; success in one does not prove the others. Real applications can select separate identities as in case 2. A VNet is an Azure virtual network; DNS resolves service names to addresses. Identity permission does not create a permitted network route.

```bash
az containerapp create --resource-group "$rg" --name "$api" --environment "$environment" --image "${acr}.azurecr.io/ai200-api:v1" --user-assigned "$identityId" --registry-server "${acr}.azurecr.io" --registry-identity "$identityId" --ingress external --target-port 8080 --revisions-mode multiple --revision-suffix v1 --env-vars APP_VERSION=aca-v1 --min-replicas 1 --max-replicas 2 --output none
az containerapp update --resource-group "$rg" --name "$api" --revision-suffix v2 --set-env-vars APP_VERSION=aca-v2 --output none
az containerapp revision list --resource-group "$rg" --name "$api" --query '[].{name:name,active:properties.active}' --output table
```

```powershell
az containerapp create --resource-group $rg --name $api --environment $environment --image "$acr.azurecr.io/ai200-api:v1" --user-assigned $identityId --registry-server "$acr.azurecr.io" --registry-identity $identityId --ingress external --target-port 8080 --revisions-mode multiple --revision-suffix v1 --env-vars APP_VERSION=aca-v1 --min-replicas 1 --max-replicas 2 --output none
az containerapp update --resource-group $rg --name $api --revision-suffix v2 --set-env-vars APP_VERSION=aca-v2 --output none
az containerapp revision list --resource-group $rg --name $api --query '[].{name:name,active:properties.active}' --output table
```

Copy the **actual** two healthy revision names into `$v1`/`$v2`. Then run:

Use `v1='actual-name'` and `v2='actual-name'` in Bash, or `$v1 = 'actual-name'` and `$v2 = 'actual-name'` in PowerShell. These are full revision names from the list, not just the suffixes `v1` and `v2`.

```bash
az containerapp ingress traffic set --resource-group "$rg" --name "$api" --revision-weight "${v1}=90" "${v2}=10" --output none
fqdn=$(az containerapp show --resource-group "$rg" --name "$api" --query properties.configuration.ingress.fqdn --output tsv)
for ((i = 1; i <= 20; i++)); do curl --fail-with-body "https://${fqdn}/health"; printf '\n'; done
az containerapp ingress traffic set --resource-group "$rg" --name "$api" --revision-weight "${v1}=100" --output none
```

```powershell
az containerapp ingress traffic set --resource-group $rg --name $api --revision-weight "$v1=90" "$v2=10" --output none
$fqdn = az containerapp show --resource-group $rg --name $api --query properties.configuration.ingress.fqdn --output tsv
1..20 | ForEach-Object { Invoke-RestMethod "https://$fqdn/health" }
az containerapp ingress traffic set --resource-group $rg --name $api --revision-weight "$v1=100" --output none
```

From [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger)'s build directory, create the **worker** image and the separate app:

```bash
az acr build --registry "$acr" --image ai200-worker:v1 .
pgSecretUri="https://${vault}.vault.azure.net/secrets/ai200-pg-worker"
az containerapp create --resource-group "$rg" --name "$worker" --environment "$environment" --image "${acr}.azurecr.io/ai200-worker:v1" --user-assigned "$identityId" --registry-server "${acr}.azurecr.io" --registry-identity "$identityId" --revisions-mode single --min-replicas 0 --max-replicas 2 --cpu 0.25 --memory 0.5Gi --secrets "pg-conninfo=keyvaultref:${pgSecretUri},identityref:${identityId}" --env-vars "AZURE_CLIENT_ID=$clientId" "PG_CONNINFO=secretref:pg-conninfo" "SERVICEBUS_NAMESPACE=${namespace}.servicebus.windows.net" SERVICEBUS_QUEUE=ingest POOL_MAX=2 --scale-rule-name backlog --scale-rule-type azure-servicebus --scale-rule-metadata "namespace=$namespace" queueName=ingest messageCount=5 --scale-rule-identity "$identityId" --output none
az servicebus queue show --resource-group "$rg" --namespace-name "$namespace" --name ingest --query countDetails --output json
az containerapp logs show --resource-group "$rg" --name "$worker" --type system --tail 30
az containerapp replica list --resource-group "$rg" --name "$worker" --output table
```

```powershell
az acr build --registry $acr --image ai200-worker:v1 .
$pgSecretUri = "https://$vault.vault.azure.net/secrets/ai200-pg-worker"
az containerapp create --resource-group $rg --name $worker --environment $environment --image "$acr.azurecr.io/ai200-worker:v1" --user-assigned $identityId --registry-server "$acr.azurecr.io" --registry-identity $identityId --revisions-mode single --min-replicas 0 --max-replicas 2 --cpu 0.25 --memory 0.5Gi --secrets "pg-conninfo=keyvaultref:$pgSecretUri,identityref:$identityId" --env-vars "AZURE_CLIENT_ID=$clientId" "PG_CONNINFO=secretref:pg-conninfo" "SERVICEBUS_NAMESPACE=$namespace.servicebus.windows.net" SERVICEBUS_QUEUE=ingest POOL_MAX=2 --scale-rule-name backlog --scale-rule-type azure-servicebus --scale-rule-metadata "namespace=$namespace" queueName=ingest messageCount=5 --scale-rule-identity $identityId --output none
az servicebus queue show --resource-group $rg --namespace-name $namespace --name ingest --query countDetails --output json
az containerapp logs show --resource-group $rg --name $worker --type system --tail 30
az containerapp replica list --resource-group $rg --name $worker --output table
```

There is deliberately **no ingress** on the worker. Use [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq)'s sender, or L7's authenticated `/api/ingest`, to enqueue distinct operation IDs, then inspect console logs with `az containerapp logs show --resource-group $rg --name $worker --type console --follow` while a replica exists. Verify [W11](03-lab-workbook.md#w11-a-continuous-worker-with-a-shared-transactional-ledger)'s SQL counts, queue depth, and eventual scale-in. At two nominal replicas and one process with pool size two each, nominal database pool demand is four, **plus rollout/platform/other workload headroom**. `messageCount=5` is a scaler target, not a receiver batch size or concurrency setting.

No persistent Log Analytics destination is configured here to avoid an unexplained extra resource; streaming logs are still useful while available. For retained monitoring, explicitly configure the environment's log destination and review its cost/retention. Default polling/cooldown can delay observations; a momentary zero backlog does not require immediate zero replicas.

**Controlled failure:** use an incorrect queue name in the disposable scaler rule; inspect **system** logs/scaler errors, correct the rule, and verify recovery. Separately distinguish worker authentication failures in console logs.

**Evidence:** revision names/traffic, rollback result, queue depth versus replica observation, and corrected scale rule.

**Cleanup:** review/remove both apps and the dedicated environment/log resources; keep shared lab resources only intentionally. Also review the dedicated UAMI, its role assignments, worker image, database objects, and secret; retain them only while another planned lab needs them.

**Read:** [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions), [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [C-TROUBLE](https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting).

<details>
<summary>Implementation W2: Read an actual Container Apps event-scale configuration</summary>

### W2 - Read an actual Container Apps event-scale configuration

![Container Apps map: identify the environment, revision, replicas, and KEDA rule before reading the scale configuration.](assets/diagrams/aca-concepts.svg)

**Objectives:** C4, C5, C7. **Use with:** L4.

This is a **configuration fragment**, not a complete ARM template or a file to deploy unchanged. It assumes the app has a system-assigned identity, access to the named registry is configured separately, and the Service Bus queue exists.

An event-driven worker waits for queued work rather than serving web requests. Here, the queue holds ingestion messages, and the scale rule asks Container Apps to adjust the number of running worker copies, called **replicas**. A **revision** is a versioned snapshot of the app configuration; `Single` selects single-active-revision mode. The shared Container Apps environment provides the hosting boundary. An ARM template is an Azure Resource Manager resource definition; this fragment shows only part of one.

KEDA is the event-driven scaling component used to watch signals such as a queue backlog. The rule's identity authenticates that check. The worker must separately authenticate to receive messages; knowing that work exists and processing it are different operations.

```yaml
properties:
  configuration:
    activeRevisionsMode: Single
  template:
    containers:
      - name: worker
        image: YOUR_REGISTRY.azurecr.io/ai200-worker:YOUR_RELEASE
        env:
          - name: SERVICEBUS_NAMESPACE
            value: YOUR_NAMESPACE.servicebus.windows.net
          - name: SERVICEBUS_QUEUE
            value: ingest
        resources:
          cpu: 0.25
          memory: 0.5Gi
    scale:
      minReplicas: 0
      maxReplicas: 2
      rules:
        - name: queue-backlog
          custom:
            type: azure-servicebus
            metadata:
              namespace: YOUR_NAMESPACE
              queueName: ingest
              messageCount: "5"
            identity: system
```

**Read it carefully:** the scaler's namespace metadata is a namespace name; the Python client environment value is a fully qualified namespace. `messageCount` is the scaler's target metadata, not a setting that changes the worker's receive batch size. Minimum zero permits scale-in to zero; queue events can reactivate it. Maximum two caps replica count, not the queue's total size.

The worker image must actually contain a running receiver loop; the health API image alone will not process messages. The selected identity needs supported scaler access and the worker's receive access; also configure image-pull access separately. Current Container Apps/KEDA support and identity syntax should be checked before deploying.

**Expected:** a controlled queue backlog causes worker activation, successful receive/settle, and eventual scale-in within configured polling/cooldown behavior. Replica creation without message processing is not success.

Follow the whole path: messages wait, replicas start, workers process and acknowledge messages, then replicas reduce as work drains. **Settlement** is the worker's report to the broker about a received message's outcome; [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq) shows its choices. Polling checks the signal periodically, and cooldown avoids stopping replicas immediately after a quiet moment, so changes need not be instantaneous.

**Without notes:** find the settings for namespace, queue, auth, target, min/max, and revision mode. Explain how worker concurrency and per-replica pools can still overload PostgreSQL with only two replicas.

Count database users, not just replicas: one replica may run several processes, and each process may open several database connections. The replica cap alone is therefore not a database-capacity guarantee.

**Sources:** [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app), [C-REV](https://learn.microsoft.com/en-us/azure/container-apps/revisions).

</details>

<details>
<summary>Implementation W11: A continuous worker with a shared transactional ledger</summary>

### W11 - A continuous worker with a shared transactional ledger

![Worker settlement follows durable business success; uncertain completion can replay the committed operation.](assets/diagrams/servicebus-settlement.svg)

**Objectives:** C4, C5, D5, D10, I1. **Use with:** L4/L6. **Needs:** an existing `ingest` queue, PostgreSQL, TLS on Azure, and a receiver identity. This replaces a short-lived receive demonstration with a process that keeps running. Each process owns a bounded pool; separate replicas use the **same database**, not separate SQLite files.

[W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq) showed how one worker avoids repeating a database effect. This example moves that guard into a shared database so multiple worker copies consult the same record. **Durable** means the committed record survives the worker process ending. The key question is still “has this business operation already changed the database?”, not merely “have I seen this message before?”

Run this setup SQL as a database owner, not as the worker role. Grant an existing restricted runtime role only the shown data access. Use a separate database/schema from real applications.

`study_operations` records each operation ID and its associated document. `study_effects` counts distinct applied operations for each document. A **primary key** enforces uniqueness in the database, including when two replicas try to insert concurrently. `GRANT` gives the runtime role only the listed table actions; creating the schema is deliberately a separate setup responsibility.

```sql
CREATE ROLE study_worker LOGIN;
CREATE TABLE study_operations (
    operation_id text PRIMARY KEY,
    document_id text NOT NULL
);
CREATE TABLE study_effects (
    document_id text PRIMARY KEY,
    applied_count integer NOT NULL CHECK (applied_count > 0)
);
GRANT SELECT, INSERT ON study_operations TO study_worker;
GRANT SELECT, INSERT, UPDATE ON study_effects TO study_worker;
```

For this password-authenticated lab, set the role's synthetic password using the PostgreSQL client's **interactive** `\password study_worker`, not a literal in SQL history. Supply database CONNECT and schema USAGE if your database has revoked the defaults. Entra authentication is an alternative with its own PostgreSQL principal setup/token-refresh contract; a managed identity alone does not create that database role.

**Follow the worker in three parts:** `parse_operation` accepts only bounded, nonempty string identifiers. `apply_operation` attempts the unique ledger insert and updates the document count in the same transaction. If the ID already exists, it checks that the document matches: a repeated operation is harmless, but reusing its ID for different work is rejected. `run` manages the receive loop, resource lifetimes, and settlement.

**Complete file: `worker.py`**

```python
import json
import logging
import os
import signal
import threading

import psycopg
from psycopg_pool import ConnectionPool
from azure.identity import DefaultAzureCredential
from azure.servicebus import AutoLockRenewer, ServiceBusClient
from azure.servicebus.exceptions import MessageLockLostError


class InvalidOperation(ValueError):
    pass


def parse_operation(raw):
    try:
        value = json.loads(raw)
    except (ValueError, UnicodeError) as error:
        raise InvalidOperation("Expected JSON") from error
    if not isinstance(value, dict) or not all(
        isinstance(value.get(key), str) and 0 < len(value[key]) <= 128
        for key in ("operation_id", "document_id")
    ):
        raise InvalidOperation("Expected bounded string identifiers")
    return value["operation_id"], value["document_id"]


def apply_operation(connection, operation_id, document_id):
    with connection.transaction():
        inserted = connection.execute(
            """INSERT INTO study_operations VALUES (%s, %s)
               ON CONFLICT (operation_id) DO NOTHING
               RETURNING operation_id""",
            (operation_id, document_id),
        ).fetchone()
        if inserted is None:
            previous = connection.execute(
                "SELECT document_id FROM study_operations WHERE operation_id=%s",
                (operation_id,),
            ).fetchone()
            if previous[0] != document_id:
                raise InvalidOperation("Operation ID reused for different content")
            return False
        connection.execute(
            """INSERT INTO study_effects VALUES (%s, 1)
               ON CONFLICT (document_id) DO UPDATE
               SET applied_count=study_effects.applied_count + 1""",
            (document_id,),
        )
    return True


def run():
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    stopping = threading.Event()
    for signum in (signal.SIGINT, signal.SIGTERM):
        signal.signal(signum, lambda *_: stopping.set())
    with (
        ConnectionPool(
            os.environ["PG_CONNINFO"],
            min_size=0, max_size=int(os.environ.get("POOL_MAX", "2")),
            timeout=10,
            kwargs={"connect_timeout": 5,
                    "options": "-c statement_timeout=15000 -c lock_timeout=5000"},
        ) as pool,
        DefaultAzureCredential() as credential,
        ServiceBusClient(
            os.environ["SERVICEBUS_NAMESPACE"], credential
        ) as client,
        client.get_queue_receiver(
            os.environ.get("SERVICEBUS_QUEUE", "ingest"),
            prefetch_count=0, max_wait_time=5,
        ) as receiver,
        AutoLockRenewer(max_lock_renewal_duration=180) as renewer,
    ):
        while not stopping.is_set():
            for message in receiver.receive_messages(
                max_message_count=1, max_wait_time=5
            ):
                renewer.register(receiver, message)
                try:
                    operation_id, document_id = parse_operation(
                        b"".join(message.body)
                    )
                    with pool.connection() as connection:
                        applied = apply_operation(
                            connection, operation_id, document_id
                        )
                    receiver.complete_message(message)
                    logging.info("Completed applied=%s", applied)
                except InvalidOperation:
                    logging.warning("Invalid operation; moving to DLQ")
                    receiver.dead_letter_message(
                        message, reason="InvalidOperation",
                        error_description="Invalid identifiers or ID reuse",
                    )
                except psycopg.Error as error:
                    logging.error("Database failure type=%s", type(error).__name__)
                    receiver.abandon_message(message)
                except MessageLockLostError:
                    logging.warning("Lock lost; committed work may replay")


if __name__ == "__main__":
    run()
```

Save these other two complete files alongside it:

```text
# requirements.txt
azure-identity>=1.17,<2
azure-servicebus>=7.12,<8
psycopg[binary,pool]>=3.2,<4
```

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY worker.py .
USER 10001
CMD ["python", "-u", "worker.py"]
```

Install the requirements in your exercise virtual environment. Set `SERVICEBUS_NAMESPACE` to the **fully qualified** namespace, `SERVICEBUS_QUEUE=ingest`, and `PG_CONNINFO` to the restricted user's connection string. On Azure require `sslmode=verify-full` with a trusted CA; do not use `sslmode=disable`. Use your secure local environment mechanism, not a checked-in password. `python .\worker.py` waits for work until Ctrl+C; idle polls are not failures.

The loop receives one message at a time with no prefetch, so it does not hold a batch of extra locked messages while working. A stop signal sets `stopping`; the loop checks it again between receive iterations. Database statement and lock timeouts bound particular database waits, while lock renewal has its own duration. These are different limits, not one end-to-end processing deadline.

On the success path, the pooled database context finishes before the broker is told to complete the message. Invalid operations go to the DLQ. A caught database error abandons the message so it can be delivered again; a lost message lock is logged because the effect may already be committed. Other unhandled failures are not converted into successful completion.

**Expected experiment:** send `{"operation_id":"op-1","document_id":"doc-1"}` twice using [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq). SQL `SELECT * FROM study_effects` shows count **1**. A new `op-2` for `doc-1` makes count **2**. Reusing `op-1` for `doc-2` goes to the DLQ and does not change either effect. Stop after commit but before successful settlement: replay is still safe. A database outage abandons work; repeated failures can reach the queue's configured maximum delivery count, so inspect its DLQ after recovery.

Compare the log with database state. `Completed applied=False` means the repeated operation needed no new effect; it is still valid to acknowledge its message. A new operation for the same document must increase the count. Those two observations distinguish duplicate protection from incorrectly ignoring all later work for that document.

The transaction includes the ledger and this **database** effect only. It cannot atomically commit an arbitrary external email/index write. That requires an outbox/inbox or a compatible idempotent external operation. Do not copy this guarantee to unrelated side effects. Long work also needs explicit renewal-failure handling and a shutdown grace period sized to its bounds.

An **outbox** records intended outgoing work in the same transaction as the database change, for a separate sender to deliver safely. An **inbox** records received work to control duplicate application. Both address coordination boundaries; neither makes an unrelated remote service part of this database transaction automatically.

**Without notes:** explain why inserting the ledger and committing it *before* the effect would lose work after a crash. Explain why two replicas can safely race on the same unique key.

Use a timeline for the answer: if the record saying “done” survives but the effect does not, the retry may skip unfinished work. Here, the database commits or rolls back both together, and its uniqueness rule decides which concurrent insert succeeds.

**Sources:** [I-BUS-SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python), [D-PSYCOPG](https://www.psycopg.org/psycopg3/docs/advanced/pool.html), [C-SCALE](https://learn.microsoft.com/en-us/azure/container-apps/scale-app). Complete hosting commands are in L4.

</details>

## L5 - Kubernetes manifests and AKS diagnosis

[Back to labs](#lab-index)

![AKS probe comparison: startup, readiness, and liveness affect different lifecycle decisions.](assets/diagrams/aks-probes.svg)

**Covers:** C6, C7. **Cost:** local cluster preferred for mechanics; AKS nodes/disks/networking are not free merely because of control-plane pricing.

Use Kubernetes to declare how the API should run. A **cluster** is the environment managing workloads; AKS is Azure Kubernetes Service. A **manifest** is the YAML description you submit. Its **Deployment** maintains the desired number of **pods** (the units running your containers). Its **Service** finds matching pods and provides a stable access point. A **namespace** groups Kubernetes resources; it is not an Azure resource group.

1. Use a local Docker Desktop Kubernetes/kind/minikube cluster if available. To validate Azure-specific behavior, repeat deliberately on a small dedicated AKS cluster using current official guidance and reviewed pricing.
2. Confirm `kubectl` context before changing resources. Create a dedicated namespace `ai200-lab`.
3. Save a manifest with the following content, replacing the image with a **fully qualified image your cluster can pull**:

Before applying anything, inspect `kubectl config current-context` and confirm it is your lab cluster; a context chooses both cluster access and identity. Save the file as `deployment.yaml` in your exercise directory. A local Docker image is not automatically available inside every local cluster: use that cluster's supported image-loading method or an accessible registry, and configure private-registry access where needed.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai200-api
  namespace: ai200-lab
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ai200-api
  template:
    metadata:
      labels:
        app: ai200-api
    spec:
      containers:
        - name: api
          image: YOUR_REGISTRY.azurecr.io/ai200-api:v1
          ports:
            - containerPort: 8080
          resources:
            requests:
              cpu: 100m
              memory: 64Mi
            limits:
              cpu: 500m
              memory: 128Mi
          readinessProbe:
            httpGet:
              path: /health
              port: 8080
            initialDelaySeconds: 2
---
apiVersion: v1
kind: Service
metadata:
  name: ai200-api
  namespace: ai200-lab
spec:
  selector:
    app: ai200-api
  ports:
    - port: 80
      targetPort: 8080
```

4. Apply the saved manifest, inspect rollout/pods/events, and use local forwarding:

```bash
kubectl apply -f ./deployment.yaml
kubectl rollout status deployment/ai200-api -n ai200-lab
kubectl port-forward service/ai200-api 8081:80 -n ai200-lab
```

```powershell
kubectl apply -f .\deployment.yaml
kubectl rollout status deployment/ai200-api -n ai200-lab
kubectl port-forward service/ai200-api 8081:80 -n ai200-lab
```

5. From a second terminal call `http://localhost:8081/health`. Port-forward checks this path but does not validate public ingress or Azure load balancers.
6. Change the Service selector in your lab manifest to a nonmatching label. Apply it, inspect EndpointSlices, explain the missing backend, then restore/apply.
7. Try a nonexistent image tag and diagnose `ImagePullBackOff` from events; restore it. Change the probe path to a missing path and distinguish Running from Ready; restore it.
8. On AKS, inspect the actual image-pull identity/ACR integration. Explain why that identity and a pod's data-service workload identity may differ.

In the manifest, labels are name/value markers; the Service's **selector** matches those markers to find pods. The readiness probe asks `/health` whether a pod can receive traffic. A Running pod can still be unready. CPU/memory **requests** inform scheduling; **limits** bound resource use. This manifest defines a readiness probe only, not startup or liveness probes.

Leave port-forward running and use the second terminal for the request. The path is your computer's 8081 -> Service port 80 -> pod port 8080. **EndpointSlices** list the Service's selected backends: a nonmatching selector leaves no eligible backend. `ImagePullBackOff` instead indicates repeated image-pull failure, before the API can serve traffic. Restore each intentional fault and verify a healthy rollout before trying the next one.

**Evidence:** manifest, successful rollout, selector diagnosis, pull/probe failure diagnoses, and restored healthy state.

**Cleanup:** stop port-forward. Inspect then remove only the study namespace/resources; review dedicated AKS resources, disks, IPs, and registry separately.

**Read:** [C-MANIFEST](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/), [C-SERVICE](https://kubernetes.io/docs/concepts/services-networking/service/), [C-AKS](https://learn.microsoft.com/en-us/azure/aks/troubleshooting).

## L6 - Service Bus reliability

[Back to labs](#lab-index)

![Service Bus settlement choices: complete only after durable success, renew when appropriate, and inspect failures before replay.](assets/diagrams/servicebus-settlement.svg)

**Covers:** I1. **Cost:** current Service Bus tier pricing; topic exercises need a supporting tier, not Basic.

Build a sender and receiver separated by a durable Service Bus **queue**, so a request can hand off document processing without waiting for it to finish. A **namespace** holds the messaging entities. The business **operation ID** identifies the intended effect across retries; the broker's **message ID** identifies a message. Keep the operation ID stable when testing duplicate delivery.

1. Create a study namespace and queue. Assign the needed sender/receiver data roles to the test principal(s).
2. Follow [I-BUS-PY](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues) to install packages, create a token-credential client, and send a JSON body containing an operation ID and a synthetic document ID. Set a stable message ID.
3. Receive using PeekLock. Record ID and delivery count, then **abandon** the message. Receive it again and verify redelivery.
4. Complete it and verify it is no longer available for ordinary receipt.
5. Send a new message. Keep the receiver/connection open, let its lock expire deliberately, and inspect settlement/redelivery behavior. Repeat with supported automatic lock renewal enabled.
6. Implement a small durable processed-operation ledger in a local test database: when an operation ID already exists, skip the business effect and settle the replay. Demonstrate two deliveries cause one effect. For production, the ledger and business update need an atomic design; an in-memory set is not sufficient across crashes/replicas.
7. Send malformed test content and explicitly dead-letter it with a reason. Inspect the DLQ and explain the cause before deciding whether it can be replayed.
8. Create a topic with two subscriptions. Send one message; demonstrate one copy per subscription. Add two workers to one subscription and explain competing consumers.

Use the guide's Service Bus client pattern and [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq)'s receive/ledger example as starting points in a separate Python exercise folder. A **PeekLock** receive temporarily reserves a message rather than deleting it. **Settlement** tells the broker what happened: Complete removes it after success; Abandon releases it for another attempt; DeadLetter moves it to the entity's **dead-letter queue (DLQ)** for investigation. If the lock expires first, another receiver can get the work even if your first process already changed business data.

The durable **ledger** stores completed operation IDs so redelivery can avoid repeating the effect; **idempotent** means repeats have the same business outcome as one successful attempt. [W6](03-lab-workbook.md#w6-service-bus-send-validate-renew-settle-and-inspect-dlq)'s local transaction demonstrates the boundary, not a universal transaction across services. For the topic test, each subscription gets its own copy; two workers sharing one subscription compete for that subscription's messages rather than each receiving every copy.

**Controlled failure:** intentionally allow one short test lock to expire. Do not repeatedly replay poison messages into a shared queue.

**Evidence:** delivery count/replay observation, Complete versus Abandon, DLQ reason, one durable business effect for duplicate operations, and topic/subscription behavior.

**Cleanup:** remove study entities/namespace when finished. Do not purge shared queues or DLQs.

**Read:** [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement), [I-BUS-PY](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-python-how-to-use-queues).

<details>
<summary>Implementation W6: Service Bus send, validate, renew, settle, and inspect DLQ</summary>

### W6 - Service Bus send, validate, renew, settle, and inspect DLQ

![Settlement map: choose complete, abandon, defer, or dead-letter according to the durable processing outcome.](assets/diagrams/servicebus-settlement.svg)

**Objective:** I1. **Use with:** L6. **Prerequisites:** `azure-servicebus`, `azure-identity`; existing non-session queue `ingest`; `SERVICEBUS_NAMESPACE` set to the FQDN; sender/receiver data access.

Service Bus keeps messages until a receiver handles them according to the queue's delivery rules. Its fully qualified domain name (**FQDN**) is the complete namespace address, ending in `servicebus.windows.net`. This example separates receiving a message from completing the work: the receiver validates the payload, records the business effect, and only then acknowledges success.

A received message can become available again if its temporary processing lock expires or completion fails. **Idempotent processing** means a repeated delivery does not repeat the intended effect. The ledger below is a durable record of operation IDs already applied. The **dead-letter queue (DLQ)** holds messages set aside for investigation rather than normal processing.

First, save this complete local transaction helper as `ledger.py`:

```python
from contextlib import closing
import sqlite3

def apply_once(database_path, operation_id, document_id):
    with closing(sqlite3.connect(database_path)) as connection:
        with connection:
            connection.execute(
                "CREATE TABLE IF NOT EXISTS processed (operation_id TEXT PRIMARY KEY)"
            )
            connection.execute(
                "CREATE TABLE IF NOT EXISTS effects "
                "(operation_id TEXT PRIMARY KEY, document_id TEXT NOT NULL)"
            )
            inserted = connection.execute(
                "INSERT OR IGNORE INTO processed (operation_id) VALUES (?)",
                (operation_id,),
            ).rowcount
            if inserted:
                connection.execute(
                    "INSERT INTO effects (operation_id, document_id) VALUES (?, ?)",
                    (operation_id, document_id),
                )
            return bool(inserted)
```

The ledger and synthetic business effect are in **one SQLite transaction**. `closing` also releases the database handle; SQLite's transaction context alone does not close it. This demonstrates one local worker using a durable file; separate Container Apps replicas with separate files do not share that ledger. A production multi-replica design needs an appropriate shared transactional/idempotency mechanism.

`processed` answers “have we applied this operation?” and `effects` represents the work itself. The primary key prevents a second record for the same operation ID. `INSERT OR IGNORE` reports whether a new record was inserted; only a new operation gets an effect. Keeping both inserts in one transaction avoids recording success without the effect, or the effect without its duplicate guard.

That insert is the **operation claim**: the attempt to reserve the unique operation ID within the transaction. The **operation ledger** is the durable collection of committed operation-ID records. The **business effect** is the actual application update, represented here by the effects row. A claim alone is not proof of completed business work; the guarantee here depends on committing the claim and effect together.

Save/run a sender in the same exercise folder:

```python
import json
import os
from azure.identity import DefaultAzureCredential
from azure.servicebus import ServiceBusClient, ServiceBusMessage

with DefaultAzureCredential() as credential:
    with ServiceBusClient(
        os.environ["SERVICEBUS_NAMESPACE"], credential
    ) as client:
        with client.get_queue_sender(queue_name="ingest") as sender:
            sender.send_messages(ServiceBusMessage(
                json.dumps({"operation_id": "w6-op-1", "document_id": "doc-1"}),
                message_id="w6-send-1",
                content_type="application/json",
            ))
```

Then save/run this receiver beside `ledger.py`:

```python
import json
import logging
import os
from azure.identity import DefaultAzureCredential
from azure.servicebus import AutoLockRenewer, ServiceBusClient
from ledger import apply_once

logging.basicConfig(level=logging.INFO)

with DefaultAzureCredential() as credential:
    with ServiceBusClient(
        os.environ["SERVICEBUS_NAMESPACE"], credential
    ) as client:
        with client.get_queue_receiver(
            queue_name="ingest", max_wait_time=5, prefetch_count=0
        ) as receiver:
            with AutoLockRenewer(max_lock_renewal_duration=120) as renewer:
                for message in receiver.receive_messages(
                    max_message_count=5, max_wait_time=5
                ):
                    renewer.register(receiver, message)
                    try:
                        payload = json.loads(b"".join(message.body).decode("utf-8"))
                        if not isinstance(payload, dict):
                            raise ValueError("Expected an object")
                        operation_id = payload["operation_id"]
                        document_id = payload["document_id"]
                        if not all(
                            isinstance(value, str) and value
                            for value in (operation_id, document_id)
                        ):
                            raise ValueError("Expected nonempty identifiers")
                    except (ValueError, KeyError) as error:
                        logging.warning("Invalid lab message: %s", type(error).__name__)
                        receiver.dead_letter_message(
                            message,
                            reason="InvalidPayload",
                            error_description="Expected operation_id/document_id strings.",
                        )
                        continue
                    changed = apply_once(
                        "ai200-ledger.sqlite3", operation_id, document_id
                    )
                    receiver.complete_message(message)
                    logging.info("Settled lab operation; effect_applied=%s", changed)
```

This handles the body encoding sent by the paired sender. Database, network, renewal, and settlement failures are not swallowed and reported as success. The bounded receiver exits after one receive batch; a hosted worker needs a suitable continuous receive/shutdown lifecycle.

Read the receiver from the inside out. It decodes the JSON body and checks that both identifiers are nonempty strings. Invalid input is dead-lettered because retrying the same malformed content will not repair it. Valid input goes through `apply_once`, then `complete_message` tells Service Bus it can remove the message. `AutoLockRenewer` tries to extend processing locks within its configured duration; it does not guarantee that a lock can never be lost.

**Expected:** one committed effects row. Publish the same operation again using a **different send message ID**, then receive it: the business effect remains one row even if broker send deduplication is enabled. A malformed body should move to the DLQ with `InvalidPayload`.

The two IDs serve different purposes. `message_id` identifies a broker send; `operation_id` identifies the business work across sends and redeliveries. On the first application, the log should show `effect_applied=True`; processing the same operation against the same ledger should show `False`. That second result means the duplicate guard worked, not that processing failed.

To select that queue's DLQ, use the same client pattern with:

```python
from azure.servicebus import ServiceBusSubQueue

with client.get_queue_receiver(
    queue_name="ingest",
    sub_queue=ServiceBusSubQueue.DEAD_LETTER,
    max_wait_time=5,
) as dlq_receiver:
    messages = dlq_receiver.peek_messages(max_message_count=5)
```

This last fragment assumes `client` is still open; peeking inspects without settling/replaying. Inspect reasons through the SDK; do not log arbitrary message contents.

**Without notes:** substitute `abandon_message` for Complete in a controlled test, explain which operation repeats, and demonstrate that a new process still sees the ledger's previous operation. Contrast these queue semantics with a session receiver and topic-subscription filters.

Abandon releases the message for another delivery; defer sets it aside for later retrieval by sequence number; dead-letter moves it to the investigation subqueue. A session groups related messages for session-aware processing, while topic-subscription filters select which subscription receives a published message. Neither replaces the business ledger.

**Sources:** [I-BUS-SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/servicebus-readme?view=azure-python), [I-BUS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement), [I-BUS-FILTER](https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters), [I-BUS-SESSIONS](https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions).

</details>

## L7 - Functions, custom events, and Event Grid filters

[Back to labs](#lab-index)

![Event delivery map: event contracts and subscription filters precede handler execution, retries, and dead-letter handling.](assets/diagrams/eventgrid-delivery.svg)

**Covers:** I2, I3, I4. **Cost:** local development first; Azure execution/storage/logging may incur charges.

Build a Function that accepts an HTTP request and sends work to Service Bus, then a separate handler that observes filtered Event Grid notifications. A **trigger** starts a function; a **binding** connects its input or output to another service without a separate SDK send in your function body. An output binding is not a second trigger. Event Grid announces that something happened; a subscription chooses which events to deliver and where.

1. Install/use a supported Python runtime and Azure Functions Core Tools. Create a Python v2 project and add the chapter 4 HTTP function.
2. Run locally with `func start`. Verify `/api/health`. Inspect `host.json`, `requirements.txt`, and local settings.
3. Create a dedicated Function app using a currently supported Python/plan combination. Configure its cloud settings explicitly, publish with the supported tooling, and verify the deployed route.
4. Add an Event Grid-triggered function using the current Functions template. Keep the body simple: validate a synthetic event and log its ID/type, not arbitrary event contents.
5. Create a custom Event Grid topic and subscription targeting that handler. Choose and consistently use Event Grid schema or CloudEvents.
6. Use [I-EVENT-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python)'s publisher example with an appropriately authorized identity to send two custom events with distinct event types/subjects.
7. Configure the subscription to include only one type or a subject prefix. Publish again and verify only matching events invoke the handler.
8. Add an input/output binding exercise from [I-BINDINGS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings), such as an HTTP trigger with a supported queue output binding. Configure its target connection/identity setting and verify the output in the target service. Explain why it still has only one trigger.
9. Inspect retry/TTL and supported dead-letter settings. Distinguish errors that retry from permanently invalid/unauthorized destinations. Compare Function-trigger retries to Event Grid's delivery retries.

### Complete Python v2 project and Flex Consumption publication

Use **Core Tools v4** and a currently supported Python runtime that matches the cloud app. This recipe uses **Python 3.12** where listed as supported; do not publish from an arbitrary newer interpreter. Check `func --version`, `python --version`, and `az functionapp list-flexconsumption-locations --output table`. Create a separate exercise directory, a 3.12 virtual environment, activate it, and run `func init . --worker-runtime python --model V2`. Save [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership)'s HTTP-to-Service Bus `function_app.py` and `host.json`; add these two functions to that same file:

For this project, Python v2 means the Functions **programming model**, not Python language version 2. Activate the environment with `source .venv/bin/activate` in Bash or `.\.venv\Scripts\Activate.ps1` in PowerShell, following your machine's approved script policy. Confirm `python --version` in that terminal before initializing or publishing. [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership) supplies the imports and `app` object used below; these two functions alone are not a complete project.

```python
@app.route(route="health", methods=["GET"])
def health(req: func.HttpRequest) -> func.HttpResponse:
    return func.HttpResponse("ok", status_code=200)


@app.event_grid_trigger(arg_name="event")
def observed(event: func.EventGridEvent):
    logging.info("Observed lab event type=%s", event.event_type)
```

`requirements.txt` contains `azure-functions`. Its extension bundle supplies the bindings, not arbitrary pip packages. `local.settings.json` is **local-only**, excluded from version control, and contains:

`host.json` configures the Functions host; `requirements.txt` lists Python packages to install. **Azurite** is a local Azure Storage emulator used by this project's host. The local Service Bus setting still points to a real namespace: running Functions locally does not make that dependency local or free.

```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "python",
    "ServiceBusConnection__fullyQualifiedNamespace": "YOUR_NAMESPACE.servicebus.windows.net"
  }
}
```

Run Azurite separately using its supported local installation, install requirements in the active virtual environment, and run `func start`. Your signed-in developer needs the local identity-based connection's Service Bus send access. POST `{"operation_id":"local-1","document_id":"doc-1"}` to `http://localhost:7071/api/ingest` with `Content-Type: application/json`. Expect **202** and a queue message; malformed JSON gives **400**. `/api/health` returns `ok`. Default localhost key enforcement differs from the cloud; a local 200 is not user authentication.

For Azure, set globally unique names `$functionName`, `$storage`, and `$topic`; reuse reviewed `$rg`, `$location`, `$namespace`, and `$busId`. Storage and Function regions must support the plan. These steps create resources and require setup identity role-assignment permission.

Use Bash assignments without `$` on the left, or PowerShell assignments with `$`, as in earlier labs. The storage account holds deployment files and host state; the managed identity lets the platform access it without a stored account key. **TLS**, used by service HTTPS connections and later database connections, protects data in transit; verify the service certificate rather than disabling verification to bypass connection errors.

```bash
hostIdentity='ai200-function-identity'
az storage account create --resource-group "$rg" --name "$storage" --location "$location" --sku Standard_LRS --allow-blob-public-access false --allow-shared-key-access false --output none
az identity create --resource-group "$rg" --name "$hostIdentity" --location "$location" --output none
hostId=$(az identity show --resource-group "$rg" --name "$hostIdentity" --query id --output tsv)
hostClient=$(az identity show --resource-group "$rg" --name "$hostIdentity" --query clientId --output tsv)
hostPrincipal=$(az identity show --resource-group "$rg" --name "$hostIdentity" --query principalId --output tsv)
storageId=$(az storage account show --resource-group "$rg" --name "$storage" --query id --output tsv)
az role assignment create --assignee-object-id "$hostPrincipal" --assignee-principal-type ServicePrincipal --role 'Storage Blob Data Owner' --scope "$storageId" --output none
az functionapp create --resource-group "$rg" --name "$functionName" --flexconsumption-location "$location" --runtime python --runtime-version 3.12 --storage-account "$storage" --assign-identity "$hostId" --deployment-storage-auth-type UserAssignedIdentity --deployment-storage-auth-value "$hostId" --output none
az role assignment create --assignee-object-id "$hostPrincipal" --assignee-principal-type ServicePrincipal --role 'Azure Service Bus Data Sender' --scope "$busId" --output none
az functionapp config appsettings set --resource-group "$rg" --name "$functionName" --settings "AzureWebJobsStorage__accountName=$storage" AzureWebJobsStorage__credential=managedidentity "AzureWebJobsStorage__clientId=$hostClient" "ServiceBusConnection__fullyQualifiedNamespace=${namespace}.servicebus.windows.net" ServiceBusConnection__credential=managedidentity "ServiceBusConnection__clientId=$hostClient" --output none
az functionapp config appsettings delete --resource-group "$rg" --name "$functionName" --setting-names AzureWebJobsStorage --output none
```

```powershell
$hostIdentity = 'ai200-function-identity'
az storage account create --resource-group $rg --name $storage --location $location --sku Standard_LRS --allow-blob-public-access false --allow-shared-key-access false --output none
az identity create --resource-group $rg --name $hostIdentity --location $location --output none
$hostId = az identity show --resource-group $rg --name $hostIdentity --query id --output tsv
$hostClient = az identity show --resource-group $rg --name $hostIdentity --query clientId --output tsv
$hostPrincipal = az identity show --resource-group $rg --name $hostIdentity --query principalId --output tsv
$storageId = az storage account show --resource-group $rg --name $storage --query id --output tsv
az role assignment create --assignee-object-id $hostPrincipal --assignee-principal-type ServicePrincipal --role 'Storage Blob Data Owner' --scope $storageId --output none
az functionapp create --resource-group $rg --name $functionName --flexconsumption-location $location --runtime python --runtime-version 3.12 --storage-account $storage --assign-identity $hostId --deployment-storage-auth-type UserAssignedIdentity --deployment-storage-auth-value $hostId --output none
az role assignment create --assignee-object-id $hostPrincipal --assignee-principal-type ServicePrincipal --role 'Azure Service Bus Data Sender' --scope $busId --output none
az functionapp config appsettings set --resource-group $rg --name $functionName --settings "AzureWebJobsStorage__accountName=$storage" AzureWebJobsStorage__credential=managedidentity "AzureWebJobsStorage__clientId=$hostClient" "ServiceBusConnection__fullyQualifiedNamespace=$namespace.servicebus.windows.net" ServiceBusConnection__credential=managedidentity "ServiceBusConnection__clientId=$hostClient" --output none
az functionapp config appsettings delete --resource-group $rg --name $functionName --setting-names AzureWebJobsStorage --output none
```

The [Function creation CLI contract](https://learn.microsoft.com/en-us/cli/azure/functionapp#az-functionapp-create) requires the UAMI's **resource ID** for `--deployment-storage-auth-value`, not its display name or client ID. `--assign-identity` explicitly attaches that same identity; the later connection settings use its **client ID**. These identifiers are not interchangeable. Verify the app's attached identity and deployment-storage authentication before publishing.

This follows the identity-based Flex **HTTP/Event Grid** host-storage baseline; extra trigger types can require additional host/storage data roles. Deployment storage, host storage, monitoring, business bindings, and SDK clients are separate connections. Check the created identity attachments. If Application Insights was created, obtain its resource ID from the Function's Application Insights link, grant the UAMI **Monitoring Metrics Publisher** there, and set `APPLICATIONINSIGHTS_AUTHENTICATION_STRING=ClientId=YOUR_HOST_CLIENT_ID;Authorization=AAD` while retaining the configured connection string. Do not enable Entra-only ingestion until that authorization path works.

Publish **from the directory containing function_app.py**:

```bash
func azure functionapp publish "$functionName"
az functionapp function list --resource-group "$rg" --name "$functionName" --query '[].name' --output table
```

```powershell
func azure functionapp publish $functionName
az functionapp function list --resource-group $rg --name $functionName --query '[].name' --output table
```

Verify that `health`, `ingest`, and `observed` are indexed. Get a function-scoped key from the portal into a temporary local environment variable; do not print it or put it in a URL/history:

Here **indexed** means the Functions host discovered the functions for execution, not that it built a search index. Store the key as `LAB_FUNCTION_KEY` in the same terminal as the request commands using a secure local input method. A function key controls access to the route; it is not proof of an end user's identity or tenant authorization. The key must be authorized for each route you test; if you use separate function-scoped keys, replace the variable securely between those route calls.

```bash
# Send the secret header through stdin, not a process argument.
curl --fail-with-body --config - "https://${functionName}.azurewebsites.net/api/health" <<EOF
header = "x-functions-key: ${LAB_FUNCTION_KEY}"
EOF
curl --fail-with-body --config - "https://${functionName}.azurewebsites.net/api/ingest" \
  --request POST --header 'Content-Type: application/json' \
  --data '{"operation_id":"cloud-1","document_id":"doc-1"}' --write-out '\nHTTP %{http_code}\n' <<EOF
header = "x-functions-key: ${LAB_FUNCTION_KEY}"
EOF
```

```powershell
Invoke-RestMethod "https://$functionName.azurewebsites.net/api/health" -Headers @{'x-functions-key'=$env:LAB_FUNCTION_KEY}
Invoke-WebRequest "https://$functionName.azurewebsites.net/api/ingest" -Method Post -ContentType application/json -Headers @{'x-functions-key'=$env:LAB_FUNCTION_KEY} -Body '{"operation_id":"cloud-1","document_id":"doc-1"}'
```

Expect `ok` and **202**, then verify a message/business effect separately. Requests with no valid key must fail in Azure. A missing cloud `ServiceBusConnection__fullyQualifiedNamespace` should produce binding/configuration errors, not an unexplained successful enqueue. Restore it and republish/restart as appropriate.

For the Event Grid part, use **Event Grid schema** end-to-end in this project. [W8](03-lab-workbook.md#w8-custom-event-grid-publishing-and-filtering) is the separate **CloudEvents** publisher exercise, not a payload to mix into this topic:

```bash
az eventgrid topic create --resource-group "$rg" --name "$topic" --location "$location" --input-schema EventGridSchema --output none
topicId=$(az eventgrid topic show --resource-group "$rg" --name "$topic" --query id --output tsv)
functionId=$(az functionapp show --resource-group "$rg" --name "$functionName" --query id --output tsv)
az eventgrid event-subscription create --name ai200-ready-only --source-resource-id "$topicId" --endpoint-type azurefunction --endpoint "${functionId}/functions/observed" --event-delivery-schema EventGridSchema --included-event-types Study.Ready --subject-begins-with /tenants/a/ --max-delivery-attempts 5 --event-ttl 60 --output none
```

```powershell
az eventgrid topic create --resource-group $rg --name $topic --location $location --input-schema EventGridSchema --output none
$topicId = az eventgrid topic show --resource-group $rg --name $topic --query id --output tsv
$functionId = az functionapp show --resource-group $rg --name $functionName --query id --output tsv
az eventgrid event-subscription create --name ai200-ready-only --source-resource-id $topicId --endpoint-type azurefunction --endpoint "$functionId/functions/observed" --event-delivery-schema EventGridSchema --included-event-types Study.Ready --subject-begins-with /tenants/a/ --max-delivery-attempts 5 --event-ttl 60 --output none
```

Grant your **developer publisher** EventGrid Data Sender on `$topicId`. In a separate publisher environment install `azure-eventgrid` and `azure-identity`, set `EVENTGRID_ENDPOINT` from `az eventgrid topic show --query endpoint`, and run this complete publisher:

```python
import os
from uuid import uuid4
from azure.eventgrid import EventGridEvent, EventGridPublisherClient
from azure.identity import DefaultAzureCredential

with DefaultAzureCredential() as credential, EventGridPublisherClient(
    os.environ["EVENTGRID_ENDPOINT"], credential
) as publisher:
    publisher.send([
        EventGridEvent(
            id=str(uuid4()), subject="/tenants/a/documents/1",
            event_type=kind, data_version="1.0", data={"version": 2}
        )
        for kind in ("Study.Ready", "Study.Unrelated")
    ])
```

Inspect Function invocation/monitoring logs: only `Study.Ready` should arrive. No dead-letter destination is configured by the above command; failed delivery can therefore **drop** after its boundary. Add a dedicated storage destination with the documented identity permissions before relying on retained dead letters. Topic/subscription retries do not replace a Function's business recovery protocol.

Both published events use the matching tenant-a subject, but only one has the included type. Publication success means Event Grid accepted the events; the handler log is the separate evidence of delivery. The subscription's TTL (time to live) bounds delivery lifetime, while its attempt limit bounds retries; neither is a promise of indefinite retention.

**Cleanup detail:** use the portal/resource list to inspect the exact subscription, topic, Function, UAMI, storage, and monitoring resources you created. Remove only those dedicated lab resources; a Function deletion alone need not remove its storage/log resources. Remove `LAB_FUNCTION_KEY` from the local environment when finished.

**Controlled failure:** introduce a missing required **cloud** app setting on the disposable Function app, observe startup/binding failure, and restore it. Do not assume local settings were published automatically.

**Evidence:** local/cloud API responses, successful custom-event publication, matching versus nonmatching delivery, binding output, and diagnosed configuration failure.

**Cleanup:** remove the study **Event Grid event subscription**, topic, and Function app, and inspect its dedicated plan, storage, and monitoring resources. Here “subscription” means the event-delivery rule, not your Azure billing subscription.

**Read:** [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python), [I-BINDINGS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-triggers-bindings), [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry), [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering), [I-EVENT-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python).

<details>
<summary>Implementation W7: Actual Python Functions bindings and retry ownership</summary>

### W7 - Actual Python Functions bindings and retry ownership

**Objectives:** I3, I4, D4. **Use with:** L7, L8.

#### HTTP-to-Service Bus output binding

![Function ownership comparison: an output binding can fail outside the handler, unlike an explicit awaited SDK send.](assets/diagrams/functions-ownership.svg)

In a Python v2 Function project, use this complete `function_app.py`:

An Azure Function runs a handler when a **trigger** supplies an input. An input/output **binding** lets the Functions host read or write a service on the handler's behalf. Here, an HTTP request triggers `ingest`, and an output binding sends its validated data to Service Bus. The lines beginning with `@` are decorators: they declare that wiring around the Python function. “Python v2” describes this programming model, not the Functions runtime version.

```python
import json
import logging
import azure.functions as func

app = func.FunctionApp(http_auth_level=func.AuthLevel.FUNCTION)

@app.route(route="ingest", methods=["POST"])
@app.service_bus_queue_output(
    arg_name="outgoing", queue_name="ingest", connection="ServiceBusConnection"
)
def ingest(req: func.HttpRequest, outgoing: func.Out[str]) -> func.HttpResponse:
    try:
        payload = req.get_json()
    except ValueError:
        logging.warning("Rejected invalid JSON in lab request")
        return func.HttpResponse("Expected JSON", status_code=400)
    if not isinstance(payload, dict) or not all(
        isinstance(payload.get(key), str) and payload[key]
        for key in ("operation_id", "document_id")
    ):
        logging.warning("Rejected invalid lab ingestion identifiers")
        return func.HttpResponse("Expected identifiers", status_code=400)
    outgoing.set(json.dumps({
        "operation_id": payload["operation_id"],
        "document_id": payload["document_id"],
    }))
    return func.HttpResponse("Accepted for processing", status_code=202)
```

Required package in `requirements.txt`: `azure-functions`. Use a supported extension bundle, for example this `host.json` in an appropriate current project:

```json
{
  "version": "2.0",
  "extensionBundle": {
    "id": "Microsoft.Azure.Functions.ExtensionBundle",
    "version": "[4.0.0, 5.0.0)"
  }
}
```

For a supported identity-based Service Bus connection, configure the app setting:

```text
ServiceBusConnection__fullyQualifiedNamespace=YOUR_NAMESPACE.servicebus.windows.net
```

Grant the executing identity **Azure Service Bus Data Sender** access. Configure a user-assigned identity using the extension's documented settings if selected. The `connection` decorator value is a **setting/prefix name**, not the literal namespace/secret. Ensure no conflicting exact connection-string setting overrides the intended prefix.

The queue must exist. Provide the hosting model's required storage/runtime settings separately. `host.json` version 2.0 does not mean you chose Azure Functions runtime v2 or Python model v1.

**Expected:** a valid lab request produces one output message; malformed requests return 400 and do not set an output. A 202 means accepted, not completed by a downstream worker. Binding writes occur through the host; if you need to catch the remote send failure inside your handler, use the SDK rather than assuming `outgoing.set` is a completed network send.

The handler first rejects invalid JSON or missing identifiers. `outgoing.set` supplies the output value for the host to send, and the HTTP response describes acceptance for later processing. Test both sides of that boundary: check the response and inspect the queue. Do not treat the line returning 202 as evidence that the worker has finished, or that a host-managed send failure can be caught around `outgoing.set`.

#### Cosmos DB trigger wiring

![Checkpoint timeline: a crash after a durable effect but before checkpoint persistence can replay the change.](assets/diagrams/changefeed-replay.svg)

Use a **separate** Python v2 project for this complete trigger file:

Cosmos DB's **change feed** exposes item changes for a processor to read. The trigger receives a batch rather than an HTTP request. A **lease** coordinates temporary ownership of a portion of feed processing; the **lease container** stores that coordination and progress information so processors can share the work. A **checkpoint** records how far processing has progressed; it is not the downstream business effect itself. **Replay** means processing previously delivered changes again, for example after a crash before a checkpoint was saved.

```python
import logging
import azure.functions as func

app = func.FunctionApp()

@app.cosmos_db_trigger(
    arg_name="documents",
    database_name="ai200",
    container_name="chunks",
    connection="CosmosConnection",
    lease_container_name="leases",
    create_lease_container_if_not_exists=False,
)
def changed(documents: func.DocumentList) -> None:
    logging.info("Observed synthetic change batch; count=%s", len(documents))
```

Precreate `leases` with its documented partition-key requirements and authorize source read/change-feed plus lease coordination/writes. Configure `CosmosConnection__accountEndpoint` with the account endpoint and appropriate host storage settings. Do not ask a data-plane-only identity to create a container automatically.

This first sample **only observes changes**. Continue to [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation) for the complete retry-enabled trigger, durable pending-batch journal, version-aware downstream updates, and explicit recovery/reconciliation commands.

The only application action here is logging the batch size. Seeing that log confirms observation, not an update to a search index or another database. If an effect succeeds but progress is not checkpointed before a crash, the same change can be delivered again. This is why retry settings and safe repeated processing must be designed together.

| Trigger or operation | Who owns retry behavior? |
|---|---|
| Plain HTTP invocation | Caller/application policy; do not assume automatic function-level replay |
| Cosmos DB trigger | Supported function-level retry policy; configure and understand exhaustion |
| Service Bus trigger | Binding/broker settlement/redelivery and extension configuration |
| Event Grid delivery | Event subscription retry/TTL and handler integration |
| SDK call inside a function | SDK transport retry plus application logic; avoid uncontrolled nested retry multiplication |

A thrown exception, supported retry configuration, exhausted retries, and checkpoint behavior must be understood together. A processor library's at-least-once design is not proof that every Function-trigger failure is retried forever.

Read the table as an ownership map: identify which component can try again and what it retries. A caller repeating an HTTP request, a broker redelivering a message, and an SDK repeating a network request are separate mechanisms. Combining them without bounds can multiply attempts instead of making the business operation safer.

**Without notes:** identify the trigger, binding, configuration prefix, package, extension, runtime, permission, and expected failure behavior in each project.

**Sources:** [I-FUNC-OUTPUT](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-service-bus-output), [I-FUNC-FEED](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger), [I-RETRIES](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages), [I-FUNCTIONS](https://learn.microsoft.com/en-us/azure/azure-functions/functions-reference-python).

</details>

<details>
<summary>Implementation W8: Custom Event Grid publishing and filtering</summary>

### W8 - Custom Event Grid publishing and filtering

![Event Grid map: choose the event envelope, configure filters, and account for at-least-once delivery and bounded retries.](assets/diagrams/eventgrid-delivery.svg)

**Objective:** I2. **Use with:** L7. **Prerequisites:** `azure-eventgrid`, `azure-identity`; a custom topic configured for the chosen schema, an existing matching subscription, topic publisher data access, and `EVENTGRID_ENDPOINT`.

An event announces that something happened, such as a document becoming ready. An Event Grid **topic** receives publications; an **event subscription** selects events and routes them to a destination. This example uses a CloudEvent envelope, the standard outer fields describing an event, with document-specific values inside `data`. Configure the topic and destination to support that schema.

```python
import os
from uuid import uuid4
from azure.core.messaging import CloudEvent
from azure.eventgrid import EventGridPublisherClient
from azure.identity import DefaultAzureCredential

with DefaultAzureCredential() as credential:
    with EventGridPublisherClient(
        os.environ["EVENTGRID_ENDPOINT"], credential
    ) as publisher:
        publisher.send([CloudEvent(
            source="/ai200/ingestion",
            type="Study.DocumentReady",
            id=str(uuid4()),
            subject="tenants/tenant-a/documents/doc-1",
            data={"documentId": "doc-1", "version": 2},
        )])
```

In the subscription, configure included event type `Study.DocumentReady` and subject prefix `tenants/tenant-a/`. An advanced-filter fragment could additionally require:

`source` identifies where the event originated, `type` names what happened, and `subject` identifies its subject for routing. The filters below select this event type, this tenant subject prefix, and a version greater than 1. Filtering reduces what reaches a destination; it is not a substitute for checking business authorization there.

```json
{
  "advancedFilters": [
    {
      "operatorType": "NumberGreaterThan",
      "key": "data.version",
      "value": 1
    }
  ]
}
```

This is subscription filter configuration, not part of the published event body. Check schema compatibility in both directions. The publisher's successful send does not prove that the filtered handler ran.

**Expected:** matching event delivered, version 1/nonmatching subject filtered out, duplicates/out-of-order updates handled safely. A manual retry of the same logical event should preserve its stable event ID; generating a new ID on every retry defeats event-ID deduplication.

The sample generates a fresh ID because it creates a new event each time it runs. To test retrying that same event, retain its original ID rather than treating another unchanged script run as the retry. Check destination evidence as well as publisher success. **At-least-once delivery** means duplicates are possible, and arrival order must not decide which document version wins.

For a custom webhook rather than an Event Grid trigger, handle the **chosen schema's** validation protocol. Event Grid schema validationCode response and CloudEvents OPTIONS validation are not interchangeable. Neither by itself authorizes business access.

**Without notes:** distinguish publish failure, filter exclusion, endpoint-validation failure, delivery retry, and handler business failure.

Trace those outcomes along the path: acceptance at the topic, selection by the subscription, acceptance by the endpoint, and completion of the application work. Failure or silence at one stage does not prove which of the others succeeded.

**Sources:** [I-EVENT-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python), [I-FILTER](https://learn.microsoft.com/en-us/azure/event-grid/event-filtering), [I-VALIDATE](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema), [I-VALIDATE-CLASSIC](https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema), [I-EVENT](https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry).

</details>

## L8 - Cosmos DB queries, RUs, vectors, and change feed

[Back to labs](#lab-index)

![Cosmos hierarchy: route item access with the partition key and distinguish point reads from queries.](assets/diagrams/cosmos-model.svg)

**Covers:** D1-D4. **Cost:** use a reviewed small configuration; confirm vector support for the chosen account. An emulator is not proof of every managed vector capability.

Store document chunks in Cosmos DB, query similar vectors within one tenant, then copy changes into a PostgreSQL read model. An **item** is a JSON record; a **container** holds items, and its **partition key** determines how they are grouped and where requests are routed. Here `tenantId` groups items by customer; trusted authorization must still decide which tenant may be queried. A **point read** fetches one item using both its ID and partition-key value; a query searches for matching items. **Request units (RUs)** measure the service work charged for an operation, not elapsed milliseconds.

1. Create a NoSQL account/database and `chunks` container partitioned by `/tenantId`. Review cost/throughput and vector prerequisites in the current article before creating it.
2. At container creation, supply matching vector/index policies from chapter 3. Use three-dimensional `flat` vectors for mechanics, not performance conclusions.
3. Insert at least three tenant-a items and one tenant-b item, each with a unique ID, text, tenant ID, and nonzero three-number vector. Choose tenant-b's vector to be the nearest match to test isolation.
4. Run the SDK point read with ID/partition key. Compare with a SQL query and record total RU charges/query metrics using the current SDK diagnostics options.
5. Run the parameterized `VectorDistance` query with a trusted tenant-a scope and `TOP 3`. Confirm tenant-b is never returned even if it is globally closest.
6. Compare point-read/query costs and partition-scoped/cross-partition retrieval where meaningful. Explain consistency options and session-token behavior.
7. Review the indexing policy and the cost of indexing large nonquery fields. Record what you would change and why; do not drop essential indexes simply to reduce writes.
8. Before starting a projection trigger, prepare the **entire source container** for [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s `{id, tenantId, version, text, deleted}` contract. Earlier L8/[W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting) items may lack `version`. Stop study producers and, only for your own never-versioned synthetic fixtures, add `version: 1` and `deleted: false` through Data Explorer, preserving IDs, partition keys, text, and vectors. Do not reset a version already used by a processor. Alternatively use a separate disposable source account with [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s expected database/container names. Then use **[W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s complete Python Cosmos-triggered project**, its PostgreSQL projection table, and Blob journal. L7 supplies the publish/host-storage path; add [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s requirements and all settings/roles, precreate the leases and journal containers, and use a separate Function app from the Event Grid lab.
9. Execute [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s version replay, stale update, tombstone, exhausted retry, journal recovery, and authoritative-source reconciliation steps. Record actual projection rows and pending blobs before/after failure and recovery, rather than only invocation logs.
10. Inspect the processor architecture in [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), then contrast the Python pull-model alternative and its checkpoint responsibility. Do not look for a nonexistent Python processor builder API.

Use the guide's Cosmos SDK examples for the first reads and queries. A vector is a fixed-length list of numbers; this three-number dataset checks dimensions and tenant filtering, not language understanding. **Consistency** describes how reads observe writes; a session token lets a client preserve the relevant session's read-your-writes behavior when used correctly. Record the actual diagnostics instead of assuming every query costs the same.

The **change feed** exposes source changes for processing. The PostgreSQL **projection** is a derived copy, not the authority for source truth. **Leases** coordinate change-feed work and store progress (**checkpoints**). A **journal** retains failed batches for recovery; a **tombstone** is a saved deletion marker. **Reconciliation** compares with the authoritative source to repair missed or divergent state. For the pull-model comparison, your code explicitly reads batches and owns when to save progress; a hosted trigger manages that processing loop for you. The reference is optional deeper architecture detail.

### Wire W12's cloud adapters before publishing

Use L7's host-storage/UAMI creation path for this **separate** app, then set `$functionName`, `$hostId`, `$hostClient`, `$hostPrincipal`, and `$storage` to **its actual values**. Set `$cosmos` to your L8 account name and `$vault` to the vault holding `ai200-pg-projector`. As an authorized setup identity, precreate `ai200/chunks`, `ai200/leases` (partition key `/id`), and the journal Blob container; the running Function does not create database schema or containers.

Before this integration portion, create [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s PostgreSQL table and restricted projector role using L9's database setup. Store that role's verified-TLS connection string as the synthetic lab secret `ai200-pg-projector`. Run publication from [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s project directory, not L7's Event Grid directory. Check all reused variables now so a copied command does not overwrite the earlier Function app.

```bash
az storage container create --account-name "$storage" --name pending-batches --auth-mode login --public-access off --output none
az cosmosdb sql role assignment create --resource-group "$rg" --account-name "$cosmos" --principal-id "$hostPrincipal" --scope /dbs/ai200/colls/chunks --role-definition-id 00000000-0000-0000-0000-000000000001 --output none
az cosmosdb sql role assignment create --resource-group "$rg" --account-name "$cosmos" --principal-id "$hostPrincipal" --scope /dbs/ai200/colls/leases --role-definition-id 00000000-0000-0000-0000-000000000002 --output none
vaultId=$(az keyvault show --name "$vault" --query id --output tsv)
az role assignment create --assignee-object-id "$hostPrincipal" --assignee-principal-type ServicePrincipal --role 'Key Vault Secrets User' --scope "$vaultId" --output none
functionId=$(az functionapp show --resource-group "$rg" --name "$functionName" --query id --output tsv)
az resource update --ids "$functionId" --set "properties.keyVaultReferenceIdentity=$hostId" --output none
cosmosEndpoint=$(az cosmosdb show --resource-group "$rg" --name "$cosmos" --query documentEndpoint --output tsv)
az functionapp config appsettings set --resource-group "$rg" --name "$functionName" --settings "CosmosConnection__accountEndpoint=$cosmosEndpoint" CosmosConnection__credential=managedidentity "CosmosConnection__clientId=$hostClient" "COSMOS_ENDPOINT=$cosmosEndpoint" "JOURNAL_ACCOUNT_URL=https://${storage}.blob.core.windows.net" "AZURE_CLIENT_ID=$hostClient" "PG_CONNINFO=@Microsoft.KeyVault(SecretUri=https://${vault}.vault.azure.net/secrets/ai200-pg-projector)" --output none
func azure functionapp publish "$functionName"
```

```powershell
az storage container create --account-name $storage --name pending-batches --auth-mode login --public-access off --output none
az cosmosdb sql role assignment create --resource-group $rg --account-name $cosmos --principal-id $hostPrincipal --scope /dbs/ai200/colls/chunks --role-definition-id 00000000-0000-0000-0000-000000000001 --output none
az cosmosdb sql role assignment create --resource-group $rg --account-name $cosmos --principal-id $hostPrincipal --scope /dbs/ai200/colls/leases --role-definition-id 00000000-0000-0000-0000-000000000002 --output none
$vaultId = az keyvault show --name $vault --query id --output tsv
az role assignment create --assignee-object-id $hostPrincipal --assignee-principal-type ServicePrincipal --role 'Key Vault Secrets User' --scope $vaultId --output none
$functionId = az functionapp show --resource-group $rg --name $functionName --query id --output tsv
az resource update --ids $functionId --set "properties.keyVaultReferenceIdentity=$hostId" --output none
$cosmosEndpoint = az cosmosdb show --resource-group $rg --name $cosmos --query documentEndpoint --output tsv
az functionapp config appsettings set --resource-group $rg --name $functionName --settings "CosmosConnection__accountEndpoint=$cosmosEndpoint" CosmosConnection__credential=managedidentity "CosmosConnection__clientId=$hostClient" "COSMOS_ENDPOINT=$cosmosEndpoint" "JOURNAL_ACCOUNT_URL=https://$storage.blob.core.windows.net" "AZURE_CLIENT_ID=$hostClient" "PG_CONNINFO=@Microsoft.KeyVault(SecretUri=https://$vault.vault.azure.net/secrets/ai200-pg-projector)" --output none
func azure functionapp publish $functionName
```

Cosmos role IDs above select Built-in Data Reader for source and Built-in Data Contributor for leases; they are **Cosmos data roles**, not Azure management RBAC. Confirm your source-read role includes the trigger's required metadata/query/change-feed operations in the current extension. The preexisting host Storage Blob Data Owner grant from L7 covers this lab's same-account journal; a separate journal account instead needs its own narrowly scoped Blob data role. The **setup developer** creating a Blob container also needs data access; management Contributor alone is insufficient.

Verify the Key Vault reference resolution under the selected UAMI; `AZURE_CLIENT_ID` alone does not choose the **platform's** reference identity, hence the separate resource property above. Confirm all private endpoints/firewall/DNS paths from the Function's hosting network. After the trigger is active, run [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s `reconcile` once using an authorized recovery environment to seed existing source state, then perform the failure/replay exercise. Existing items are not automatically a new-trigger bootstrap guarantee. Recovery uses its own developer/managed principal and needs source read, journal read/delete/write, and PostgreSQL grants; the hosted identity's roles do not transfer to your terminal.

**Controlled failure:** attempt to write/query an incompatible vector dimension in the disposable lab container and inspect the actual service behavior/error. Restore valid data. Do not assume every invalid vector is automatically indexed.

**Evidence:** item schema, point read, RU measurements, tenant-filtered nearest neighbors, source update/handler output, and lease/checkpoint explanation.

**Cleanup:** inspect/remove the lab account or containers, lease state, and associated function resources when finished. Also review [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation)'s journal blobs/storage, PostgreSQL projection/role, Key Vault secret, and study grants. Removing checkpoints while keeping a processor can cause reprocessing; do not delete recovery state until you have finished verifying recovery and stopped the lab processor.

**Read:** [D-COSMOS-PY](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python), [D-COST](https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes), [D-CONSISTENCY](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels), [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search), [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [D-PULL](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model).

<details>
<summary>Implementation W3: Cosmos SDK write, point read, filtered vector query, and RU accounting</summary>

### W3 - Cosmos SDK write, point read, filtered vector query, and RU accounting

![Cosmos DB access map: an item belongs to a container and a point read supplies both ID and partition key.](assets/diagrams/cosmos-model.svg)

![Paginated RU accounting: total the charges from every response page, rather than only the last page.](assets/diagrams/cosmos-ru.svg)

**Objectives:** D1-D3. **Use with:** L8.

**Prerequisites:** `azure-cosmos`, `azure-identity`; required `COSMOS_ENDPOINT`; database `ai200`; container `chunks` partitioned by `/tenantId` with the guide's three-dimensional cosine/flat vector policy and matching index policy. Principal needs native Cosmos data access. This writes synthetic items to that existing container.

This example compares two ways to retrieve data. A **point read** fetches one known item using its ID and partition-key value. A query finds items that meet conditions and can rank them by similarity. The partition key groups a tenant's items into a logical partition; the tenant filter keeps this example's search in the intended scope. In an application, derive that scope from trusted authorization, not an unchecked caller-supplied tenant.

An embedding is a list of numbers representing an item for similarity comparison. These three-number vectors are deliberately simple teaching data, not outputs from an AI model. The configured cosine distance measures their direction difference; smaller distances rank first here. **Request units (RUs)** express the service's resource charge for an operation, not a duration in milliseconds.

For Cosmos DB session consistency, **session context** includes tokens that track the progress a client has observed. The SDK manages session tokens for its client; if related requests move between clients or application instances, preserve the relevant context using the supported SDK mechanism when required for that consistency guarantee. A session token is not an authentication credential, a tenant permission, or a switch to globally latest reads. The short-lived client here is a bounded exercise lifetime, not a recommendation to create a new Cosmos client for every web request.

```python
from decimal import Decimal
import os
from azure.cosmos import CosmosClient
from azure.identity import DefaultAzureCredential

charges = []

def record_charge(headers, response):
    value = headers.get("x-ms-request-charge")
    if value is not None:
        charges.append(Decimal(value))

with DefaultAzureCredential() as credential:
    with CosmosClient(os.environ["COSMOS_ENDPOINT"], credential=credential) as client:
        container = client.get_database_client("ai200").get_container_client("chunks")
        for item_id, tenant, vector in [
            ("w3-a1", "tenant-a", [1.0, 0.0, 0.0]),
            ("w3-a2", "tenant-a", [0.8, 0.2, 0.0]),
            ("w3-b1", "tenant-b", [1.0, 0.0, 0.0]),
        ]:
            container.upsert_item({
                "id": item_id,
                "tenantId": tenant,
                "exercise": "w3",
                "text": "synthetic study chunk",
                "embedding": vector,
            })

        container.read_item(
            item="w3-a1", partition_key="tenant-a", response_hook=record_charge
        )
        if not charges:
            raise RuntimeError("No RU metadata observed; inspect SDK diagnostics.")
        print("Point-read response RUs:", sum(charges))
        charges.clear()

        rows = list(container.query_items(
            query=(
                "SELECT TOP 2 c.id, c.tenantId, "
                "VectorDistance(c.embedding, @v) AS distance "
                "FROM c WHERE c.tenantId = @t AND c.exercise = @exercise "
                "ORDER BY VectorDistance(c.embedding, @v)"
            ),
            parameters=[
                {"name": "@v", "value": [1.0, 0.0, 0.0]},
                {"name": "@t", "value": "tenant-a"},
                {"name": "@exercise", "value": "w3"},
            ],
            partition_key="tenant-a",
            response_hook=record_charge,
            populate_query_metrics=True,
        ))
        if not charges:
            raise RuntimeError("No query RU metadata observed; inspect SDK diagnostics.")
        assert [row["id"] for row in rows] == ["w3-a1", "w3-a2"]
        print("Query response RUs observed:", sum(charges))
```

**Expected:** only tenant-a items in the expected ranking and positive measured request charges. Do not hard-code an expected RU value: item size, indexing, consistency, query, and service behavior affect it. The hook accumulates charge headers exposed by the SDK for the operation; use service diagnostics for complete billing/retry analysis.

Follow the code in three passes. The loop writes or replaces the synthetic items (`upsert`). The point read fetches `w3-a1` directly. The query then limits candidates to this tenant and exercise before ordering the two matches by distance. Its assertion checks the IDs and ranking; the printed lines report charges, not the result rows. `w3-b1` has an equally close vector but must not appear because it belongs to another tenant.

`record_charge` is a callback: the SDK calls it with response metadata. `Decimal` keeps the supplied charge values as decimal numbers, and `charges.clear()` separates the point-read measurements from the query measurements.

`list(...)` forces iteration of this bounded teaching result. A production query can stream pages instead. Observe costs for every page rather than reading a last-response header once and assuming it is the entire logical query.

**Without notes:** add another authorized item, explain `upsert` versus create, and compare the point read with a query for the same ID. Do not use upsert as a concurrency-control mechanism: conditional ETag writes or suitable transactions address different requirements.

For the comparison, “both return the item” is only the starting observation. Explain how supplying its partition key and ID differs from searching. An **ETag** is a version marker that a conditional write can check to avoid overwriting a change made since you read the item.

**Sources:** [D-COSMOS-PY](https://learn.microsoft.com/en-us/azure/cosmos-db/nosql/quickstart-python), [D-COSMOS-API](https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python), [D-COSMOS-METRICS](https://learn.microsoft.com/en-us/azure/cosmos-db/query-metrics-performance-python), [D-COSMOS-VECTOR](https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search).

</details>

<details>
<summary>Implementation W12: Durable change projection, retry exhaustion, and reconciliation</summary>

### W12 - Durable change projection, retry exhaustion, and reconciliation

![A checkpoint can lag a committed effect, so journaled batches and version-aware replay serve different purposes.](assets/diagrams/changefeed-replay.svg)

**Objectives:** D4, I3, I4. **Use with:** L8. Here the downstream representation is a **shared PostgreSQL projection table**, not the Redis cache in case 3. The same source-version rule applies; a Redis implementation needs an atomic Lua/transactional comparison rather than separate GET/SET. Source items use `{id, tenantId, version, text, deleted}`. Versions are positive monotonic **application** integers per tenant/document, not `_ts` or arrival order. Never reuse a version for different content.

A **projection** is a derived copy shaped for a downstream use. Cosmos DB remains the authoritative source; PostgreSQL holds its latest known document state. Updates can arrive again or out of order, so each source document carries an application version that increases with each change for that tenant/document: this is the **monotonic per-document version** rule. Different documents can have the same version; a replay of one change keeps its original version. `_ts` is a service timestamp, not this application version contract.

This example uses three different records. The projection stores current derived state. A **pending-batch journal** stores a durable copy of work before applying it, so an operator can replay unfinished batches. The Cosmos lease/checkpoint tracks feed progress. These records solve different problems; none should be mistaken for the other two.

Retain explicit tombstones (`deleted=true`) in the source and projection. Latest-version change feed does not supply a general physical-delete log. Removing a tombstone prematurely can let a delayed older update resurrect data.

A **tombstone** is a retained record saying the document is deleted, with its version. Keeping version 3's deletion lets the projection reject a late version 2 update. Simply removing the row would remove that evidence too.

Use a source container whose items all follow this projection contract. The reconciliation command scans every item in `chunks`, not just those created for [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation); [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting)'s synthetic items do not include the required `version` field. Reusing an unchanged mixed exercise container can therefore fail validation. Follow L8's explicit fixture-preparation step **before** activating the trigger, or point the whole [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation) project at a separate disposable source account containing `ai200/chunks` and `ai200/leases`. `CosmosConnection__accountEndpoint` and `COSMOS_ENDPOINT` must identify the same chosen account. Do not invent versions for unrelated data or rerun [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting)'s versionless upserts against an active [W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation) source.

Setup, as the schema owner:

```sql
CREATE ROLE study_projector LOGIN;
CREATE TABLE study_projection (
    tenant_id text NOT NULL,
    document_id text NOT NULL,
    version bigint NOT NULL CHECK (version > 0),
    content text NOT NULL,
    deleted boolean NOT NULL,
    PRIMARY KEY (tenant_id, document_id)
);
GRANT SELECT, INSERT, UPDATE ON study_projection TO study_projector;
```

Set its password interactively with `\password study_projector`; grant database CONNECT/schema USAGE where required, and securely create `ai200-pg-projector` in Key Vault for the restricted verified-TLS connection string.

Create a **separate Blob container** `pending-batches` as the setup identity. Give the Function identity Storage Blob Data Contributor at that container, access to the source/leases, and access to the restricted projection connection secret. This journal is not the Cosmos lease container and is not public.

**Read `projection.py` by responsibility.** `fields` checks the source contract before database work. `UPSERT` inserts a missing projection or updates it only when the incoming version is newer. That comparison happens inside SQL, rather than as an unsafe separate read-then-write decision in Python. `project` also rejects the same version carrying different content, because that would make “latest version” ambiguous.

`handle_batch` saves the journal first, applies the batch, then removes the journal record. Its SHA-256 hash supplies a repeatable filename for the same serialized batch; `BlobJournal.save` checks an existing blob's content instead of overwriting it. If application fails after saving, the record remains available for recovery. This ordering does not make Blob Storage and PostgreSQL one atomic transaction.

**Complete file: `projection.py`**

```python
import hashlib
import json
import logging
import os


UPSERT = """
INSERT INTO study_projection
    (tenant_id, document_id, version, content, deleted)
VALUES (%s, %s, %s, %s, %s)
ON CONFLICT (tenant_id, document_id) DO UPDATE
SET version=excluded.version, content=excluded.content, deleted=excluded.deleted
WHERE study_projection.version < excluded.version
"""


def fields(document):
    tenant = document["tenantId"]
    identifier = document["id"]
    version = document["version"]
    deleted = document.get("deleted", False)
    content = document.get("text", "")
    if (
        not isinstance(tenant, str) or not tenant
        or not isinstance(identifier, str) or not identifier
        or type(version) is not int or not 0 < version <= 9_223_372_036_854_775_807
        or type(deleted) is not bool or not isinstance(content, str)
    ):
        raise ValueError("Invalid source projection contract")
    return tenant, identifier, version, "" if deleted else content, deleted


def project(connection, documents):
    with connection.transaction():
        for document in documents:
            values = fields(document)
            connection.execute(UPSERT, values)
            current = connection.execute(
                """SELECT version, content, deleted FROM study_projection
                   WHERE tenant_id=%s AND document_id=%s""",
                values[:2],
            ).fetchone()
            if current[0] == values[2] and tuple(current[1:]) != values[3:]:
                raise ValueError("Source version reused for different content")


def handle_batch(documents, journal, apply):
    body = json.dumps(documents, sort_keys=True, separators=(",", ":")).encode()
    name = hashlib.sha256(body).hexdigest() + ".json"
    journal.save(name, body)
    apply(documents)
    journal.remove(name)


class BlobJournal:
    def __init__(self, container):
        self.container = container

    def save(self, name, body):
        from azure.core.exceptions import ResourceExistsError
        try:
            self.container.upload_blob(name, body, overwrite=False)
        except ResourceExistsError:
            existing = self.container.download_blob(name).readall()
            if existing != body:
                raise ValueError("Journal content mismatch")

    def remove(self, name):
        from azure.core.exceptions import ResourceNotFoundError
        try:
            self.container.delete_blob(name)
        except ResourceNotFoundError:
            logging.info("Replay journal record already removed by another worker")

    def pending(self):
        for blob in self.container.list_blobs():
            yield blob.name

    def read(self, name):
        return json.loads(self.container.download_blob(name).readall())


def resources():
    import psycopg
    from azure.identity import DefaultAzureCredential
    from azure.storage.blob import ContainerClient
    from contextlib import ExitStack
    stack = ExitStack()
    try:
        credential = stack.enter_context(DefaultAzureCredential())
        container = stack.enter_context(ContainerClient(
            os.environ["JOURNAL_ACCOUNT_URL"], "pending-batches", credential
        ))
        connection = stack.enter_context(psycopg.connect(
            os.environ["PG_CONNINFO"], connect_timeout=5,
            options="-c statement_timeout=15000 -c lock_timeout=5000",
        ))
        return stack, BlobJournal(container), connection, credential
    except BaseException:
        stack.close()
        raise


def recover():
    stack, journal, connection, _ = resources()
    with stack:
        for name in journal.pending():
            project(connection, journal.read(name))
            journal.remove(name)
            logging.info("Recovered one pending batch")


def reconcile():
    from azure.cosmos import CosmosClient
    stack, journal, connection, credential = resources()
    with stack, CosmosClient(
        os.environ["COSMOS_ENDPOINT"], credential=credential
    ) as client:
        source = client.get_database_client("ai200").get_container_client("chunks")
        for page in source.query_items(
            query="SELECT * FROM c", enable_cross_partition_query=True
        ).by_page():
            handle_batch(list(page), journal, lambda rows: project(connection, rows))
            logging.info("Reconciled one source page")


if __name__ == "__main__":
    import argparse
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["recover", "reconcile"])
    args = parser.parse_args()
    {"recover": recover, "reconcile": reconcile}[args.action]()
```

**Complete file: `function_app.py`** (a separate project from [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership)):

`resources` opens the clients and database connection and arranges to close them together with `ExitStack`, including cleanup if setup fails. `recover` reads journaled batches; `reconcile` reads the current source afresh. The trigger below calls the same batch-handling path, with a fixed-delay retry policy for supported trigger retries rather than an unbounded retry loop.

```python
import json
import logging
import azure.functions as func
from projection import handle_batch, project, resources

app = func.FunctionApp()


@app.retry(strategy="fixed_delay", max_retry_count="3", delay_interval="00:00:02")
@app.cosmos_db_trigger(
    arg_name="documents", database_name="ai200", container_name="chunks",
    connection="CosmosConnection", lease_container_name="leases",
    create_lease_container_if_not_exists=False,
)
def changed(documents: func.DocumentList):
    rows = [json.loads(document.to_json()) for document in documents]
    stack, journal, connection, _ = resources()
    with stack:
        handle_batch(rows, journal, lambda batch: project(connection, batch))
    logging.info("Projected batch count=%s", len(rows))
```

`requirements.txt` contains `azure-functions`, `azure-identity`, `azure-cosmos`, `azure-storage-blob`, and `psycopg[binary]`; use compatible supported releases in your virtual environment. Reuse [W7](03-lab-workbook.md#w7-actual-python-functions-bindings-and-retry-ownership)'s complete `host.json`. Cloud/local settings are:

| Setting | Value |
|---|---|
| `CosmosConnection__accountEndpoint` | Source Cosmos account URL |
| `CosmosConnection__credential` | `managedidentity` in Azure; omit for documented local developer authentication |
| `CosmosConnection__clientId` | Selected user-assigned identity's client ID, if used |
| `COSMOS_ENDPOINT` | Same source account URL for SDK reconciliation |
| `JOURNAL_ACCOUNT_URL` | `https://YOUR_STORAGE.blob.core.windows.net` |
| `PG_CONNINFO` | Resolved Key Vault reference to restricted TLS connection string |
| `AZURE_CLIENT_ID` | Selected user-assigned identity's client ID for SDK credentials |

Set host storage separately using L7's recipe. The Cosmos identity needs source/change-feed read and **lease read/write coordination**, with precreated `leases` partitioned by `/id`; use a narrowly scoped custom Cosmos data role or deliberately reviewed lab grant. Azure management Contributor is not a substitute. SDK journal access and PostgreSQL grants are separate.

For a first source item, use this **data document** in the chosen source container's Data Explorer, not as Python or a deployment file:

```json
{
  "id": "w12-doc-1",
  "tenantId": "tenant-a",
  "version": 1,
  "text": "Synthetic projection example",
  "deleted": false
}
```

[W12](03-lab-workbook.md#w12-durable-change-projection-retry-exhaustion-and-reconciliation) projects text/state only; this document does not supply a vector for [W3](03-lab-workbook.md#w3-cosmos-sdk-write-point-read-filtered-vector-query-and-ru-accounting)'s search. Edit the same item to version 2 with changed text, then version 3 with `deleted: true`. Inspect the matching PostgreSQL row after each edit. To test a **stale replay**, call the imported `handle_batch` helper with a saved earlier document in a local harness or recovery script; do not lower the authoritative source item's version. The phrase “replay version 1” below means replay the earlier payload downstream, not publish a regressing source version. Keep the tombstone in the source so later reconciliation can still observe the deletion.

**Run the failure/recovery exercise:** insert version 1; update to version 2; replay version 1 with `handle_batch` and confirm version 2 survives. Write version 3 with `deleted=true`; replay version 2 and confirm it stays deleted. In a disposable environment, temporarily deny projection writes, send version 4, and observe bounded retries/failure diagnostics. Pending batch blobs remain when the journal succeeded but projection failed. Restore access and run `python .\projection.py recover` using an authorized recovery identity. Successful replay deletes the pending blob. Repeating recovery does not repeat the effect.

Read the evidence in pairs: inspect the projection's version/deleted fields and the corresponding pending journal records. An older replay leaving version 2 unchanged shows version protection. Version 3 remaining deleted shows tombstone protection. A pending blob during a failed projection shows recoverable work, not successful processing. A recovery log plus the updated row and removed blob demonstrates completion of that journaled batch.

**Important exhaustion boundary:** journal creation itself can fail, or the database connection can fail before the handler saves anything. A Function exception/retry count is **not** an infinite durable business queue; retries can be exhausted and counts are best-effort across instance failures. After repairing such an outage, run `python .\projection.py reconcile` to replay the authoritative current source, including retained tombstones. This full scan costs RUs: schedule it deliberately and monitor completion. It repairs a latest-state projection, not every intermediate historical event. If every historical operation matters, use a durable outbox/event-log contract instead. Alert on invocation errors, pending blob age/count, and failed reconciliation; assign a recovery owner.

Choose the command according to what survived. **Recovery** retries batches whose journal records exist; an empty journal cannot prove that every source change was processed. **Reconciliation** compares indirectly by reapplying current source pages through the version-aware write path, including changes that never reached the journal. It can restore current state, but it cannot reconstruct a sequence of intermediate changes that the source no longer retains.

**Without notes:** explain each crash boundary: before journaling, after journaling, after commit, and after journal removal but before the trigger checkpoint. Reconcile and trigger delivery may overlap safely because the version check is atomic. Run the recovery command with one operator at a time; a production journal scanner also needs explicit work ownership.

At each boundary, name what is durable and which mechanism can repeat the work. After database commit, replay should preserve the same state. Before journal creation, only a later source read may recover that missing work. This distinction is the reason for having both recovery and reconciliation rather than treating retries as the entire design.

**Sources:** [D-FEED](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor), [D-PULL](https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model), [I-FUNC-FEED](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger), [I-RETRIES](https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-error-pages), [I-JOURNAL](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blob-upload-python).

</details>

## L9 - PostgreSQL vector retrieval and query planning

[Back to labs](#lab-index)

![Index structures: compare exact search with an HNSW graph and IVFFlat lists before evaluating the actual query plan.](assets/diagrams/index-structures.svg)

**Covers:** D5-D10. **Cost:** local-first; Azure PostgreSQL compute/storage continue to cost money.

Build a PostgreSQL table of document chunks and use the **pgvector extension**, which adds vector types and similarity operators. First establish exact results, then compare indexes and connection reuse. **Exact** search checks all eligible candidates; **approximate nearest neighbor (ANN)** search trades some recall for a potentially faster search on suitable data. **Recall** measures how many true nearest results were found. HNSW uses a graph; IVFFlat searches selected groups of vectors.

1. Use an existing local PostgreSQL with pgvector, or a reviewed Azure Flexible Server. For a local-only disposable container, an example is:

```bash
read -r -s -p 'Choose a disposable local lab password: ' PGPASSWORD
printf '\n'
export PGPASSWORD
docker run --name ai200-pg-lab -d -e POSTGRES_PASSWORD="$PGPASSWORD" -p 127.0.0.1:5433:5432 pgvector/pgvector:pg16
```

```powershell
$env:PGPASSWORD = Read-Host 'Choose a disposable local lab password' -MaskInput
docker run --name ai200-pg-lab -d -e POSTGRES_PASSWORD=$env:PGPASSWORD -p 127.0.0.1:5433:5432 pgvector/pgvector:pg16
```

Bash uses a silent `read`; the PowerShell tab requires PowerShell 7's `-MaskInput`. Neither echoes the password while you enter it. Remove the disposable value with `unset PGPASSWORD` (Bash) or `Remove-Item Env:PGPASSWORD` (PowerShell) when finished. The image tag is a convenient lab example, not an immutable production pin. Confirm container readiness from logs before connecting.

Use a PostgreSQL client such as `psql` for SQL, not your ordinary shell prompt. For this local container, connect to host `localhost`, port `5433`, with the image's initial `postgres` user/database and the disposable password. The container listens internally on 5432; the port mapping exposes 5433 only on your computer. This is a local study setup, not an Azure TLS/authentication configuration. Keep the password disposable: silent entry does not hide it from all later process/container inspection.

2. Connect with a PostgreSQL client. On Azure, first allowlist `vector`; enable it in the target database. Create the chapter 3 table.
3. Insert this synthetic dataset:

```sql
INSERT INTO ai200_chunks (tenant_id, chunk_id, content, embedding) VALUES
('tenant-a', 'a1', 'alpha', '[1,0,0]'),
('tenant-a', 'a2', 'beta',  '[0.8,0.2,0]'),
('tenant-a', 'a3', 'gamma', '[0,1,0]'),
('tenant-b', 'b1', 'other tenant', '[1,0,0]');
```

4. Run the guide's filtered cosine-distance query. For `[1,0,0]`, a1 should be nearest, followed by a2, then a3; b1 must not appear.
5. Query through Python using `psycopg`, bound parameters, and the pgvector adapter if passing native vector arrays. Use TLS and supported authentication on Azure. Do not concatenate a tenant value into SQL.
6. Run `EXPLAIN (ANALYZE, BUFFERS)` on the safe SELECT. Create the HNSW index, run `ANALYZE ai200_chunks`, and inspect the plan again.
7. Expect the planner may still choose a sequential scan for four rows. That is not proof of a broken index. Study tuning using a representative, permitted dataset before claiming performance improvement.
8. Run **[W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments)'s full deterministic benchmark** in separate scratch databases for HNSW and IVFFlat. Record exact top-10 IDs, measured recall/latency, index build size/time, and actual ANN plans. Do not label a planner-selected exact scan an ANN measurement.
9. Make a very selective metadata filter. Inspect whether enough ANN candidates survive. Explain partial indexes, partitioning, supported iterative scans, and exact search as possible choices.
10. Create a bounded application pool and compare reuse with opening a new connection for every query. On Azure, inspect built-in PgBouncer availability for your tier before enabling it.
11. Follow [W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments)'s Azure configuration/SKU inspection, evidence-based compute/storage change, and repeat-load comparison. Check price and restart/storage-growth implications before executing a change. Study its version-qualified Azure `pg_diskann` comparison separately from ordinary local pgvector.

Use the guide's table definition before the insert block; allowlisting an Azure extension permits installation, while enabling it installs it in the chosen database. Keep setup SQL in the client and Python queries in the Python environment. **Bound parameters** pass values separately from SQL text, preventing a tenant value from becoming executable SQL.

`EXPLAIN` shows the planner's chosen access path; `ANALYZE` inside `EXPLAIN` actually executes the query, so use the safe SELECT specified here. `ANALYZE ai200_chunks` separately refreshes planner statistics. An index's **operator class** must match the distance operation: an L2 (Euclidean-distance) index is not the same as a cosine-distance index. A four-row sequential scan can be the sensible plan, not an error.

A **pool** reuses database connections and caps simultaneous demand; PgBouncer provides a separate pooling layer. Size connections across all processes/replicas, not only one Python object. A **SKU** is the selected service size/tier. Keep [W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments)'s measured index and sizing results distinct from this tiny ranking demonstration; neither toy data nor a requested index proves a cloud performance gain.

**Controlled failure:** use a cosine query against only an L2 vector index and inspect the plan; explain why operator-class compatibility matters. Do not force index use globally as a permanent fix.

**Evidence:** Python parameterized query, correct tenant ranking, before/after plans, index tradeoff, pooling observations, resource-sizing reasoning.

**Cleanup:** stop/remove only `ai200-pg-lab` when done, remove the disposable environment value, and review any Azure server/storage charges. Close clients/pools and review the separate [W14](03-lab-workbook.md#w14-reproducible-vector-recall-latency-and-plan-experiments) scratch databases and any deliberately created volumes. Keep the server only if L4/L8 still need it; do not drop another lab's worker/projection data by accident.

**Read:** [D-PG-PATH](https://learn.microsoft.com/en-us/training/paths/develop-ai-solutions-azure-database-postgresql/), [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer).

<details>
<summary>Implementation W4: PostgreSQL parameterized retrieval and bounded pooling</summary>

### W4 - PostgreSQL parameterized retrieval and bounded pooling

![SQL parameter boundary: the driver keeps bound values separate from the query structure; retain the tenant filter.](assets/diagrams/py-binding.svg)

**Objectives:** D5-D10. **Use with:** L9.

**Prerequisites:** `psycopg[binary,pool]`, `pgvector`, `numpy`; the L9 table/data and enabled `vector` extension. Supply a secure `PG_CONNINFO` using lab credentials or a correctly refreshed authentication integration. On Azure require verified TLS (for example `sslmode=verify-full` with the appropriate trusted root configuration). For the local-only container, use its localhost endpoint and local settings instead.

PostgreSQL stores the chunks in table rows; pgvector adds vector storage and similarity operators. This query asks for the three nearest chunks belonging to tenant-a. Psycopg is the Python database driver. Its **connection pool** keeps a limited set of database sessions ready to borrow, instead of opening a new session for every request. Verified TLS encrypts the connection and verifies the server's identity.

```python
import os
import numpy as np
from pgvector.psycopg import register_vector
from psycopg_pool import ConnectionPool

def configure_connection(connection):
    register_vector(connection)
    connection.commit()

with ConnectionPool(
    conninfo=os.environ["PG_CONNINFO"],
    min_size=1,
    max_size=4,
    timeout=5,
    configure=configure_connection,
) as pool:
    pool.wait(timeout=10)
    with pool.connection() as connection:
        rows = connection.execute(
            """
            SELECT chunk_id, embedding <=> %s AS distance
            FROM ai200_chunks
            WHERE tenant_id = %s
            ORDER BY embedding <=> %s
            LIMIT %s
            """,
            (
                np.array([1.0, 0.0, 0.0], dtype=np.float32),
                "tenant-a",
                np.array([1.0, 0.0, 0.0], dtype=np.float32),
                3,
            ),
        ).fetchall()
        assert [row[0] for row in rows] == ["a1", "a2", "a3"]
```

**Reasoning:** the configure callback registers the vector adapter for each newly created pooled connection and leaves it out of an open transaction. `%s` binds values; it is not Python string interpolation. The context returns the connection and commits/rolls back the transaction appropriately.

The vector adapter teaches the driver how to send NumPy vectors to PostgreSQL. In the SQL, `<=>` computes cosine distance, the tenant condition limits eligible rows, and `LIMIT` bounds the result count. The tuple after the SQL supplies the four `%s` values in order. Keeping values separate from SQL structure prevents those values from becoming executable SQL; it does not replace authorization.

A **transaction** groups database work into a unit that commits on success or rolls back on failure. Here, the inner `with` borrows a connection and gives it back after its transaction finishes; the outer `with` closes the pool when the exercise ends. `pool.wait` checks that the initial pool connections become ready rather than leaving that discovery to the first query.

A database connection also has **session context**, meaning settings and state associated with that connection. A later borrower may use the same connection, so do not assume it is a new session or leave request-specific session settings behind. The transaction-local setting in this example's checkpoint has a deliberately shorter lifetime. This database-session meaning is distinct from a Cosmos consistency token or a Service Bus message session.

`max_size=4` is per pool/process, not a global database limit. If a deployment can run 8 processes with one such pool each, budget up to 32 connections before other users, overlapping revisions, background jobs, and headroom.

**Expected:** the L9 ordering, no tenant-b result, and reusable bounded connections. To compare plans use the matching cosine HNSW index, but expect a tiny table may legitimately scan.

The script prints no success message: completing without an assertion error confirms the expected IDs for the L9 fixture. An index is an additional structure that can help find rows; HNSW is a graph-based approximate vector index. A **query plan** describes how PostgreSQL chooses to retrieve the rows. Reading every row in a tiny table can be cheaper than using an index.

**Without notes:** write a query returning content as well, then run `EXPLAIN (ANALYZE, BUFFERS)` on a safe equivalent SELECT. Explain when `SET LOCAL hnsw.ef_search = ...` applies and why a transaction-local setting does not configure every future pooled request.

`EXPLAIN ANALYZE` executes the statement and reports what happened; `BUFFERS` adds information about database pages accessed. `hnsw.ef_search` controls search effort. The checkpoint asks you to connect a setting's lifetime to the transaction, rather than assuming a borrowed connection permanently changes the whole pool.

**Sources:** [D-PSYCOPG](https://www.psycopg.org/psycopg3/docs/advanced/pool.html), [D-PGVECTOR](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector), [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer).

</details>

<details>
<summary>Implementation W14: Reproducible vector recall, latency, and plan experiments</summary>

### W14 - Reproducible vector recall, latency, and plan experiments

![Exact, HNSW, and IVFFlat searches have different build, search-effort, and candidate-filter behavior.](assets/diagrams/index-structures.svg)

**Objectives:** D6-D9. **Use with:** L9. Four vectors teach ranking, not tuning. This experiment builds **12,000 deterministic synthetic 32-dimensional vectors**, a 1%-selective tenant, and 30 held-out query vectors. It measures exact versus ANN top-10 overlap and p50/p95 client-observed SELECT latency on the **same authorized scope**. Synthetic geometry is not evidence of semantic relevance.

An **exact** search establishes the nearest results for comparison. An **approximate nearest neighbor (ANN)** index searches a candidate set to reduce work, potentially missing some exact matches. **Recall at 10** measures how many of the exact top ten it retrieves. **Latency** measures elapsed time: p50 is the middle observed duration and p95 is the nearest-rank 95th-percentile duration here. With only 30 queries, these are small-experiment summaries, not production service-level guarantees.

The “rare” tenant owns 1% of rows; the filter therefore keeps only a small fraction of the full dataset. This tests whether vector candidates still produce enough authorized results after filtering. Held-out queries are generated separately from the stored vectors. A fixed random seed makes the data generation repeatable, not the timings.

Use a **dedicated scratch database** containing no `ai200_bench` objects. Install `psycopg[binary]`, `pgvector`, and `numpy` in an exercise environment. Enable `vector` as a setup identity first. Set `PG_CONNINFO`; require verified TLS for Azure. This file refuses existing benchmark objects instead of dropping anyone's data.

**Follow the measurement sequence:** create and load the table; collect exact top-ten IDs separately for each tenant; build one ANN index; then measure each search-effort setting against those same queries and tenant-specific baselines. HNSW uses a graph of neighboring vectors; IVFFlat groups vectors into lists and searches selected lists. More search effort can improve recall but also adds work, so the experiment records both quality and time rather than assuming either wins.

`measure` times the client-side SELECT through fetching all its rows, including communication overhead. `report` summarizes those durations and average recall. Transaction-local settings apply only to that measurement group. The JSON query plan check refuses to call a result an ANN timing unless the named ANN index appears in the plan.

**Complete file: `vector_benchmark.py`**

```python
import argparse
import json
import math
import os
import time
import numpy as np
import psycopg
from pgvector.psycopg import register_vector


def percentile(values, proportion):
    return sorted(values)[math.ceil(len(values) * proportion) - 1]


def measure(connection, query, tenant):
    started = time.perf_counter()
    rows = connection.execute(
        """SELECT id FROM ai200_bench WHERE tenant_id=%s
           ORDER BY embedding <=> %s LIMIT 10""",
        (tenant, query),
    ).fetchall()
    return [row[0] for row in rows], (time.perf_counter() - started) * 1000


def report(name, latencies, recalls):
    print(json.dumps({
        "variant": name, "queries": len(latencies),
        "p50_ms": round(percentile(latencies, .50), 3),
        "p95_ms": round(percentile(latencies, .95), 3),
        "mean_recall_at_10": round(sum(recalls) / len(recalls), 4),
    }))


def run(connection, index):
    register_vector(connection)
    generator = np.random.default_rng(200)
    vectors = generator.normal(size=(12000, 32)).astype(np.float32)
    vectors /= np.linalg.norm(vectors, axis=1, keepdims=True)
    queries = generator.normal(size=(30, 32)).astype(np.float32)
    queries /= np.linalg.norm(queries, axis=1, keepdims=True)
    connection.execute("""
        CREATE TABLE ai200_bench (
            id integer PRIMARY KEY, tenant_id text NOT NULL,
            embedding vector(32) NOT NULL
        )
    """)
    with connection.cursor() as cursor:
        with cursor.copy("COPY ai200_bench (id, tenant_id, embedding) FROM STDIN") as copy:
            for number, vector in enumerate(vectors):
                copy.write_row((number, "rare" if number % 100 == 0 else "common", vector))
    connection.execute("ANALYZE ai200_bench")
    baselines = {}
    for tenant in ("common", "rare"):
        ids, times = [], []
        with connection.transaction():
            connection.execute("SET LOCAL enable_indexscan=off")
            connection.execute("SET LOCAL enable_bitmapscan=off")
            measure(connection, queries[0], tenant)
            for query in queries:
                result, elapsed = measure(connection, query, tenant)
                ids.append(set(result))
                times.append(elapsed)
            print(json.dumps({"exact_scope": tenant,
                              "top10_ids": [sorted(result) for result in ids]}))
        baselines[tenant] = ids
        report("exact/" + tenant, times, [1.0] * len(times))
    started = time.perf_counter()
    if index == "hnsw":
        connection.execute("""
            CREATE INDEX ai200_bench_ann ON ai200_bench USING hnsw
            (embedding vector_cosine_ops) WITH (m=16, ef_construction=64)
        """)
        setting, efforts = "hnsw.ef_search", (40, 100, 400)
    else:
        connection.execute("""
            CREATE INDEX ai200_bench_ann ON ai200_bench USING ivfflat
            (embedding vector_cosine_ops) WITH (lists=100)
        """)
        setting, efforts = "ivfflat.probes", (1, 10, 50)
    print(json.dumps({"index": index,
                      "build_seconds": round(time.perf_counter() - started, 3)}))
    connection.execute("ANALYZE ai200_bench")
    print("index_bytes", connection.execute(
        "SELECT pg_relation_size('ai200_bench_ann')"
    ).fetchone()[0])
    for effort in efforts:
        for tenant in ("common", "rare"):
            times, recalls = [], []
            with connection.transaction():
                connection.execute(
                    "SELECT set_config(%s,%s,true)", (setting, str(effort))
                )
                plan = connection.execute(
                    """EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
                       SELECT id FROM ai200_bench WHERE tenant_id=%s
                       ORDER BY embedding <=> %s LIMIT 10""",
                    (tenant, queries[0]),
                ).fetchone()[0]
                plan_text = json.dumps(plan)
                print(json.dumps({"variant": f"{index}/{effort}/{tenant}",
                                  "plan": plan}))
                if "ai200_bench_ann" not in plan_text:
                    raise RuntimeError(
                        "Planner did not use ANN; do not label this an ANN benchmark"
                    )
                measure(connection, queries[0], tenant)
                for position, query in enumerate(queries):
                    result, elapsed = measure(connection, query, tenant)
                    truth = baselines[tenant][position]
                    times.append(elapsed)
                    recalls.append(len(truth.intersection(result)) / len(truth))
            report(f"{index}/{effort}/{tenant}", times, recalls)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("index", choices=["hnsw", "ivfflat"])
    args = parser.parse_args()
    with psycopg.connect(os.environ["PG_CONNINFO"], autocommit=True) as connection:
        print("server", connection.execute("SHOW server_version").fetchone()[0])
        print("vector", connection.execute(
            "SELECT extversion FROM pg_extension WHERE extname='vector'"
        ).fetchone()[0])
        run(connection, args.index)
```

Run `python .\vector_benchmark.py hnsw`, saving output to your own evidence file. Use a **different empty scratch database** for `ivfflat`, with the same server configuration. The tool deliberately never performs cleanup; inspect and remove only the scratch database/objects you created when finished. Do not run EXPLAIN ANALYZE on a destructive statement.

**Interpret the output, not an invented speedup:** recall is `|ANN IDs intersect exact IDs| / |exact IDs|`. An underfilled top-10 is penalized. Baselines never use ANN because there is no ANN index yet and scans are explicitly local to the transaction. An ANN plan is checked; if PostgreSQL prefers a sequential scan, inspect that cost decision instead of publishing mislabeled ANN timing. `SET LOCAL enable_seqscan=off` may be used for a **separate diagnostic**, never as a hidden benchmark/production default. The script warms each variant with its first query. Cache state still changes with sequence and index building: repeat exact queries after indexing, alternate variant order, run several trials, and report warm/cold conditions and concurrency before claiming a fair speedup. Keep recall and latency evidence separate.

For example, finding eight of ten exact IDs gives recall 0.8, whether the ANN query returns eight rows or ten rows with two other IDs. A lower `p95_ms` is not automatically a better choice if recall falls below the application's need. `build_seconds` and `index_bytes` describe index creation time and storage, not query latency. The recorded server and extension versions help explain differences between runs.

Read these **schematic plan fragments** (no measured durations or claimed speedup):

Read each arrow as data flowing from the operation on the right toward the result on the left. A sequential scan reads table rows, Sort arranges qualifying rows by distance, and Limit returns at most ten. An index scan obtains distance-ordered candidates from the index, but the tenant filter may still remove candidates.

```text
Exact: Limit -> Sort (top-N heapsort) -> Seq Scan on ai200_bench
       Filter: tenant_id = 'rare'
ANN:   Limit -> Index Scan using ai200_bench_ann
       Order By: embedding <=> query_vector
       Filter: tenant_id = 'rare'
       Rows Removed by Filter: ...
```

The ANN index supplies distance ordering; the residual filter can discard most candidates. `actual rows < 10` plus surviving exact matches is recall evidence, not proof that the tenant has only those rows. `Buffers: shared hit` versus `read` and I/O timing (when enabled) distinguish cache from storage pressure. A Sort/Seq Scan alone does not prove a defect: small/selective workloads, incompatible operator classes, or cost estimates may justify it. Check estimates versus actual rows, `ANALYZE`, worker launch counts for parallel plans, and the query's trusted tenant scope.

**Controlled extensions:** compare a rare-tenant partial HNSW index with a matching predicate; evaluate partitioning; on pgvector **0.8+** try supported `hnsw.iterative_scan`/`ivfflat.iterative_scan` modes and version-specific scan budgets, then remeasure. Strict and relaxed ordering differ; do not claim strict global exactness from an ANN result. Keep the access filter throughout. For a realistic model, rerun with representative permitted dimensions/data and held-out relevance judgments.

A **partial index** contains only rows matching its condition; partitioning divides table data into separate parts. Both change which data an index searches and must fit the actual query. Iterative scanning can search for additional candidates when filtering leaves too few results, within supported version-specific limits. These are controlled follow-ups: change one factor, keep the same authorized baseline, and explain the recall/latency trade-off you observe.

**Azure resource exercise:** first record `az postgres flexible-server show --resource-group $rg --name $pg --output json` and `az postgres flexible-server list-skus --location $location --output table`. Inspect CPU/memory, storage used/IOPS/throughput and active connections over the **same load interval** in Azure Monitor; use `SHOW max_connections`, `SHOW work_mem`, `SHOW shared_buffers`, and `SELECT count(*) FROM pg_stat_activity` as SQL evidence. High CPU with low reads suggests different action from repeated buffer reads at the I/O ceiling. Index size and heap size both matter; float32 values alone are not RAM sizing.

After checking regional SKU availability, storage rules, and price, a learner-approved change uses `az postgres flexible-server update --resource-group $rg --name $pg --sku-name $reviewedSku --tier GeneralPurpose`. Storage growth uses `--storage-size $reviewedGiB`; verify allowed growth increments and that **shrinking may not be supported** before executing. Compute changes can restart/disrupt the service. Record before/after configuration, repeat the same workload, and justify the change with measurements, not merely a lower single-query time. Recalculate pool budget for peak processes and rollout overlap; leave operational headroom.

Keep resource diagnosis separate from index diagnosis. **IOPS** counts storage input/output operations per second; throughput measures bytes moved per second. A SKU identifies a compute size, while active connections and memory settings describe other limits on concurrent work. Evidence from the same load interval helps distinguish insufficient compute, storage pressure, and too many simultaneous connections. Increasing one resource does not necessarily fix pressure on another.

**Azure-only DiskANN comparison:** allowlist `vector` and `pg_diskann` on a supporting Flexible Server, then `CREATE EXTENSION IF NOT EXISTS pg_diskann` after enabling `vector`. In another scratch dataset create `USING diskann (embedding vector_cosine_ops)` and retain `ORDER BY embedding <=> query LIMIT 10`. Inspect `pg_extension.extversion` first. Compare query-time `diskann.l_value_is` with HNSW/IVFFlat using the same exact baseline and filters; build `max_neighbors`/`l_value_ib` trade quality for build/index resources. Iterative search and product quantization are version/capability-sensitive; product quantization is Preview in the linked documentation. Relaxed-order search may require explicit reranking for ordered results. The local pgvector Docker image does **not** imply `pg_diskann` is installed or supported.

DiskANN is another approximate vector-search approach, with its own extension and tuning controls. **Vector quantization** represents vectors with more compact approximations, trading some numerical detail for lower storage or memory needs. **Product quantization** does this by encoding groups of vector components with compact codes. Measure the effect on recall rather than assuming compression preserves every nearest neighbor. **Reranking** recalculates and sorts candidate scores when the search's output order does not meet the result contract; it cannot recover a relevant item that never entered the candidate set. Treat this as a separate supported-platform experiment, not an extra mode of the Python script above. To complete the checkpoint, explain your measured trade-off, show that the access filter remained intact, and state what the synthetic workload cannot prove.

**Sources:** [D-PG-TUNE](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector), [D-PG-UPSTREAM](https://github.com/pgvector/pgvector), [D-PG-DISKANN](https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann), [D-PG-CLI](https://learn.microsoft.com/en-us/cli/azure/postgres/flexible-server?view=azure-cli-latest), [D-POOL](https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer).

</details>

## L10 - Redis caching, invalidation, and vector search

[Back to labs](#lab-index)

![Cache invalidation race: reproduce a stale cache refill after the authoritative source has already changed.](assets/diagrams/cache-race.svg)

**Covers:** D11, D12. **Cost:** local Redis Stack first; provision Managed Redis only after reviewing price and module/tier support.

Build a short-lived Redis **cache**, then a separate tiny vector-search index in the same disposable local instance. A cache holds a reusable copy; the source database remains authoritative. **Cache-aside** checks the cache first, reads the source on a miss, then caches that result. **Invalidation** removes an outdated copy after a source change. RediSearch adds indexing/query commands beyond basic Redis key/value operations.

1. For a local disposable exercise with RediSearch, use an appropriate Redis Stack image:

```bash
docker run --name ai200-redis-lab -d -p 127.0.0.1:6380:6379 redis/redis-stack-server:latest
docker exec ai200-redis-lab redis-cli PING
```

```powershell
docker run --name ai200-redis-lab -d -p 127.0.0.1:6380:6379 redis/redis-stack-server:latest
docker exec ai200-redis-lab redis-cli PING
```

`latest` is a convenience for this local exercise. Record the version and do not use a mutable tag for a reproducibility requirement. Bind only to localhost; this local instance is not configured as a production service.

`PING` should return `PONG`: that checks the Redis connection, not the search module or your cache logic. In step 2, send `SET`, `GET`, and `TTL` through this named container's `redis-cli` (using the `docker exec` pattern above), not directly to the shell. `EX 60` gives the key a 60-second lifetime. `TTL` reports remaining seconds; `-2` means the key is absent and `-1` means it has no expiry.

2. Use `SET ai200:tenant-a:demo value EX 60`, `GET`, and `TTL`. Observe expiry. Implement cache-aside for a synthetic in-memory/local database record.
3. Change the source record. Demonstrate stale cache output, then invalidate after commit and repeat. Reproduce [W5](03-lab-workbook.md#w5-reproduce-cache-invalidations-concurrency-trap-locally)'s concurrent stale-repopulation interleaving: the sequential improvement is not proof of strict freshness.
4. Create a tiny vector index from inside this named local container:

[W5](03-lab-workbook.md#w5-reproduce-cache-invalidations-concurrency-trap-locally) supplies the cache-aside and concurrent-update example. Follow the source value and cached value separately: a reader can fetch the old source value before a writer commits, then refill the cache with that old value after invalidation. The sequential test alone cannot reveal this race.

```bash
docker exec ai200-redis-lab redis-cli FT.CREATE ai200-idx ON HASH PREFIX 1 ai200:vec: SCHEMA tenant TAG embedding VECTOR FLAT 6 TYPE FLOAT32 DIM 3 DISTANCE_METRIC COSINE
```

```powershell
docker exec ai200-redis-lab redis-cli FT.CREATE ai200-idx ON HASH PREFIX 1 ai200:vec: SCHEMA tenant TAG embedding VECTOR FLAT 6 TYPE FLOAT32 DIM 3 DISTANCE_METRIC COSINE
```

5. Use binary-safe Python storage/query code against the local endpoint. Install the `redis` package in your exercise virtual environment and run the complete block as a Python file. Keep the named container running:

```python
from array import array
import redis
from redis.commands.search.query import Query

def vector_bytes(values):
    return array("f", values).tobytes()

with redis.Redis(host="localhost", port=6380, decode_responses=False) as cache:
    cache.hset(
        "ai200:vec:1",
        mapping={"tenant": "a", "embedding": vector_bytes([1, 0, 0])},
    )
    cache.hset(
        "ai200:vec:2",
        mapping={"tenant": "b", "embedding": vector_bytes([1, 0, 0])},
    )
    query = (
        Query("(@tenant:{a})=>[KNN 1 @embedding $v AS distance]")
        .sort_by("distance")
        .return_fields("tenant", "distance")
        .dialect(2)
    )
    result = cache.ft("ai200-idx").search(
        query, query_params={"v": vector_bytes([1, 0, 0])}
    )
    assert result.total == 1
    assert result.docs[0].id == "ai200:vec:1"
```

This assumes the usual platform where `array('f')` is four-byte float; confirm `array('f').itemsize == 4`. The fixed tenant filter is teaching syntax; production must use trusted authorization context and safe filter construction.

The index covers hashes whose keys begin `ai200:vec:`. `tenant` is a filterable TAG field; `embedding` is a three-dimensional FLOAT32 vector. **KNN** asks for the k nearest neighbors; here k is 1, using cosine distance within tenant a. Binary-safe handling preserves the vector bytes instead of decoding them as text. Successful execution has no required printed output: the assertions verify exactly the tenant-a result. The tenant-b item is equally close but must be excluded.

6. Explain what changes for an HNSW index, model-dimension changes, or JSON storage. Compare exact versus approximate retrieval.
7. For Azure validation, create a **Managed Redis** instance with RediSearch enabled at creation, a supported tier, and supported clustering policy. Follow [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started) for TLS/Entra connection and Redis user authorization.
8. Repeat text operations first, then adapt vector operations with binary-safe handling. Include vector/index overhead in memory planning.

**Controlled failure:** use a query buffer with the wrong dimension, observe the error, and correct it. Do not catch the error and return an empty successful result.

**Evidence:** TTL expiry, invalidation result, index schema, filtered KNN result, and Azure-specific prerequisites.

**Cleanup:** stop/remove only the named local Redis container; review/remove any dedicated Managed Redis instance.

**Read:** [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started), [D-REDIS-VECTOR](https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity), [D-REDIS-MEMORY](https://learn.microsoft.com/en-us/azure/redis/tutorial-agent-memory).

<details>
<summary>Implementation W5: Reproduce cache invalidation's concurrency trap locally</summary>

### W5 - Reproduce cache invalidation's concurrency trap locally

![Concurrency timeline: a late reader can repopulate stale data after a writer commits and invalidates the cache.](assets/diagrams/cache-race.svg)

**Objective:** D11. **Use with:** L10. **Prerequisites:** Python standard library only.

This deterministic interleaving models a cache race without requiring threads or Redis. It is not a Redis API emulator.

A **cache** holds a reusable copy so a reader can avoid fetching the source again. **Invalidation** removes that copy after a source change. A race occurs when the outcome depends on the ordering of overlapping work. The statements below deliberately arrange that ordering: imagine a reader pausing after it copies the old source, while a writer saves the new source.

```python
source = {"version": 1, "value": "old"}
cache = {}

reader_snapshot = dict(source)
source.update(version=2, value="new")
cache.pop("document", None)
cache["document"] = reader_snapshot["value"]
assert cache["document"] == "old"
assert source["value"] == "new"

versioned_cache = {
    ("document", 1): "old",
    ("document", 2): "new",
}
current_version = source["version"]
assert versioned_cache[("document", current_version)] == "new"
```

**What happened:** reader reads old -> writer commits new and invalidates -> reader fills old. TTL can bound the residence of this stale value but cannot prevent the interleaving.

`reader_snapshot` stays old even after `source` changes. Removing the cache entry cannot erase the reader's already-held copy, so its later cache fill restores stale data. **Time to live (TTL)** is the expiry period for a cached entry. Expiry can remove the stale entry later; it cannot make the reader's earlier snapshot current.

The second part only illustrates versioned lookup **when the caller obtains an authoritative current version**. A stale cached version pointer can reintroduce the problem. For strict latest-after-commit reads, consider bypassing the cache or a genuinely coordinated source/version design; do not claim that adding a version string automatically solves distributed consistency.

**Redis follow-up:** observe TTL -1/-2, repeat `SET` with/without expiry, compare expiry to memory-pressure eviction, and add an isolation/version prefix to cache keys. Do not treat temporary Redis failure as proof that the underlying source has no record.

The script succeeds silently when both the stale-cache assertions and the current-version lookup assertion pass. That is evidence of the modeled race, not a failed exercise. In Redis, TTL `-1` means an existing key has no expiry and `-2` means the key does not exist. Expiry follows time; eviction removes entries under the configured memory policy. Include the authorized tenant in an isolation prefix so different tenants do not share the same logical cache entry.

**Without notes:** identify every possible point at which the reader/writer ordering changes the result. State whether the requested freshness is strict or eventual before proposing a repair.

Ask whether a read must see the latest committed change immediately (**strict** here), or whether temporary staleness is acceptable (**eventual**). Those are different requirements, so a shorter TTL is not automatically a correct answer.

**Sources:** [D-REDIS-TTL](https://redis.io/docs/latest/commands/ttl/), [D-REDIS-SET](https://redis.io/docs/latest/commands/set/), [D-REDIS-PY](https://learn.microsoft.com/en-us/azure/redis/python-get-started).

</details>

## L11 - Tracing and KQL investigation

[Back to labs](#lab-index)

![Trace tree: preserve producer and consumer parentage as well as exporting telemetry from both services.](assets/diagrams/trace-tree.svg)

**Covers:** S3, S4. **Cost:** local traces first; Azure ingestion/retention can incur charges.

Follow one request across services instead of searching unrelated log lines. OpenTelemetry collects **spans**, timed units of work such as an HTTP request or vector query. Related spans form a **trace**. **Propagation** sends trace context to the next service so its span joins the same operation; an **exporter** sends recorded telemetry to a destination such as Azure Monitor. Logging the same document ID is useful, but does not by itself link spans.

1. Add supported OpenTelemetry instrumentation/export to your API and one downstream caller/worker. Use chapter 5's documented Azure Monitor setup or the current Microsoft-recommended alternative; do not enable two equivalent exporters.
2. Configure an Application Insights resource/workspace and the application's connection setting. Initialize instrumentation once.
3. Add a custom retrieval span and a non-sensitive store-name attribute. Propagate context over the HTTP/message hop.
4. Make a successful request and an intentionally failed downstream request. Locate both in telemetry and inspect parent/child relationships.
5. Run the guide's failed-request, p95, failure-rate, and dependency-correlation KQL queries in the correct query context.
6. Practice KQL aggregation independently with this complete synthetic dataset query:

Start with [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates)'s local propagation example, then configure the Azure destination when you are ready to validate cloud telemetry. Run **KQL** (Kusto Query Language) in Application Insights Logs or workspace Logs, not in your terminal. Use queries matching that context's table/column names; the guide distinguishes the schemas. The synthetic `datatable` below defines its own rows, so it tests query reasoning without requiring application telemetry to arrive.

```kusto
datatable(DurationMs:real, Success:bool, OperationId:string)
[
    100.0, true, "op1",
    200.0, true, "op2",
    900.0, false, "op3",
    300.0, true, "op4"
]
| summarize Requests=count(), Failures=countif(Success == false),
            AverageMs=avg(DurationMs)
| extend FailureRatePct=100.0 * Failures / Requests
```

Expected: **4 requests, 1 failure, 375 ms average, 25% failure rate**.

For real telemetry, select the right resource and time range before concluding data is missing. **p95** is the duration at or below which 95% of observed requests fall, not the average. A **join** combines matching rows; one request with several dependencies can produce several joined rows. **Sampling** retains only some telemetry, so raw row counts may not equal original traffic. Attributes should describe safe operational context, not secrets or document text.

7. Explain why counting joined dependency rows can overcount requests, and why sampled rows are not always source request totals.
8. Use one trace to identify whether observed latency sits in the API, queue delay, connection acquisition, vector query, or another dependency.
9. Run [W10](03-lab-workbook.md#w10-real-local-trace-propagation-and-kql-metric-aggregates)'s weighted metric exercise. Inspect AppMetrics/AzureMetrics only where the relevant collection/export is configured; explain why request logs are not a substitute for every platform metric.

**Controlled failure:** omit propagation on the disposable worker and observe fragmented traces. Restore propagation; do not claim a business ID alone restores span parentage.

**Evidence:** one correlated operation, one diagnosed failed dependency, correct KQL result, and explanation of missing/sampled telemetry.

**Cleanup:** stop local processes/exporters and review study telemetry resources, retention, and charges.

**Read:** [S-OTEL](https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python), [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python), [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators), [S-SCHEMA](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests).

<details>
<summary>Implementation W10: Real local trace propagation and KQL metric aggregates</summary>

### W10 - Real local trace propagation and KQL metric aggregates

**Objectives:** S3, S4. **Use with:** L11.

#### Producer and consumer spans without Azure

![Trace parentage: different spans share a trace ID, and producer context supplies the consumer's parent.](assets/diagrams/trace-tree.svg)

**Prerequisites:** `opentelemetry-api`, `opentelemetry-sdk`. This script deliberately uses a console exporter instead of Azure. Run it as a new process to avoid registering a second global provider.

A **trace** connects related work into one journey; a **span** records one operation within it. The producer's `publish` span and consumer's `process` span should belong to the same trace, even though they are separate operations. **Propagation** carries the identifying context from the sender to the receiver. This local example uses a dictionary as the carrier instead of a real message.

```python
from opentelemetry import propagate, trace
from opentelemetry.context import Context
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import ConsoleSpanExporter, SimpleSpanProcessor
from opentelemetry.trace import SpanKind, Status, StatusCode

provider = TracerProvider(resource=Resource.create({"service.name": "ai200-local"}))
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("ai200.worked-example")

carrier = {}
with tracer.start_as_current_span("publish", kind=SpanKind.PRODUCER) as producer:
    producer_context = producer.get_span_context()
    propagate.inject(carrier)

received_context = propagate.extract(carrier, context=Context())
with tracer.start_as_current_span(
    "process", context=received_context, kind=SpanKind.CONSUMER
) as consumer:
    assert consumer.get_span_context().trace_id == producer_context.trace_id
    assert consumer.parent.span_id == producer_context.span_id
    try:
        raise ValueError("Synthetic study failure")
    except ValueError as error:
        consumer.record_exception(error)
        consumer.set_status(Status(StatusCode.ERROR, "Synthetic study failure"))

provider.shutdown()
```

**Expected:** producer/consumer spans share a trace ID, the consumer's parent is the producer, and the consumer records an ERROR/event. The deliberate exception is handled here only to demonstrate telemetry recording; business processing must not silently report successful work afterward.

`inject` writes the active producer context into `carrier`. `extract` reads it into a fresh context, which becomes the parent context for the consumer span. In the console output, compare trace IDs for equality and the consumer's parent ID with the producer's span ID; the spans' own IDs should differ. Recording the exception adds diagnostic information, while setting ERROR marks the operation's status. Neither action retries or repairs the work.

In real Service Bus integration, safely normalize message application-property keys/values into the text carrier expected by the propagator. Prefer supported instrumentation rather than double-instrumenting an already instrumented send/receive. Baggage is not a place for secrets or an authorization source.

The SDK/provider/exporter makes real spans; importing only the API and creating a no-op tracer is not an export pipeline. The Azure distro configures its own pipeline: do not copy this provider setup on top of it.

#### Metrics are not all request rows

![Weighted-mean chart: the two synthetic aggregates below produce 280 when counts are respected, versus an incorrect 200 when row means are averaged.](assets/diagrams/weighted-mean.svg)

For a collected application metric aggregated in **AppMetrics**:

A metric row may summarize many observations rather than represent one request. **Kusto Query Language (KQL)** queries the collected tables. In these queries, `where` selects rows, `summarize` combines them into groups, and `bin(..., 5m)` groups timestamps into five-minute windows. First decide what each row measures; only then choose the arithmetic.

```kusto
AppMetrics
| where TimeGenerated > ago(1h)
| where Name == "retrieval.duration.ms"
| summarize MeasurementSum=sum(Sum), Measurements=sum(ItemCount)
    by bin(TimeGenerated, 5m), AppRoleName
| where Measurements > 0
| extend MeanMs=MeasurementSum / Measurements
```

For a supported platform **count** metric exported into **AzureMetrics**, using the actual metric name/resource selected in your workspace:

```kusto
AzureMetrics
| where TimeGenerated > ago(1h)
| where MetricName == "YOUR_COUNT_METRIC"
| summarize CountTotal=sum(Total)
    by bin(TimeGenerated, 5m), ResourceId
```

Do not sum gauge averages as though they are count totals. If supported exported rows contain the required aggregate fields, weight a mean by the contributing `Count`; check the metric's semantics, dimensions, units, and available aggregation. Export/collection must be configured and supported: an empty table does not prove zero service activity.

Use this **fully self-contained** KQL exercise to distinguish a weighted mean from a mean of means:

```kusto
datatable(MetricSum:real, Samples:long)
[
    100.0, 1,
    2700.0, 9
]
| summarize Total=sum(MetricSum), N=sum(Samples)
| extend CorrectMean=Total / N
```

Expected: Total **2800**, N **10**, CorrectMean **280**. The two row means are 100 and 300; their unweighted mean of 200 is wrong because the rows represent unequal observation counts. Read field meanings before doing arithmetic.

Think of the first row as one duration measurement totaling 100, and the second as nine measurements totaling 2700. All ten together total 2800. Dividing by ten answers “what was the mean observation?”; averaging the two row means gives each group equal weight even though one contains nine times as many observations. The self-contained query needs no collected telemetry, but still needs a KQL query environment.

For request joins, prefer a `leftsemi` join if you only need requests that have a matching failure and do not need dependency columns. For exact counts in small synthetic exercises use `count_distinct(Id)`; understand that `dcount` is approximate. Keep time/resource filters on both inputs.

A join matches rows from two inputs. If one request has three failing dependency calls, a join that returns every match can produce three rows for that one request. `leftsemi` keeps matching request rows without copying the dependency rows into the result. For the checkpoint, explain how your count avoids confusing dependency failures with unique failed requests.

Think of `leftsemi` as an existence test: keep a left-side row if any right-side row matches, without multiplying it by the number of matches. It does not remove duplicates already present in the left input, so distinct request IDs may still be needed for a unique-request count.

**Without notes:** remove extract/inject and predict the parent/trace result; write a weighted mean for two unequal-size aggregates; find unique failed requests without multiplying one request by its dependency count.

**Sources:** [S-PROPAGATION](https://opentelemetry.io/docs/languages/python/propagation/), [S-OTEL-PY](https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme?view=azure-python), [S-KQL](https://learn.microsoft.com/en-us/kusto/query/tutorials/learn-common-operators), [S-APPMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/appmetrics), [S-AZUREMETRICS](https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/azuremetrics).

</details>

## L12 - Capstone: a small tenant-scoped retrieval backend

[Back to labs](#lab-index)

![Capstone architecture: a Function and Service Bus feed an idempotent worker; an authorized Container Apps retrieval API queries the same single chosen vector store.](assets/diagrams/capstone-paths.svg)

**Covers:** synthesis across all domains. **Cost control:** deploy one main host and one data store; evaluate alternatives in their isolated labs rather than running everything simultaneously.

Connect the pieces into two paths: ingestion accepts a document and queues durable work; retrieval answers an authorized tenant's query from the chosen store. A **backend** is the server-side application providing these operations. Reuse the relevant implementations rather than deploying every alternative service from the earlier labs.

“One main host” means one primary retrieval hosting choice, not one total Azure resource: this design also includes the ingestion Function, Service Bus, worker execution, and required identity/configuration/monitoring support. Include those in the cost inventory before starting. Use one primary vector store; any additional worker ledger/recovery dependency required by your chosen implementation must also be explicitly planned and priced.

1. Define a tiny synthetic document schema containing tenant, document/chunk ID, source text, embedding/model version, and update version.
2. Accept ingestion through a Function API and publish durable work to Service Bus.
3. Let a worker validate and process work idempotently; store/retrieve vectors using one of the three studied stores.
4. For semantic-quality testing, use a small permitted embedding model/dataset consistently. Fixed toy vectors are enough for mechanics but cannot validate meaningful semantic retrieval.
5. Expose a retrieval API in Container Apps; derive tenant scope from trusted test authorization context. Do not implement authorization as an unverified tenant query parameter.
6. Use managed identity where supported, Key Vault only for remaining secrets, App Configuration for a retrieval setting, and OpenTelemetry across the flow.
7. Add cache-aside/invalidation only after uncached retrieval is correct. If using Redis would add unwanted Azure cost, demonstrate the cache layer locally and document the limitation.
8. Inject one failure at a time: duplicate message, unready revision, unauthorized dependency, stale cache, vector mismatch, broken propagation.
9. Recover and collect evidence: one effect per operation, no cross-tenant result, healthy rollback, clear DLQ reason, refreshed setting, and trace/KQL diagnosis.
10. Explain how the main host/store would change if requirements demanded App Service, AKS, Cosmos DB, PostgreSQL, or Managed Redis instead.

Start with one synthetic tenant-a document and trace its operation ID from acceptance to the worker's saved result. Add a tenant-b document to check isolation. A **chunk** is a smaller piece of source text; an **embedding** is its model-produced numerical representation. Keep the model/version and vector dimensions consistent between stored chunks and queries. Only after the uncached path works should you add caching and the listed failures.

For each injected failure, first capture the healthy baseline, change only that disposable part, collect the symptom, then restore and repeat the same request. The evidence must show the business outcome as well as an HTTP response or running replica. For example, an accepted ingestion request does not yet prove the worker stored the chunk, and a successful query does not prove another tenant's data was excluded.

**Completion artifact:** a short diagram plus a record of the symptom, hypothesis, evidence, fix, and verification for each injected failure. Keep credentials and sensitive payloads out.

**Cleanup:** stop senders, workers, local servers, and log streams you started. Review the diagram and resource inventory together; remove only dedicated capstone hosts, messaging entities, data, caches, identities/grants, secrets, and monitoring/storage resources that no later exercise needs. Inspect retained data and ongoing charges separately. Do not delete shared resources or the Azure billing subscription.

## Evidence sheet

Record what you actually built and observed, including local versus Azure context and relevant versions. Leave a cell empty or mark it “not run” when you only read the procedure. “Can explain” means you can connect the symptom to its cause and safe recovery, not just repeat the command. Do not paste credentials, function keys, connection strings, or sensitive payloads into this sheet.

| Lab | Built evidence | Failure diagnosed | Can explain without notes |
|---|---|---|---|
| L0 |  |  |  |
| L1 |  |  |  |
| L2 |  |  |  |
| L3 |  |  |  |
| L4 |  |  |  |
| L5 |  |  |  |
| L6 |  |  |  |
| L7 |  |  |  |
| L8 |  |  |  |
| L9 |  |  |  |
| L10 |  |  |  |
| L11 |  |  |  |
| L12 |  |  |  |
