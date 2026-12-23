const assert = require("node:assert/strict");
const { once } = require("node:events");
const path = require("node:path");
const test = require("node:test");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StreamableHTTPClientTransport } = require("@modelcontextprotocol/sdk/client/streamableHttp.js");
const { createApp } = require("../server/app.cjs");
const { accountKey, entraAccess, studyTools } = require("../server/study-mcp.cjs");

test("study MCP requires scoped, account-bound authorization and exposes only coaching data", async (t) => {
  const { SignJWT, generateKeyPair } = await import("jose");
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const tenant = "00000000-0000-0000-0000-000000000001";
  const audience = "00000000-0000-0000-0000-000000000002";
  const clientId = "00000000-0000-0000-0000-000000000003";
  const browserAudience = "00000000-0000-0000-0000-000000000004";
  const learner = "00000000-0000-0000-0000-000000000005";
  const other = "00000000-0000-0000-0000-000000000006";
  const origin = "https://study.example";
  const access = await entraAccess({ tenant, audience, client: clientId, browserAudience, origin, resolveKey: () => publicKey });
  const token = ({ aud = audience, oid = learner, scp = "StudyProgress.Read", azp = clientId, exp = "5m" } = {}) =>
    new SignJWT({ tid: tenant, oid, scp, azp, ver: "2.0" }).setProtectedHeader({ alg: "RS256" })
      .setIssuer(access.issuer).setAudience(aud).setNotBefore(0).setExpirationTime(exp).sign(privateKey);
  await assert.rejects(entraAccess({ tenant, audience, client: clientId, browserAudience: audience, origin }), /separate/);
  const lessonPath = "guide-azure.html";
  const pages = { pages: [{ path: lessonPath, label: "Azure lesson", kind: "reading" },
    { path: "lab-l1-azure.html", label: "Azure lab", kind: "reading" }], guideSections: {}, sectionLabels: { deploy: "Deploy" } };
  const guide = { lessons: [{ id: "azure", title: "Azure lesson", path: lessonPath, group: "cloud", groupTitle: "Cloud" }] };
  const reads = [];
  let broken = false;
  const store = {
    async read(owner, key) {
      reads.push({ owner, key });
      if (broken) throw new Error("private storage failure");
      if (owner !== accountKey(tenant, learner)) return null;
      if (key === "ai200.learning.v1") return { raw: JSON.stringify({ schema: 1, completed: ["azure"],
        highlights: true, lastLesson: "azure" }), updatedAt: 2 };
      return { raw: JSON.stringify({ schema: 1, lastPage: lessonPath,
        bookmarks: [{ page: lessonPath, section: "deploy", label: "private bookmark", createdAt: 0 }],
        positions: { [lessonPath]: { section: "deploy", label: "private label", fraction: 0.5, atTop: false, updatedAt: 1 } } }),
      updatedAt: 3 };
    },
  };
  const tools = studyTools({ pages, guide, origin, store,
    references: [{ title: "Microsoft Learn Azure reference", url: "https://learn.microsoft.com/en-us/azure/" }] });
  const publicDir = path.resolve(__dirname, "..", "assets");
  const logs = [];
  const app = createApp({ publicDir, origin, store, authenticate: (request) =>
    request.headers.cookie ? { account: accountKey(tenant, learner) } : null,
  validate: () => false, mcp: { access, tools }, log: (message) => logs.push(message) });
  app.listen(0, "127.0.0.1");
  await once(app, "listening");
  t.after(() => new Promise((resolve) => app.close(resolve)));
  const local = `http://127.0.0.1:${app.address().port}`;
  const endpoint = `${local}/mcp`;
  const metadata = await (await fetch(`${local}/.well-known/oauth-protected-resource/mcp`)).json();
  assert.equal(metadata.resource, `${origin}/mcp`);
  assert.deepEqual(metadata.scopes_supported, [access.scope]);
  const authorization = `Bearer ${await token()}`;
  for (const [headers, status] of [
    [{ cookie: "browser=verified", "x-ms-client-principal": "ignored" }, 401],
    [{ authorization: `Bearer ${await token({ aud: browserAudience })}` }, 401],
    [{ authorization: `Bearer ${await token({ exp: "1 second ago" })}` }, 401],
    [{ authorization: `Bearer ${await token({ scp: "Other.Read" })}` }, 403],
    [{ authorization: `Bearer ${await token({ azp: browserAudience })}` }, 403],
    [{ authorization, origin: "https://untrusted.example" }, 403],
  ]) {
    const response = await fetch(endpoint, { method: "POST", headers });
    assert.equal(response.status, status);
    if (status === 401) assert.match(response.headers.get("www-authenticate"), /resource_metadata=.*\/mcp/);
  }
  const browserApi = await fetch(`${local}/api/records`, { headers: { authorization, cookie: "browser=verified" } });
  assert.equal(browserApi.status, 401);
  assert.equal((await browserApi.json()).error, "BROWSER_SESSION_REQUIRED");
  assert.equal((await fetch(endpoint, { method: "DELETE", headers: { authorization } })).status, 405);
  assert.equal((await fetch(endpoint, { method: "POST", headers: { authorization, "Content-Type": "application/json" },
    body: " ".repeat(16385) })).status, 413);
  assert.deepEqual(reads, []);
  async function connect(auth) {
    const transport = new StreamableHTTPClientTransport(new URL(endpoint), { requestInit: { headers: { authorization: auth } } });
    const client = new Client({ name: "study-test", version: "1.0.0" });
    await client.connect(transport);
    return client;
  }
  const agent = await connect(authorization);
  t.after(() => agent.close());
  const listed = (await agent.listTools()).tools;
  assert.deepEqual(listed.map(({ name }) => name).sort(), ["find_study_material", "get_study_progress"]);
  assert.ok(listed.every(({ annotations }) => annotations.readOnlyHint));
  const query = await agent.callTool({ name: "find_study_material", arguments: { query: "Azure" } });
  assert.deepEqual(query.structuredContent.results.map(({ kind }) => kind).sort(), ["lab", "lesson", "reference"]);
  assert.deepEqual(reads, []);
  const impersonation = await agent.callTool({ name: "get_study_progress", arguments: { account: other } });
  assert.equal(impersonation.isError, true);
  assert.deepEqual(reads, []);
  const result = await agent.callTool({ name: "get_study_progress", arguments: {} });
  const progress = result.structuredContent;
  assert.equal(progress.completed, 1);
  assert.equal(progress.lastReading.url, `${origin}/${lessonPath}#deploy`);
  assert.equal(progress.lastSyncedAt, "1970-01-01T00:00:00.003Z");
  assert.doesNotMatch(JSON.stringify(result), /private bookmark|private label|owner|highlights/);
  assert.deepEqual(reads.map(({ key }) => key).sort(), ["ai200.learning.v1", "ai200.reading.v1"]);
  assert.ok(reads.every(({ owner }) => owner === accountKey(tenant, learner)));
  const another = await connect(`Bearer ${await token({ oid: other })}`);
  t.after(() => another.close());
  const fresh = (await another.callTool({ name: "get_study_progress" })).structuredContent;
  assert.equal(fresh.completed, 0);
  assert.equal(fresh.lastReading, null);
  assert.equal(fresh.lastSyncedAt, null);
  broken = true;
  const failed = await agent.callTool({ name: "get_study_progress" });
  assert.equal(failed.isError, true);
  assert.doesNotMatch(JSON.stringify([failed, logs]), /private storage failure/);
});

