const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Execute the actual application storage initialization, persistTopic and event
// listener. Only the browser's storage and status element are substituted.
const app = fs.readFileSync(path.join(__dirname, "../dist/app.js"), "utf8");
const storageCode = app.slice(
  app.indexOf("const storageKey ="),
  app.indexOf("function controlSnapshot()"),
);
function storageSession(
  initial = {},
  { readFails = false, writeFails = false } = {},
) {
  let disk = JSON.stringify(initial);
  const listeners = {},
    status = { textContent: "" };
  const context = {
    localStorage: {
      getItem() {
        if (readFails) throw Error("storage blocked");
        return disk;
      },
      setItem(key, value) {
        if (writeFails) throw Error("QuotaExceededError");
        disk = value;
      },
    },
    window: {
      addEventListener: (name, listener) => {
        listeners[name] = listener;
      },
    },
    $: () => status,
  };
  vm.createContext(context);
  vm.runInContext(storageCode, context);
  return {
    save: (key, value) => context.persistTopic(key, value),
    state: () =>
      JSON.parse(vm.runInContext("JSON.stringify(savedControls)", context)),
    available: () => vm.runInContext("storageAvailable", context),
    external(value, notify = true) {
      disk = JSON.stringify(value);
      if (notify)
        listeners.storage({ key: "blcu.calculus.v2", newValue: disk });
    },
    disk: () => JSON.parse(disk),
    status,
  };
}

test("a failed write keeps imported parameters while saving another experiment", () => {
  const session = storageSession(
    { function: { expression: "sin(x)" } },
    { writeFails: true },
  );
  const imported = { "la-a": "1/2 2\n3 4", "la-step": "8" };
  session.save("linear:elimination", imported);
  session.save("trig", { theta: "60" });
  assert.deepEqual(session.state(), {
    function: { expression: "sin(x)" },
    "linear:elimination": imported,
    trig: { theta: "60" },
  });
  assert.equal(session.available(), false);
  assert.match(session.status.textContent, /本次页面内保留参数/);
  assert.deepEqual(session.disk(), { function: { expression: "sin(x)" } });
});

test("storage events cannot overwrite in-memory settings after persistence failed", () => {
  const session = storageSession({}, { writeFails: true });
  session.save("linear", { "la-a": "2 0\n0 3" });
  session.external({ trig: { theta: "90" } });
  assert.deepEqual(session.state(), { linear: { "la-a": "2 0\n0 3" } });
  session.save("trig", { theta: "45" });
  session.save("linear", null);
  assert.deepEqual(session.state(), { trig: { theta: "45" } });
});

test("unavailable storage from startup still preserves multiple experiments", () => {
  const session = storageSession({}, { readFails: true, writeFails: true });
  session.save("linear:systems", { "la-a": "1 1\n2 2" });
  session.save("function", { expression: "log10(x)" });
  assert.deepEqual(session.state(), {
    "linear:systems": { "la-a": "1 1\n2 2" },
    function: { expression: "log10(x)" },
  });
});

test("available storage continues merging other tabs and receiving their changes", () => {
  const session = storageSession({ function: { expression: "x^2" } });
  session.external(
    { function: { expression: "x^2" }, trig: { theta: "30" } },
    false,
  );
  session.save("linear", { "la-a": "1 0\n0 1" });
  assert.deepEqual(session.disk(), {
    function: { expression: "x^2" },
    trig: { theta: "30" },
    linear: { "la-a": "1 0\n0 1" },
  });
  session.external({ trig: { theta: "60" } });
  assert.deepEqual(session.state(), { trig: { theta: "60" } });
  assert.equal(session.available(), true);
});
