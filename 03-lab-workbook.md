# Low-cost, step-by-step lab workbook

[Start page](README.md) | [Guide](02-study-guide.md) | [Objective tracker](01-topic-based-plan.md)

These are exercises for you to perform, not a record of deployments already completed. Do not copy placeholders literally. Command examples offer **Bash** (Linux, macOS, or WSL) first, with **PowerShell** (Windows) retained in a second tab in the web app. Use one shell consistently: Bash assignments are `name=value`, PowerShell assignments are `$name = value`, and their environment variables and Python paths differ. Replace every `YOUR_...` or angle-bracket placeholder before running a command. Docker/Kubernetes resource paths and HTTP URLs retain their native syntax. HTTP examples use curl 7.76 or later for `--fail-with-body`.

Each lab has an implementation task, expected evidence, a controlled failure, and cleanup. Use only synthetic documents and a study subscription/resource group. Do not expose a production service or record secrets in screenshots.

**From reading to building:** the guide explains the ideas; here you make a small system, observe it working, deliberately break one disposable part, and restore it. Read the relevant guide lesson, identify the files and services the lab needs, then follow one shell's commands. A successful command is only one checkpoint: use the lab's evidence to check the application behavior too. These are learning exercises, not production deployment templates.

**Choose the command context:** run shell commands in your own terminal, not in a Python prompt or database query editor. Run Python files with the lab's virtual-environment interpreter; run SQL in a PostgreSQL client connected to the intended lab database; run KQL in the specified Azure query editor. A virtual environment keeps a project's Python packages separate. Commands that build or publish use files in the current folder, so check that folder first. A separately opened terminal does not automatically inherit variables you set in an existing one: set the required values again without exposing secrets. Bash and PowerShell tabs are alternatives, not consecutive steps.

**Reading labels:** L0-L12 identify labs; W1-W14 identify implementation examples in the companion; P1-P16 identify Python/API guide lessons. **Covers** codes map to the objective tracker. Codes after **Read**, such as C-ACR or D-POOL, identify optional reference-library entries for more depth and current service configuration. They are not extra prerequisites or a replacement for the explanations here. Where a step explicitly uses a guide project or W example, that is the implementation starting point for that step; not every W example is a standalone application.

## Before any Azure lab

1. Inspect the selected subscription and current regional prices. Set a budget/alerts at a level you choose; an alert is not a spending cap.
2. Create a dedicated, clearly named resource group through the portal. Keep a list of the exact resources created in it.
3. Use your developer identity locally and a managed identity when hosting. Grant narrow data-plane access. Keep network access limited to what the exercise needs.
4. Provision one exercise at a time. AKS nodes, Managed Redis, PostgreSQL, ACR, paid App Service plans, storage, and monitoring can remain billable when idle.
5. Before deletion, inspect the exact resource and dependencies. Remove only dedicated study resources. Key Vault soft-delete and retained disks, networking, storage, or logs may need separate attention.

Your **subscription** is the billing and access boundary; a **resource group** holds related Azure resources but does not stop their charges. Check the subscription ID as well as its display name before creation or deletion. A **principal** is the user or application identity receiving access. A managed identity lets an Azure-hosted application authenticate without storing an application password. **RBAC** (role-based access control) grants a role at a **scope**, such as one vault. Management-plane permission creates/configures a service; data-plane permission reads or writes its contents. Having one does not automatically grant the other.

Use the portal's cost view during the exercise, not only a budget notification afterward. Before starting a lab that reuses a service, note which later steps still need it. At the end, remove resources you no longer need and review the resource list again for leftovers. Stopping an application or closing a terminal is not the same as deleting its paid hosting resources. Do not delete the whole study group until you have checked that everything in it is disposable. Soft-delete can retain a deleted resource for recovery; check the service's retention, name-reuse, and billing rules rather than assuming immediate permanent removal.

**Local-first route:** complete L0; build/run L2 locally; practice L5 on a local Kubernetes cluster; use local pgvector and Redis for L9/L10. Then perform the Azure-specific identity, managed configuration, scaling, and diagnostics exercises deliberately. Local substitutes do not prove Azure RBAC, network, or managed-service behavior.

Lab numbers organize topics, not a fully linear deployment script. L3 reuses L1/L2; L4 Part A reuses L2/L3, while Part B also needs L6 messaging and L9 PostgreSQL before W11's worker can run. L8's projection exercise also needs PostgreSQL and L7's hosting setup. You can finish each lab's simpler local or read/query portion first, then return to its integration portion. Keep reused resource names and non-secret settings in your own exercise record.

