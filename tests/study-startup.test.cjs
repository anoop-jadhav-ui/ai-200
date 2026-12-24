const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { setImmediate: tick } = require("node:timers/promises");

const script = readFileSync(path.join(__dirname, "..", "assets", "study-startup.js"), "utf8");

test("Update download waits for the replacement worker, not the old page controller", async () => {
  const download = new EventTarget();
  const remove = new EventTarget();
  const status = {};
  const controls = { querySelector: (selector) => ({
    "[data-offline-status]": status, "[data-offline-download]": download, "[data-offline-remove]": remove,
  }[selector]) };
  const oldActions = [], newActions = [];
  const old = {
    postMessage({ offlineStudy }, [reply]) {
      oldActions.push(offlineStudy);
      reply.postMessage({ state: "update", bytes: 100 });
    },
  };
  const next = Object.assign(new EventTarget(), {
    state: "installing",
    postMessage({ offlineStudy }, [reply]) {
      newActions.push(offlineStudy);
      reply.postMessage({ state: "ready", bytes: 100 });
    },
  });
  const serviceWorker = Object.assign(new EventTarget(), {
    controller: old,
    register: async () => ({
      active: old, installing: next, async update() {},
    }),
  });
  vm.runInNewContext(script, {
    document: {
      currentScript: { src: "https://study.example/assets/study-startup.js" },
      readyState: "complete",
      activeElement: download,
      querySelector: (selector) => selector === "[data-offline-study]" ? controls : null,
      addEventListener() {},
      removeEventListener() {},
    },
    window: new EventTarget(),
    navigator: { serviceWorker },
    location: { protocol: "https:" },
    matchMedia: () => ({ matches: false }),
    isSecureContext: true,
    URL, MessageChannel, setTimeout, clearTimeout,
  });
  await tick();
  assert.equal(download.textContent, "Update download");
  download.dispatchEvent(new Event("click"));
  await tick();
  assert.deepEqual(oldActions, ["status"]);
  assert.deepEqual(newActions, []);
  next.state = "activated";
  next.dispatchEvent(new Event("statechange"));
  await tick();
  assert.deepEqual(newActions, ["download"]);
  assert.equal(download.hidden, true);
  assert.equal(download.disabled, false);
  assert.match(status.textContent, /ready offline/);
});
