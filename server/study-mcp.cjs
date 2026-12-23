const { createHash } = require("node:crypto");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { z } = require("zod");
const library = require("../assets/study-library.js");
const learning = require("../assets/guide-learning.js");

const guid = (value) => typeof value === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
const accountKey = (tenant, object) => createHash("sha256").update(`${tenant.toLowerCase()}:${object.toLowerCase()}`).digest("hex");
const scopeName = "StudyProgress.Read";
const entraOrigin = "https://login.microsoftonline.com";
const personalTenant = "9188040d-6c67-4c5b-b112-36a304b66dad";
const metadataPath = "/.well-known/oauth-protected-resource/mcp";
const readOnly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const invalidToken = new Set(["ERR_JWT_EXPIRED", "ERR_JWT_CLAIM_VALIDATION_FAILED", "ERR_JWT_INVALID",
  "ERR_JWS_INVALID", "ERR_JWS_SIGNATURE_VERIFICATION_FAILED", "ERR_JOSE_ALG_NOT_ALLOWED",
  "ERR_JWKS_NO_MATCHING_KEY", "ERR_JOSE_NOT_SUPPORTED"]);

async function entraAccess({ tenant, audience, client, browserAudience, origin, resolveKey, fetchKeys }) {
  const multiTenant = tenant === "organizations";
  if ((!multiTenant && !guid(tenant)) || ![audience, client, browserAudience].every(guid)
    || audience.toLowerCase() === browserAudience.toLowerCase()
    || !origin.startsWith("https://")) throw new Error("MCP requires HTTPS and separate, valid Entra app registrations.");
  const authority = tenant.toLowerCase();
  const issuer = `${entraOrigin}/${authority}/v2.0`;
  const apiAudience = audience.toLowerCase();
  const scope = `api://${apiAudience}/${scopeName}`;
  const { createRemoteJWKSet, customFetch, decodeJwt, errors, jwtVerify } = await import("jose");
  const keys = createRemoteJWKSet(new URL(`${entraOrigin}/${authority}/discovery/v2.0/keys`),
    { timeoutDuration: 4000, [customFetch]: fetchKeys });
  return {
    scope, issuer,
    async verify(token) {
      let claims;
      let expectedTenant = authority;
      try {
        if (multiTenant) {
          const { tid } = decodeJwt(token);
          if (!guid(tid) || tid.toLowerCase() === personalTenant) return null;
          expectedTenant = tid.toLowerCase();
        }
        const expectedIssuer = `${entraOrigin}/${expectedTenant}/v2.0`;
        const selectKey = multiTenant ? async (header, jws) => {
          if (typeof header.kid !== "string" || !header.kid) throw new errors.JWKSNoMatchingKey();
          const key = await keys(header, jws);
          const entries = keys.jwks()?.keys.filter(({ kid }) => kid === header.kid);
          const keyIssuer = entries?.length === 1 && entries[0].issuer;
          if (keyIssuer !== expectedIssuer && keyIssuer !== `${entraOrigin}/{tenantid}/v2.0`) {
            throw new errors.JWKSNoMatchingKey();
          }
          return key;
        } : resolveKey || keys;
        ({ payload: claims } = await jwtVerify(token, selectKey, {
          issuer: expectedIssuer, audience: apiAudience, algorithms: ["RS256"],
          requiredClaims: ["exp", "nbf", "tid", "oid", "azp", "ver"],
        }));
      } catch (error) {
        if (invalidToken.has(error.code)) return null;
        throw error;
      }
      if (claims.ver !== "2.0" || claims.aud !== apiAudience
        || claims.tid !== expectedTenant || !guid(claims.oid)) return null;
      if (claims.azp !== client.toLowerCase() || typeof claims.scp !== "string" || !claims.scp.split(" ").includes(scopeName)) {
        return { forbidden: true };
      }
      return { account: accountKey(claims.tid, claims.oid) };
    },
  };
}

