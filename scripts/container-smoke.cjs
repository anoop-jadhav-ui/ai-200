const { execFileSync } = require("node:child_process");
const { randomUUID } = require("node:crypto");

async function smoke(image) {
  if (!image) throw new Error("Provide an image reference.");
  const name = `ai200-smoke-${randomUUID()}`;
  let created = false;
  try {
    execFileSync("docker", ["run", "--detach", "--name", name, "--read-only",
      "--tmpfs", "/tmp:rw,noexec,nosuid", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
      "--publish", "127.0.0.1::8080", "--env", "PUBLIC_ORIGIN=http://127.0.0.1",
      "--env", "AUTH_MODE=disabled", "--env", "COSMOS_ENDPOINT=https://example.documents.azure.com:443/",
      "--env", "AZURE_CLIENT_ID=00000000-0000-0000-0000-000000000001", image],
    { stdio: ["ignore", "pipe", "inherit"] });
    created = true;
    const port = execFileSync("docker", ["port", name, "8080/tcp"], { encoding: "utf8" }).trim().split(":").at(-1);
    const base = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      try { ready = (await fetch(`${base}/healthz`)).ok; } catch { ready = false; }
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    if (!ready) throw new Error("Container did not become ready.");
    for (const [route, expected] of [["/", 200], ["/api/records", 401], ["/.git/config", 404], ["/server/app.cjs", 404]]) {
      if ((await fetch(base + route)).status !== expected) throw new Error(`Unexpected status for ${route}.`);
    }
    for (const [route, mime] of [["/study-worker.js", "text/javascript"], ["/assets/study.webmanifest", "application/manifest+json"],
      ["/assets/study-icon-180.png", "image/png"], ["/apple-touch-icon.png", "image/png"]]) {
      const response = await fetch(base + route);
      if (!response.ok || !response.headers.get("content-type")?.startsWith(mime)) {
        throw new Error(`Unexpected install asset response for ${route}.`);
      }
    }
    const user = execFileSync("docker", ["inspect", "--format", "{{.Config.User}}", name], { encoding: "utf8" }).trim();
    if (!user || user === "root" || user === "0") throw new Error("Container must run as non-root.");
    console.log("Container public routes, denied private access, and non-root execution passed.");
  } finally {
    if (created) execFileSync("docker", ["rm", "--force", name], { stdio: "ignore" });
  }
}

if (require.main === module) smoke(process.argv[2]).catch((error) => { console.error(error.message); process.exitCode = 1; });
module.exports = { smoke };
