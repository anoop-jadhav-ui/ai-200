# AI-200 study coach over MCP

The optional Azure server exposes a stateless Streamable HTTP MCP endpoint at
`/mcp`. Static hosting is unchanged. A learner signs into the study app to sync
progress and separately authorizes their chosen agent to read it. Use the same
Microsoft Entra account and tenant for both.

Open the [visual guide to MCP authorization](study-coach-auth.html) in a
browser to see how repository discovery, Entra sign-in, and progress reads fit
together.

| Tool | Returns |
| --- | --- |
| `get_study_progress` | Completed and remaining lessons by chapter, the last published reading location and its timestamp, and the latest sync timestamp for those records. |
| `find_study_material` | Up to ten published lesson, lab, or Microsoft Learn links for a topic. Optional `kind` is `lesson`, `lab`, or `reference`. |

Try: “I have 30 minutes. Check my AI-200 progress, suggest one unfinished
lesson and a related lab, then give me three recall questions. Don't treat
completion as mastery or infer an exam score.”

The agent cannot edit progress or choose a different learner. The server reads
only the authenticated learner's completion and reading records; it does not
return raw records, bookmark labels, highlights, or exam attempts. Signed-out
device saves and unsynced edits are not visible to an agent. The agent may
retain the returned progress according to its own data policy; only connect a
client you trust. Revoking Entra consent affects future authorization and
refresh; existing access tokens can still work until expiry. Disable the
endpoint to cut off access immediately.

## Enable on Azure

1. Create a **separate** Entra API app registration for MCP. For learners in
   more than one work or school directory, choose **Accounts in any
   organizational directory** in your own directory. For an internal-only
   deployment, a single-tenant registration is still supported.
   Set its requested access-token version to `2`. Expose the delegated
   `StudyProgress.Read` scope at `api://<mcp-api-client-id>/StudyProgress.Read`.
   Use a consent description that explains what the agent can read.
2. Register or identify your MCP client's OAuth application. For a public
   client, use authorization code with PKCE and register the exact client
   redirect URI according to the client's documentation. Entra does not
   support MCP dynamic client registration. Grant only delegated
   `StudyProgress.Read`. App-only tokens are not supported.
3. Set these App Service settings on the deployment you intend to enable:

   | Setting | Value |
   | --- | --- |
   | `STUDY_MCP_ENABLED` | `true` (off by default) |
   | `STUDY_MCP_TENANT_ID` | Literal `organizations` for work or school multi-tenant sign-in, or a directory tenant ID for single-tenant sign-in |
   | `STUDY_MCP_API_CLIENT_ID` | Separate MCP API application ID |
   | `STUDY_MCP_ALLOWED_CLIENT_ID` | OAuth client application ID |

   The existing `PUBLIC_ORIGIN` must be HTTPS. Keep the MCP audience out of
   the browser app's Easy Auth allowed audiences: the Node server verifies
   the MCP bearer token independently. The authenticated request must reach
   Node with its `Authorization` header intact. If your App Service setup
   intercepts the request, configure a route or separate ingress that lets it
   reach the MCP handler without accepting its token for browser sync. Do not
   enable it for learners until that boundary is verified.
4. Point the MCP client at `https://<app-host>/mcp`. It discovers the issuer
   and scope via the endpoint's `401` bearer challenge and protected-resource
   metadata. Configure the pre-registered client ID if your client requires
   it. No client secret or learner token belongs in this repository.

   For **GitHub Copilot in VS Code**, the Microsoft-documented client ID is
   `aebc6443-996d-45c2-90f0-388ff96faa56`. Select **MCP: Open User Configuration**
   in the Command Palette, then add this entry under `servers`:

   ```json
   {
     "servers": {
       "ai200-study-coach": {
         "type": "http",
         "url": "https://app-ai200-dev-e151.azurewebsites.net/mcp"
       }
     }
   }
   ```

   Start the server with **MCP: List Servers** and follow the Microsoft
   sign-in prompt. If the tenant blocks user consent, follow its normal
   approval process instead of weakening the server's token checks.

   Client OAuth support varies. See
   [App Service MCP authorization](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-mcp)
   and [the VS Code Entra example](https://learn.microsoft.com/en-us/azure/app-service/configure-authentication-mcp-server-vscode).
   The Microsoft tutorials use platform authentication; this implementation
   uses its own scope and token checks for MCP to keep the browser session
   separate.

   The repository's [`.github/mcp.json`](../.github/mcp.json) registers the
   hosted endpoint for GitHub Copilot CLI and the Copilot desktop app. This
   configures discovery, not authorization. The client must still support
   the pre-registered Entra OAuth flow and be allowed by the deployment.

With multi-tenant sign-in, each learner uses their own directory; no guest
invitation or separate registration per organization is needed. The learner
authorizes the read-only connection if their organization's policy allows
user consent. Otherwise their admin must approve it, or the connection remains
blocked. The progress lookup still uses the verified tenant and user IDs, so
existing progress stays associated with the same identity. This does not add
personal Microsoft or Google accounts or change browser sign-in.

## Verify before rollout

Run `node --test tests/study-mcp.test.cjs` for an MCP client round trip with
synthetic signed tokens and storage. On a test Azure deployment, verify that
the unauthenticated endpoint advertises the separate scope, that the chosen
client can complete OAuth and list both tools, and that two test accounts see
only their respective progress. For multi-tenant rollout, use accounts from
two different organizations and verify the existing synced progress of each.
Verify that an MCP token cannot authorize a
browser sync request and ordinary browser sync still works. An end-to-end
test against Entra and the chosen agent is separate from the local fixture.