function studyTools({ pages, guide, references, origin, store }) {
  const absolute = (href) => new URL(href, origin).href;
  const chapterMap = new Map();
  for (const { id, title, path, group, groupTitle } of guide.lessons) {
    if (!chapterMap.has(group)) chapterMap.set(group, { title: groupTitle, lessons: [] });
    chapterMap.get(group).lessons.push({ id, title, url: absolute(path) });
  }
  const chapters = [...chapterMap.values()];
  const labels = new Map(pages.pages.map((page) => [page.path, page.label]));
  const materials = [
    ...chapters.flatMap((chapter) => chapter.lessons.map(({ title, url }) => ({ kind: "lesson", title, url, topic: chapter.title }))),
    ...pages.pages.filter(({ path }) => /^lab-l\d+-/.test(path))
      .map(({ label, path }) => ({ kind: "lab", title: label, url: absolute(path) })),
    ...references.map(({ title, url }) => ({ kind: "reference", title, url })),
  ];
  return {
    async progress(account) {
      const [completion, reading] = await Promise.all([store.read(account, learning.KEY), store.read(account, library.KEY)]);
      const completed = new Set(learning.decodeState(completion === null ? null : completion.raw, guide.lessons).completed);
      const state = library.decodeState(reading === null ? null : reading.raw, pages.pages, pages.retiredPages);
      const position = state.lastPage && state.positions[state.lastPage];
      const href = position && library.readingHref({ page: state.lastPage, section: position.section }, false, pages.guideSections);
      const path = href && href.split("#")[0];
      const title = path && labels.get(path);
      const lastReading = title ? { title, section: position.section,
        sectionTitle: Object.hasOwn(pages.sectionLabels, position.section) ? pages.sectionLabels[position.section] : undefined,
        url: absolute(href), updatedAt: new Date(position.updatedAt).toISOString() } : null;
      const updates = [completion?.updatedAt, reading?.updatedAt].filter((value) => Number.isFinite(value) && value >= 0 && value <= 8640000000000000);
      return { completed: completed.size, total: guide.lessons.length, lastSyncedAt: updates.length ? new Date(Math.max(...updates)).toISOString() : null,
        lastReading, chapters: chapters.map(({ title, lessons }) => ({ title,
          lessons: lessons.map((lesson) => ({ ...lesson, completed: completed.has(lesson.id) })) })),
        note: "Synced lesson completion is self-reported coverage, not mastery. Browser-only progress and exam attempts are not included." };
    },
    find(query, kind) {
      const words = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}+#]+/gu) || [])];
      return { results: materials.filter((item) => !kind || item.kind === kind).map((item) => {
        const searchable = `${item.title} ${item.topic || ""} ${decodeURIComponent(item.url)}`.toLowerCase();
        return { item, score: words.filter((word) => searchable.includes(word)).length };
      }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 10).map(({ item }) => item) };
    },
  };
}

function studyMcp({ origin, access, tools, rateLimit, log }) {
  const resource = new URL("/mcp", origin).href;
  const challenge = `Bearer resource_metadata="${new URL(metadataPath, origin)}", scope="${access.scope}"`;
  const success = (data) => ({ structuredContent: data, content: [{ type: "text", text: JSON.stringify(data) }] });
  return async (url, request, response, send) => {
    if (url.pathname !== "/mcp" && url.pathname !== metadataPath) return false;
    if (request.headers.origin !== undefined && request.headers.origin !== origin) {
      send(403, { error: "ORIGIN_NOT_ALLOWED" });
      return true;
    }
    if (url.pathname === metadataPath) {
      if (request.method === "GET") send(200, { resource, authorization_servers: [access.issuer],
        scopes_supported: [access.scope], bearer_methods_supported: ["header"] });
      else { response.setHeader("Allow", "GET"); send(405, { error: "METHOD_NOT_ALLOWED" }); }
      return true;
    }
    const bearer = /^Bearer ([a-z0-9_.-]{1,12000})$/i.exec(request.headers.authorization || "");
    const user = bearer && await access.verify(bearer[1]);
    if (!user?.account) {
      response.setHeader("WWW-Authenticate", `${challenge}${user?.forbidden ? ', error="insufficient_scope"' : ""}`);
      send(user?.forbidden ? 403 : 401, { error: user?.forbidden ? "INSUFFICIENT_SCOPE" : "SIGN_IN_REQUIRED" });
      return true;
    }
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      send(405, { error: "METHOD_NOT_ALLOWED" });
      return true;
    }
    if (!rateLimit(`mcp:${user.account}`, response, send)) return true;
    if (request.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
      send(415, { error: "JSON_REQUIRED" });
      return true;
    }
    let length = 0;
    const chunks = [];
    for await (const chunk of request) {
      length += chunk.length;
      if (length > 16384) { send(413, { error: "REQUEST_TOO_LARGE" }); return true; }
      chunks.push(chunk);
    }
    let body;
    try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { send(400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Invalid JSON." } }); return true; }
    if (Array.isArray(body)) { send(400, { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Batch requests are not supported." } }); return true; }
    const server = new McpServer({ name: "ai200-study-coach", version: "1.0.0" },
      { instructions: "Recommend focused study from synced lesson coverage and published material. Do not infer mastery from completion." });
    server.registerTool("get_study_progress", {
      description: "Read your synced AI-200 lesson completion by chapter and your last reading location.",
      inputSchema: z.strictObject({}), annotations: readOnly,
    }, async () => {
      try { return success(await tools.progress(user.account)); }
      catch {
        log(JSON.stringify({ event: "study_mcp_failed", code: "PROGRESS_UNAVAILABLE" }));
        return { isError: true, content: [{ type: "text", text: "Synced study progress could not be read. Try again later." }] };
      }
    });
    server.registerTool("find_study_material", {
      description: "Find published AI-200 lessons, labs, and official Microsoft Learn references by topic.",
      inputSchema: z.strictObject({ query: z.string().trim().min(1).max(150),
        kind: z.enum(["lesson", "lab", "reference"]).optional() }), annotations: readOnly,
    }, ({ query, kind }) => success(tools.find(query, kind)));
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    response.setHeader("Cache-Control", "no-store");
    response.once("close", () => { void server.close().catch(() => log(JSON.stringify({ event: "study_mcp_close_failed" }))); });
    await server.connect(transport);
    await transport.handleRequest(request, response, body);
    return true;
  };
}

module.exports = { accountKey, entraAccess, studyTools, studyMcp };