test("organizational MCP accepts separate work tenants without mixing their progress identities", async () => {
  const { SignJWT, exportJWK, generateKeyPair } = await import("jose");
  const { privateKey, publicKey } = await generateKeyPair("RS256", { extractable: true });
  const host = "https://login.microsoftonline.com";
  const tenantA = "00000000-0000-0000-0000-000000000001";
  const tenantB = "00000000-0000-0000-0000-000000000002";
  const audience = "00000000-0000-0000-0000-000000000003";
  const client = "00000000-0000-0000-0000-000000000004";
  const browserAudience = "00000000-0000-0000-0000-000000000005";
  const learner = "00000000-0000-0000-0000-000000000006";
  const jwk = await exportJWK(publicKey);
  const access = await entraAccess({ tenant: "organizations", audience, client, browserAudience, origin: "https://study.example",
    fetchKeys: async (url) => {
      assert.equal(String(url), `${host}/organizations/discovery/v2.0/keys`);
      return Response.json({ keys: [
        { ...jwk, kid: "shared", issuer: `${host}/{tenantid}/v2.0` },
        { ...jwk, kid: "tenant-a", issuer: `${host}/${tenantA}/v2.0` },
        { ...jwk, kid: "unscoped" },
      ] });
    } });
  const token = ({ tenant, issuer = `${host}/${tenant}/v2.0`, kid = "shared", aud = audience,
    azp = client, scp = "StudyProgress.Read" }) =>
    new SignJWT({ tid: tenant, oid: learner, scp, azp, ver: "2.0" }).setProtectedHeader({ alg: "RS256", kid })
      .setIssuer(issuer).setAudience(aud).setNotBefore(0).setExpirationTime("5m").sign(privateKey);
  assert.equal(access.issuer, `${host}/organizations/v2.0`);
  for (const tenant of [tenantA, tenantB]) {
    assert.deepEqual(await access.verify(await token({ tenant })), { account: accountKey(tenant, learner) });
  }
  assert.deepEqual(await access.verify(await token({ tenant: tenantA, kid: "tenant-a" })), { account: accountKey(tenantA, learner) });
  for (const options of [
    { tenant: tenantB, kid: "tenant-a" },
    { tenant: tenantA, kid: "unscoped" },
    { tenant: tenantA, issuer: `${host}/${tenantB}/v2.0` },
    { tenant: tenantA, aud: browserAudience },
    { tenant: "9188040d-6c67-4c5b-b112-36a304b66dad" },
  ]) assert.equal(await access.verify(await token(options)), null);
  for (const options of [{ azp: browserAudience }, { scp: "Other.Read" }]) {
    assert.deepEqual(await access.verify(await token({ tenant: tenantA, ...options })), { forbidden: true });
  }
});