Provisioning commands below are **manual, learner-run steps**, not an automatic setup or deletion script. Check each command's subscription, names, price, permissions, and output before continuing; stop on a nonzero exit code.

Review each command separately; pasting a whole block does not guarantee that later commands stop after a failure. Azure CLI commands with `--output none` can succeed without printing a result. Verify the resource or behavior in the next inspection step. Permission changes may take time to reach a service; distinguish that delay from a wrong identity, missing role, or blocked network path before changing access.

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
| L7: Event Grid | Search **Event Grid Topics**, create/open the custom topic, then **Event Subscriptions > + Event Subscription**. Inspect the event schema, Function destination, event-type/subject filters, advanced filters, and retry/dead-letter configuration. | A successful publish proves acceptance, not delivery. Compare matched versus filtered events with the handler invocation. The lab uses Event Grid schema; W8's CloudEvents route is separate. |
| L8: Cosmos DB | Search **Azure Cosmos DB**, select **Azure Cosmos DB for NoSQL**, then **Data Explorer > New Container**. Set database/container, partition key, and compatible vector/index policies before loading the lab data. | Inspect the tenant-scoped items/query and request diagnostics. Resource IAM is not Cosmos native data authorization; a portal query under your identity does not test the Function's source/lease grants. |
| L9: PostgreSQL | Open **Azure Database for PostgreSQL flexible servers**. Review **Compute + storage**, **Networking**, **Authentication**, **Server parameters**, and **Monitoring > Metrics**. Allowlist `vector` in `azure.extensions` before enabling it in the target database. | Server parameters do not execute `CREATE EXTENSION` or create the table. Use your SQL client for those steps/plans; compare memory/I/O/connection metrics over the same load interval before resizing. |
| L10: Managed Redis | Search **Azure Managed Redis**, review size/tier and the creation wizard's **Advanced** module/clustering settings for supported RediSearch. Configure its documented Entra user access and network route. | Record the actual hostname/TLS connection settings; do not copy localhost's port or credentials. A provisioned instance or successful `PING` does not prove a vector index exists or tenant filtering works. |
| L11: telemetry | Open **Application Insights** for application transactions/failures and **Logs**, or the linked **Log Analytics workspace > Logs**. Set the intended resource scope and time range before running matching-schema KQL. | An empty query may mean wrong scope/time/schema, ingestion delay, or missing export. Inspect trace parentage and the exporter path instead of assuming no requests occurred. |

**Official portal references:** [resource groups](https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/manage-resource-groups-portal), [role assignment steps](https://learn.microsoft.com/en-us/azure/role-based-access-control/role-assignments-portal), [Key Vault secrets](https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-portal), [App Configuration creation/key-values](https://learn.microsoft.com/en-us/azure/azure-app-configuration/quickstart-azure-app-configuration-create), [Service Bus queue creation](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-quickstart-portal), [Flex app creation and management](https://learn.microsoft.com/en-us/azure/azure-functions/flex-consumption-how-to), [Event Grid custom topics/subscriptions](https://learn.microsoft.com/en-us/azure/event-grid/custom-event-quickstart-portal), [Cosmos Data Explorer](https://learn.microsoft.com/en-us/azure/cosmos-db/quickstart-portal), and [Managed Redis creation](https://learn.microsoft.com/en-us/azure/redis/quickstart-create-managed-redis). For model-specific container settings, vector prerequisites, PostgreSQL configuration, and query schemas, use C-APP, C-REV, C-SCALE, C-ACR-AUTH, D-PGVECTOR, D-REDIS-VECTOR, and S-SCHEMA in the [reference library](07-reference-library.md). Some official quickstarts demonstrate shared keys or broader setup permissions; retain this workbook's identity-based runtime path rather than silently switching authentication methods.

## Worked implementation companion

The [worked examples](08-worked-implementation-examples.md) provide the implementation starting points named in the steps below. Use the relevant files or fragment for that step, then add your own observed evidence; reading an example is not evidence that you ran it:

| Lab | Worked starting point | Evidence to add |
|---|---|---|
| L1 | W9, W13; guide 5.2 | Labeled refresh, secret resolution, and crash/restart rotation |
| L2 | W1 | Build/test/push dependency gate, including failed test |
| L4 | W2, W11 | Deploy the continuous worker; observe real processing and scale-to-zero |
| L6 | W6 | Durable local idempotency, lock/settlement paths and DLQ selection |
| L7 | W7, W8 | Actual output binding, CloudEvent publishing and subscription filtering |
| L8 | W3, W12 | SDK operations, retry-enabled projection, journal recovery and reconciliation |
| L9 | W4, W14 | Bound queries/pools; exact/ANN recall, latency, plans and sizing |
| L10 | W5; existing vector exercise below | Concurrency-race explanation, TTL and binary-vector checks |
| L11 | W10 | Real local propagation plus metric-table KQL |

W5, W6's SQLite helper, W10's local spans, and W13's rotation simulator can be explored without Azure. W11/W12 include full application files; W14 requires a database. Other fragments remain explicitly labeled.

## L0 - Build the developer foundation

![Local request sequence: run the API and client separately, check health, follow pages, and send validated JSON.](assets/diagrams/py-local-api.svg)

**Covers:** prerequisites. **Cost:** local only. **Needs:** Python 3.12 or another supported Python 3 release; Bash or PowerShell.

**Learn first:** the guide's [Python/API lessons P1-P16](02-study-guide.md#python-and-api-fluency) explain the language, HTTP, identity, pagination, async, and retry concepts in place. Its P12-P13 project provides a complete paginated API/client and bounded-retry exercise. The smaller `app.py` below is the separate health endpoint reused by the container labs.

You are building a tiny HTTP API: a program that answers requests at a URL. Its `/health` endpoint returns JSON, a structured text format, so you can check that the process is reachable and see which version setting it read. `localhost` means your own computer; `8080` is the listening port. The server binds to all local interfaces (`0.0.0.0`), so keep this fixture on a trusted local machine/network and do not open a public firewall rule for it.

1. Create a separate folder for your exercise code. Do not place secrets in the study documents.
2. Save this complete file as `app.py`:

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

3. In your exercise folder, run `python3 app.py` (Bash) or `python .\app.py` (PowerShell). Leave that terminal running: it is now the server, not a prompt ready for the next command. No startup message is required for success.
4. In a second terminal, run the matching command below. This terminal is the client sending a request to the server:

```bash
curl --fail-with-body http://localhost:8080/health
```

```powershell
Invoke-RestMethod http://localhost:8080/health
```

5. Stop the process with Ctrl+C. Set `export APP_VERSION='v1'` (Bash) or `$env:APP_VERSION = 'v1'` (PowerShell), restart, and verify the returned version changes.
6. Request `/missing` and inspect the 404. Stop the server, set `export PORT='not-a-number'` (Bash) or `$env:PORT = 'not-a-number'` (PowerShell) in its terminal, and run it again to observe the explicit startup error; remove it with `unset PORT` (Bash) or `Remove-Item Env:PORT` (PowerShell) before continuing.

**Evidence:** a successful JSON response, a 404, and an explanation of the startup error. The standard-library server is a small study fixture, not a production hosting recommendation.

The first response should contain `status: ok` and `version: local`; after the setting change, the version is `v1`. HTTP 404 means the server answered but has no handler for that path. The invalid `PORT` fails before the server starts because it cannot convert the text to a number. Connection refused instead means no listener was reached; check the server terminal and port rather than treating it as an HTTP error.

**Cleanup:** stop the process you started; remove only the temporary environment variables when no longer needed.

## L1 - Identity, Key Vault, and dynamic configuration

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
8. Run W13's complete synthetic rotation exercise. Inject a crash after the backing credential changes, resume with consumer refresh disabled, and verify that retirement is blocked. Resume normally and verify authentication with the new version. Explain the real service's overlap/mismatch/rollback contract before applying this to Azure; do not rotate a shared real credential for practice.
9. When using this pattern in L3/L4, repeat retrieval using the **host's managed identity** and its own read permissions.

Watch for `retrieval:k` changing from 3 to 5 after the sentinel change and an eligible refresh check. Saving a portal value does not push it into an already running Python object automatically. A version-pinned secret read requests one specific saved version; a versionless read requests the current version, but it does not replace a value the application already cached. **Rotation** means replacing a credential and moving its consumers safely: W13's blocked retirement demonstrates why you must not remove the old credential before consumers can authenticate with the new one. The simulator does not prove a real service supports overlapping credentials or rollback.

**Controlled failure:** remove only your disposable lab principal's read assignment, or use a separate unprivileged test principal. Observe the authorization failure, account for propagation, and restore only the intended access. Do not alter shared principals.

**Evidence:** principal ID, role/scope, secret version metadata, and before/after configuration values. Explain management-plane versus data-plane access.

**Cleanup:** remove study role assignments and resources when finished; inspect Key Vault retention/soft-delete behavior.

**Read:** F-IDENTITY, S-VAULT, S-ROTATE, S-CONFIG, S-REFRESH.

## L2 - Images, ACR, and cloud builds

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

A **tag** such as `v1` is a name that can later point to different image content. A **digest** identifies particular content. An ACR **task** runs build/test commands; a **trigger** decides when to start it. Use W1's build/test/push sequence for the dependency gate: a failed test must prevent publishing that candidate. A successful ordinary quick build alone is not evidence that this test gate ran. Rebuilding an image also does not automatically update an existing host.

**Controlled failure:** attempt to pull a nonexistent image tag and inspect the error. Do not break registry permissions for shared workloads.

**Evidence:** successful local response, cloud build run, repository/tag/digest, and task trigger explanation.

**Cleanup:** stop/remove only your named local container. Review ACR artifacts/tasks and remove the study registry if no longer needed.

**Read:** C-ACR, C-TASKS.

## L3 - App Service custom-container hosting

![App Service diagnosis map: verify registry access, image pull, process startup, and HTTP listener configuration.](assets/diagrams/appservice-start.svg)

**Covers:** C3. **Cost:** a container-capable App Service plan can have continuing charges.

Move the same API into **App Service**, which runs the web container for you. The web app holds its settings and URL; the **App Service plan** provides the paid compute. There are separate checks for pulling the image, starting Python, routing HTTP to port 8080, and resolving a Key Vault setting. Use the result of each check to find which part failed.

1. Using C-APP's current Linux custom-container instructions, create a study web app/plan and select the image from L2.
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

**Read:** C-APP, S-VAULT.

## L4 - Container Apps revisions and event-driven scaling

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

1. Complete L6 and W11. Save W11's complete worker, requirements, and Dockerfile in a separate build directory, create its shared database tables/runtime grants, and verify the duplicate-operation experiment locally against your lab services.
2. Deploy it as a **separate, single-revision, non-HTTP** Container App. Do not reuse the API's multi-revision traffic experiment for the queue scaling exercise.
3. Grant the application identity the minimum Service Bus receive access. Configure a KEDA Service Bus rule with the namespace/queue and supported identity/authentication.
4. Set min replicas 0 and a small max, such as 2. Use a modest queue-length threshold and publish a small controlled batch of synthetic messages.
5. Observe queue depth, active replicas, processing logs, and eventual scale-in. Confirm work was processed, not merely that the scaler created a replica.
6. Identify the polling/cooldown behavior from the actual rule and explain why scale-in is not instantaneous.

**KEDA** is the event-driven scaling component: it observes queue backlog and requests replicas. The worker separately receives messages and performs the database update. **Scale-to-zero** means no worker replicas remain when idle; it does not mean every supporting Azure resource is free. Polling checks the queue periodically, and cooldown delays scaling down, so collect observations over time rather than judging one snapshot.

### Complete environment, HTTP revisions, and worker commands

Reuse `$rg`, `$location`, `$acr`, `$acrId`, `$vault`, `$vaultId`, and the reviewed `$pullRole` from L3 in the same shell session (these `$name` references work in both shells; assignments differ). Existing PostgreSQL comes from L9: create W11's `study_worker` role using your database's approved authentication setup and execute its table/grant SQL. Use Key Vault's secure portal editor to store **that restricted role's verified-TLS connection string** as `ai200-pg-worker`. No password is passed in these CLI arguments. Allow only the actual lab workload/developer network paths to PostgreSQL, Service Bus, ACR, and Key Vault; a private deployment additionally needs deliberate VNet/DNS configuration, not a blanket public-firewall exception.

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

From W11's build directory, create the **worker** image and the separate app:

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

There is deliberately **no ingress** on the worker. Use W6's sender, or L7's authenticated `/api/ingest`, to enqueue distinct operation IDs, then inspect console logs with `az containerapp logs show --resource-group $rg --name $worker --type console --follow` while a replica exists. Verify W11's SQL counts, queue depth, and eventual scale-in. At two nominal replicas and one process with pool size two each, nominal database pool demand is four, **plus rollout/platform/other workload headroom**. `messageCount=5` is a scaler target, not a receiver batch size or concurrency setting.

No persistent Log Analytics destination is configured here to avoid an unexplained extra resource; streaming logs are still useful while available. For retained monitoring, explicitly configure the environment's log destination and review its cost/retention. Default polling/cooldown can delay observations; a momentary zero backlog does not require immediate zero replicas.

**Controlled failure:** use an incorrect queue name in the disposable scaler rule; inspect **system** logs/scaler errors, correct the rule, and verify recovery. Separately distinguish worker authentication failures in console logs.

**Evidence:** revision names/traffic, rollback result, queue depth versus replica observation, and corrected scale rule.

**Cleanup:** review/remove both apps and the dedicated environment/log resources; keep shared lab resources only intentionally. Also review the dedicated UAMI, its role assignments, worker image, database objects, and secret; retain them only while another planned lab needs them.

**Read:** C-REV, C-SCALE, C-TROUBLE.

## L5 - Kubernetes manifests and AKS diagnosis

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

**Read:** C-MANIFEST, C-SERVICE, C-AKS.

## L6 - Service Bus reliability

![Service Bus settlement choices: complete only after durable success, renew when appropriate, and inspect failures before replay.](assets/diagrams/servicebus-settlement.svg)

**Covers:** I1. **Cost:** current Service Bus tier pricing; topic exercises need a supporting tier, not Basic.

Build a sender and receiver separated by a durable Service Bus **queue**, so a request can hand off document processing without waiting for it to finish. A **namespace** holds the messaging entities. The business **operation ID** identifies the intended effect across retries; the broker's **message ID** identifies a message. Keep the operation ID stable when testing duplicate delivery.

1. Create a study namespace and queue. Assign the needed sender/receiver data roles to the test principal(s).
2. Follow I-BUS-PY to install packages, create a token-credential client, and send a JSON body containing an operation ID and a synthetic document ID. Set a stable message ID.
3. Receive using PeekLock. Record ID and delivery count, then **abandon** the message. Receive it again and verify redelivery.
4. Complete it and verify it is no longer available for ordinary receipt.
5. Send a new message. Keep the receiver/connection open, let its lock expire deliberately, and inspect settlement/redelivery behavior. Repeat with supported automatic lock renewal enabled.
6. Implement a small durable processed-operation ledger in a local test database: when an operation ID already exists, skip the business effect and settle the replay. Demonstrate two deliveries cause one effect. For production, the ledger and business update need an atomic design; an in-memory set is not sufficient across crashes/replicas.
7. Send malformed test content and explicitly dead-letter it with a reason. Inspect the DLQ and explain the cause before deciding whether it can be replayed.
8. Create a topic with two subscriptions. Send one message; demonstrate one copy per subscription. Add two workers to one subscription and explain competing consumers.

Use the guide's Service Bus client pattern and W6's receive/ledger example as starting points in a separate Python exercise folder. A **PeekLock** receive temporarily reserves a message rather than deleting it. **Settlement** tells the broker what happened: Complete removes it after success; Abandon releases it for another attempt; DeadLetter moves it to the entity's **dead-letter queue (DLQ)** for investigation. If the lock expires first, another receiver can get the work even if your first process already changed business data.

The durable **ledger** stores completed operation IDs so redelivery can avoid repeating the effect; **idempotent** means repeats have the same business outcome as one successful attempt. W6's local transaction demonstrates the boundary, not a universal transaction across services. For the topic test, each subscription gets its own copy; two workers sharing one subscription compete for that subscription's messages rather than each receiving every copy.

**Controlled failure:** intentionally allow one short test lock to expire. Do not repeatedly replay poison messages into a shared queue.

**Evidence:** delivery count/replay observation, Complete versus Abandon, DLQ reason, one durable business effect for duplicate operations, and topic/subscription behavior.

**Cleanup:** remove study entities/namespace when finished. Do not purge shared queues or DLQs.

**Read:** I-BUS, I-BUS-PY.

## L7 - Functions, custom events, and Event Grid filters

![Event delivery map: event contracts and subscription filters precede handler execution, retries, and dead-letter handling.](assets/diagrams/eventgrid-delivery.svg)

**Covers:** I2, I3, I4. **Cost:** local development first; Azure execution/storage/logging may incur charges.

Build a Function that accepts an HTTP request and sends work to Service Bus, then a separate handler that observes filtered Event Grid notifications. A **trigger** starts a function; a **binding** connects its input or output to another service without a separate SDK send in your function body. An output binding is not a second trigger. Event Grid announces that something happened; a subscription chooses which events to deliver and where.

1. Install/use a supported Python runtime and Azure Functions Core Tools. Create a Python v2 project and add the chapter 4 HTTP function.
2. Run locally with `func start`. Verify `/api/health`. Inspect `host.json`, `requirements.txt`, and local settings.
3. Create a dedicated Function app using a currently supported Python/plan combination. Configure its cloud settings explicitly, publish with the supported tooling, and verify the deployed route.
4. Add an Event Grid-triggered function using the current Functions template. Keep the body simple: validate a synthetic event and log its ID/type, not arbitrary event contents.
5. Create a custom Event Grid topic and subscription targeting that handler. Choose and consistently use Event Grid schema or CloudEvents.
6. Use I-EVENT-PY's publisher example with an appropriately authorized identity to send two custom events with distinct event types/subjects.
7. Configure the subscription to include only one type or a subject prefix. Publish again and verify only matching events invoke the handler.
8. Add an input/output binding exercise from I-BINDINGS, such as an HTTP trigger with a supported queue output binding. Configure its target connection/identity setting and verify the output in the target service. Explain why it still has only one trigger.
9. Inspect retry/TTL and supported dead-letter settings. Distinguish errors that retry from permanently invalid/unauthorized destinations. Compare Function-trigger retries to Event Grid's delivery retries.

### Complete Python v2 project and Flex Consumption publication

Use **Core Tools v4** and a currently supported Python runtime that matches the cloud app. This recipe uses **Python 3.12** where listed as supported; do not publish from an arbitrary newer interpreter. Check `func --version`, `python --version`, and `az functionapp list-flexconsumption-locations --output table`. Create a separate exercise directory, a 3.12 virtual environment, activate it, and run `func init . --worker-runtime python --model V2`. Save W7's HTTP-to-Service Bus `function_app.py` and `host.json`; add these two functions to that same file:

For this project, Python v2 means the Functions **programming model**, not Python language version 2. Activate the environment with `source .venv/bin/activate` in Bash or `.\.venv\Scripts\Activate.ps1` in PowerShell, following your machine's approved script policy. Confirm `python --version` in that terminal before initializing or publishing. W7 supplies the imports and `app` object used below; these two functions alone are not a complete project.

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

For the Event Grid part, use **Event Grid schema** end-to-end in this project. W8 is the separate **CloudEvents** publisher exercise, not a payload to mix into this topic:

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

**Read:** I-FUNCTIONS, I-BINDINGS, I-EVENT, I-FILTER, I-EVENT-PY.

## L8 - Cosmos DB queries, RUs, vectors, and change feed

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
8. Before starting a projection trigger, prepare the **entire source container** for W12's `{id, tenantId, version, text, deleted}` contract. Earlier L8/W3 items may lack `version`. Stop study producers and, only for your own never-versioned synthetic fixtures, add `version: 1` and `deleted: false` through Data Explorer, preserving IDs, partition keys, text, and vectors. Do not reset a version already used by a processor. Alternatively use a separate disposable source account with W12's expected database/container names. Then use **W12's complete Python Cosmos-triggered project**, its PostgreSQL projection table, and Blob journal. L7 supplies the publish/host-storage path; add W12's requirements and all settings/roles, precreate the leases and journal containers, and use a separate Function app from the Event Grid lab.
9. Execute W12's version replay, stale update, tombstone, exhausted retry, journal recovery, and authoritative-source reconciliation steps. Record actual projection rows and pending blobs before/after failure and recovery, rather than only invocation logs.
10. Inspect the processor architecture in D-FEED, then contrast the Python pull-model alternative and its checkpoint responsibility. Do not look for a nonexistent Python processor builder API.

Use the guide's Cosmos SDK examples for the first reads and queries. A vector is a fixed-length list of numbers; this three-number dataset checks dimensions and tenant filtering, not language understanding. **Consistency** describes how reads observe writes; a session token lets a client preserve the relevant session's read-your-writes behavior when used correctly. Record the actual diagnostics instead of assuming every query costs the same.

The **change feed** exposes source changes for processing. The PostgreSQL **projection** is a derived copy, not the authority for source truth. **Leases** coordinate change-feed work and store progress (**checkpoints**). A **journal** retains failed batches for recovery; a **tombstone** is a saved deletion marker. **Reconciliation** compares with the authoritative source to repair missed or divergent state. For the pull-model comparison, your code explicitly reads batches and owns when to save progress; a hosted trigger manages that processing loop for you. The reference is optional deeper architecture detail.

### Wire W12's cloud adapters before publishing

Use L7's host-storage/UAMI creation path for this **separate** app, then set `$functionName`, `$hostId`, `$hostClient`, `$hostPrincipal`, and `$storage` to **its actual values**. Set `$cosmos` to your L8 account name and `$vault` to the vault holding `ai200-pg-projector`. As an authorized setup identity, precreate `ai200/chunks`, `ai200/leases` (partition key `/id`), and the journal Blob container; the running Function does not create database schema or containers.

Before this integration portion, create W12's PostgreSQL table and restricted projector role using L9's database setup. Store that role's verified-TLS connection string as the synthetic lab secret `ai200-pg-projector`. Run publication from W12's project directory, not L7's Event Grid directory. Check all reused variables now so a copied command does not overwrite the earlier Function app.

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

Verify the Key Vault reference resolution under the selected UAMI; `AZURE_CLIENT_ID` alone does not choose the **platform's** reference identity, hence the separate resource property above. Confirm all private endpoints/firewall/DNS paths from the Function's hosting network. After the trigger is active, run W12's `reconcile` once using an authorized recovery environment to seed existing source state, then perform the failure/replay exercise. Existing items are not automatically a new-trigger bootstrap guarantee. Recovery uses its own developer/managed principal and needs source read, journal read/delete/write, and PostgreSQL grants; the hosted identity's roles do not transfer to your terminal.

**Controlled failure:** attempt to write/query an incompatible vector dimension in the disposable lab container and inspect the actual service behavior/error. Restore valid data. Do not assume every invalid vector is automatically indexed.

**Evidence:** item schema, point read, RU measurements, tenant-filtered nearest neighbors, source update/handler output, and lease/checkpoint explanation.

**Cleanup:** inspect/remove the lab account or containers, lease state, and associated function resources when finished. Also review W12's journal blobs/storage, PostgreSQL projection/role, Key Vault secret, and study grants. Removing checkpoints while keeping a processor can cause reprocessing; do not delete recovery state until you have finished verifying recovery and stopped the lab processor.

**Read:** D-COSMOS-PY, D-COST, D-CONSISTENCY, D-COSMOS-VECTOR, D-FEED, D-PULL.

## L9 - PostgreSQL vector retrieval and query planning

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
8. Run **W14's full deterministic benchmark** in separate scratch databases for HNSW and IVFFlat. Record exact top-10 IDs, measured recall/latency, index build size/time, and actual ANN plans. Do not label a planner-selected exact scan an ANN measurement.
9. Make a very selective metadata filter. Inspect whether enough ANN candidates survive. Explain partial indexes, partitioning, supported iterative scans, and exact search as possible choices.
10. Create a bounded application pool and compare reuse with opening a new connection for every query. On Azure, inspect built-in PgBouncer availability for your tier before enabling it.
11. Follow W14's Azure configuration/SKU inspection, evidence-based compute/storage change, and repeat-load comparison. Check price and restart/storage-growth implications before executing a change. Study its version-qualified Azure `pg_diskann` comparison separately from ordinary local pgvector.

Use the guide's table definition before the insert block; allowlisting an Azure extension permits installation, while enabling it installs it in the chosen database. Keep setup SQL in the client and Python queries in the Python environment. **Bound parameters** pass values separately from SQL text, preventing a tenant value from becoming executable SQL.

`EXPLAIN` shows the planner's chosen access path; `ANALYZE` inside `EXPLAIN` actually executes the query, so use the safe SELECT specified here. `ANALYZE ai200_chunks` separately refreshes planner statistics. An index's **operator class** must match the distance operation: an L2 (Euclidean-distance) index is not the same as a cosine-distance index. A four-row sequential scan can be the sensible plan, not an error.

A **pool** reuses database connections and caps simultaneous demand; PgBouncer provides a separate pooling layer. Size connections across all processes/replicas, not only one Python object. A **SKU** is the selected service size/tier. Keep W14's measured index and sizing results distinct from this tiny ranking demonstration; neither toy data nor a requested index proves a cloud performance gain.

**Controlled failure:** use a cosine query against only an L2 vector index and inspect the plan; explain why operator-class compatibility matters. Do not force index use globally as a permanent fix.

**Evidence:** Python parameterized query, correct tenant ranking, before/after plans, index tradeoff, pooling observations, resource-sizing reasoning.

**Cleanup:** stop/remove only `ai200-pg-lab` when done, remove the disposable environment value, and review any Azure server/storage charges. Close clients/pools and review the separate W14 scratch databases and any deliberately created volumes. Keep the server only if L4/L8 still need it; do not drop another lab's worker/projection data by accident.

**Read:** D-PG-PATH, D-PGVECTOR, D-PG-TUNE, D-POOL.

## L10 - Redis caching, invalidation, and vector search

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
3. Change the source record. Demonstrate stale cache output, then invalidate after commit and repeat. Reproduce W5's concurrent stale-repopulation interleaving: the sequential improvement is not proof of strict freshness.
4. Create a tiny vector index from inside this named local container:

W5 supplies the cache-aside and concurrent-update example. Follow the source value and cached value separately: a reader can fetch the old source value before a writer commits, then refill the cache with that old value after invalidation. The sequential test alone cannot reveal this race.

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
7. For Azure validation, create a **Managed Redis** instance with RediSearch enabled at creation, a supported tier, and supported clustering policy. Follow D-REDIS-PY for TLS/Entra connection and Redis user authorization.
8. Repeat text operations first, then adapt vector operations with binary-safe handling. Include vector/index overhead in memory planning.

**Controlled failure:** use a query buffer with the wrong dimension, observe the error, and correct it. Do not catch the error and return an empty successful result.

**Evidence:** TTL expiry, invalidation result, index schema, filtered KNN result, and Azure-specific prerequisites.

**Cleanup:** stop/remove only the named local Redis container; review/remove any dedicated Managed Redis instance.

**Read:** D-REDIS-PY, D-REDIS-VECTOR, D-REDIS-MEMORY.

## L11 - Tracing and KQL investigation

![Trace tree: preserve producer and consumer parentage as well as exporting telemetry from both services.](assets/diagrams/trace-tree.svg)

**Covers:** S3, S4. **Cost:** local traces first; Azure ingestion/retention can incur charges.

Follow one request across services instead of searching unrelated log lines. OpenTelemetry collects **spans**, timed units of work such as an HTTP request or vector query. Related spans form a **trace**. **Propagation** sends trace context to the next service so its span joins the same operation; an **exporter** sends recorded telemetry to a destination such as Azure Monitor. Logging the same document ID is useful, but does not by itself link spans.

1. Add supported OpenTelemetry instrumentation/export to your API and one downstream caller/worker. Use chapter 5's documented Azure Monitor setup or the current Microsoft-recommended alternative; do not enable two equivalent exporters.
2. Configure an Application Insights resource/workspace and the application's connection setting. Initialize instrumentation once.
3. Add a custom retrieval span and a non-sensitive store-name attribute. Propagate context over the HTTP/message hop.
4. Make a successful request and an intentionally failed downstream request. Locate both in telemetry and inspect parent/child relationships.
5. Run the guide's failed-request, p95, failure-rate, and dependency-correlation KQL queries in the correct query context.
6. Practice KQL aggregation independently with this complete synthetic dataset query:

Start with W10's local propagation example, then configure the Azure destination when you are ready to validate cloud telemetry. Run **KQL** (Kusto Query Language) in Application Insights Logs or workspace Logs, not in your terminal. Use queries matching that context's table/column names; the guide distinguishes the schemas. The synthetic `datatable` below defines its own rows, so it tests query reasoning without requiring application telemetry to arrive.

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
9. Run W10's weighted metric exercise. Inspect AppMetrics/AzureMetrics only where the relevant collection/export is configured; explain why request logs are not a substitute for every platform metric.

**Controlled failure:** omit propagation on the disposable worker and observe fragmented traces. Restore propagation; do not claim a business ID alone restores span parentage.

**Evidence:** one correlated operation, one diagnosed failed dependency, correct KQL result, and explanation of missing/sampled telemetry.

**Cleanup:** stop local processes/exporters and review study telemetry resources, retention, and charges.

**Read:** S-OTEL, S-OTEL-PY, S-KQL, S-SCHEMA.

## L12 - Capstone: a small tenant-scoped retrieval backend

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
