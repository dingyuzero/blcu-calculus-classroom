const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const C = require("../dist/permutation-lab.js");
const LA = require("../dist/linear-core.js");
const source = fs.readFileSync(
  path.join(__dirname, "../dist/permutation-lab.js"),
  "utf8",
);
const plain = (value) => JSON.parse(JSON.stringify(value));

test("comparison pairs are ordered by position and include nonadjacent inversions", () => {
  assert.deepEqual(C.pairs([3, 1, 2]), [
    { i: 0, j: 1, left: 3, right: 1, inversion: true },
    { i: 0, j: 2, left: 3, right: 2, inversion: true },
    { i: 1, j: 2, left: 1, right: 2, inversion: false },
  ]);
  assert.equal(C.count([3, 1, 2]), 2);
  assert.equal(C.sign([3, 1, 2]), 1);
  assert.throws(() => C.permutation([1, 1, 2]), /各用一次/);
});

test("every transposition reverses parity and adjacent swaps change inversion count by exactly one", () => {
  for (let n = 2; n <= 5; n++)
    for (const p of C.all(n))
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const result = C.swap(p, i, j);
          assert.equal(Math.abs(result.delta) % 2, 1);
          assert.equal(C.sign(result.permutation), -C.sign(p));
          if (j === i + 1) assert.equal(Math.abs(result.delta), 1);
          assert.deepEqual(C.swap(result.permutation, i, j).permutation, p);
        }
});

test("selected inversion lines intersect at the same interior point", () => {
  for (let n = 2; n <= 5; n++)
    for (const p of C.all(n))
      for (const pair of C.pairs(p)) {
        const crossing = C.intersection(p, pair.i, pair.j);
        if (!pair.inversion) {
          assert.equal(crossing, null);
          continue;
        }
        assert.ok(crossing.t > 0 && crossing.t < 1);
        const second = pair.j + (p[pair.j] - 1 - pair.j) * crossing.t;
        assert.ok(Math.abs(second - crossing.x) < 1e-12);
      }
});

test("Leibniz terms select one element in every row and column through fifth order", () => {
  const factorial = [1, 1, 2, 6, 24, 120];
  for (let n = 2; n <= 5; n++) {
    const A = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) =>
        i === j ? i + 2 : j === i + 1 ? 1 : i === j + 1 ? -1 : 0,
      ),
    );
    const expanded = C.expansion(A);
    assert.equal(expanded.terms.length, factorial[n]);
    assert.equal(expanded.total, [7, 30, 157, 972][n - 2]);
    expanded.terms.forEach((t) => {
      assert.equal(new Set(t.permutation).size, n);
      assert.deepEqual(
        t.factors,
        t.permutation.map((v, i) => A[i][v - 1]),
      );
      assert.equal(t.value, t.sign * t.product);
    });
  }
  assert.deepEqual(
    C.term(
      [
        [1, -2],
        [3, 4],
      ],
      [2, 1],
    ),
    {
      permutation: [2, 1],
      factors: [-2, 3],
      inversions: 1,
      sign: -1,
      product: -6,
      value: 6,
    },
  );
});

function lesson(saved = {}) {
  const nodes = new Map(),
    controls = [];
  let result,
    error = "",
    stored = {},
    focused = "",
    exportedOpen = null;
  function element(id, tag = "DIV", initial = "") {
    if (nodes.has(id)) return nodes.get(id);
    let html = "";
    const listeners = {};
    const e = {
      id,
      tagName: tag,
      value: String(initial),
      hidden: false,
      open: false,
      disabled: false,
      options: [],
      dataset: {},
      classList: { add() {}, toggle() {} },
      before() {},
      append() {},
      closest() {
        return { hidden: false };
      },
      querySelector() {
        return { textContent: "" };
      },
      addEventListener(name, callback) {
        (listeners[name] ||= []).push(callback);
      },
      dispatch(name, event = {}) {
        for (const fn of listeners[name] || []) fn(event);
      },
      focus() {
        focused = id;
      },
      insertAdjacentHTML() {},
      querySelectorAll() {
        return id === "lp-matrix-tools"
          ? [element("lp-matrix"), element("lp-term")]
          : [];
      },
      get innerHTML() {
        return html;
      },
      set innerHTML(value) {
        html = value;
        if (tag === "SELECT")
          e.options = [...value.matchAll(/<option value="([^"]+)"/g)].map(
            (m) => ({ value: m[1] }),
          );
      },
    };
    nodes.set(id, e);
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tag)) controls.push(e);
    return e;
  }
  const capture = () => {
    stored = Object.fromEntries(controls.map((e) => [e.id, e.value]));
  };
  const restore = () => {
    for (const e of controls)
      if (typeof saved[e.id] === "string") e.value = saved[e.id];
  };
  const ctx = {
    LA,
    PermutationLessonCore: C,
    console,
    laFormula: "",
    laIntro: "",
    document: { createElement: () => element("lp-lines") },
    $: (selector) =>
      element(selector.startsWith("#") ? selector.slice(1) : selector),
    esc: String,
    fmt: (x, d = 4) => Number(x.toPrecision(d + 2)).toString(),
    select(id, label, options) {
      const e = element(id, "SELECT", options[0][0]);
      e.options = options.map((row) => ({ value: String(row[0]) }));
      return "";
    },
    laMatrixInput(id, label, A) {
      element(id, "TEXTAREA", A.map((row) => row.join(" ")).join("\n"));
      return "";
    },
    laSetup(fields) {
      for (const match of fields.matchAll(
        /<input type="hidden" id="([^"]+)" value="([^"]*)" disabled>/g,
      )) {
        element(match[1], "INPUT", match[2]).disabled = true;
      }
      element("lp-size", "SELECT", "3").options = [2, 3, 4, 5].map((value) => ({
        value: String(value),
      }));
      restore();
    },
    laRead: (id) => LA.parse(element(id).value),
    laBind(draw) {
      const update = () => {
        error = "";
        try {
          draw();
          capture();
        } catch (e) {
          error = e.message;
        }
      };
      for (const e of controls)
        e.addEventListener(e.tagName === "SELECT" ? "change" : "input", update);
      update();
      restore();
      update();
      return update;
    },
    laResult(html, headline, detail, headers, rows) {
      element("la-result").innerHTML = html;
      result = plain({ html, headline, detail, headers, rows });
    },
    saveControls: capture,
  };
  vm.createContext(ctx);
  vm.runInContext(source, ctx);
  element("export").onclick = () => {
    exportedOpen = element("lp-lines").open;
  };
  ctx.laPermutationLesson();
  const api = {
    click(action, index, id) {
      const target = {
        id: id || "",
        dataset: { lpAction: action, index: String(index) },
        closest() {
          return this;
        },
      };
      element(".lab-layout").dispatch("click", { target });
      return api;
    },
    clickButton(id) {
      const markup = element("lp-workspace").innerHTML.match(
        new RegExp('<button\\b[^>]*\\bid="' + id + '"[^>]*>'),
      )?.[0];
      assert.ok(markup, `button ${id} is rendered`);
      const action = markup.match(/data-lp-action="([^"]+)"/)?.[1];
      assert.ok(action, `button ${id} has an action`);
      return api.click(action, markup.match(/data-index="([^"]+)"/)?.[1], id);
    },
    input(id, value) {
      const e = element(id);
      e.value = Array.isArray(value)
        ? value.map((row) => row.join(" ")).join("\n")
        : String(value);
      e.dispatch(e.tagName === "SELECT" ? "change" : "input", { target: e });
      return api;
    },
    good() {
      assert.equal(error, "");
      return api;
    },
    value: (id) => element(id).value,
    html: (id) => element(id).innerHTML,
    isOpen: () => element("lp-lines").open,
    dataHidden: () => element(".data-panel").hidden,
    export() {
      element("export").onclick({});
      return exportedOpen;
    },
    get result() {
      return result;
    },
    get saved() {
      return plain(stored);
    },
    get focused() {
      return focused;
    },
    get error() {
      return error;
    },
  };
  return api;
}

test("default lesson asks first, counts revealed pairs once and summarizes after all pairs", () => {
  const ui = lesson().good();
  assert.equal(ui.value("lp-order"), "3 1 2");
  assert.equal(ui.result.headline, "已检查 0 / 3 对");
  assert.match(ui.html("lp-workspace"), /查看这一对/);
  assert.doesNotMatch(
    ui.html("lp-workspace"),
    /data-lp-action="card"|lp-neighbor|交换所选/,
  );
  assert.equal(ui.isOpen(), false);
  assert.equal(ui.dataHidden(), true);
  ui.click("guess-yes").click("reveal", 0, "lp-reveal").good();
  assert.equal(ui.result.headline, "已检查 1 / 3 对");
  assert.match(ui.html("lp-workspace"), /判断正确/);
  ui.click("reveal").good();
  assert.equal(ui.value("lp-seen"), "0");
  ui.click("next").good();
  assert.match(ui.html("lp-workspace"), /它们不相邻/);
  ui.click("reveal").click("next").click("guess-no").click("reveal").good();
  assert.equal(ui.result.headline, "逆序数 2");
  assert.match(ui.html("lp-workspace"), /进入下一步：交换与奇偶/);
  assert.equal(ui.focused, "lp-go-swap");
  ui.clickButton("lp-go-swap").good();
  assert.equal(ui.value("lp-mode"), "swap");
  assert.match(ui.html("lp-workspace"), /交换所选两张卡/);
  assert.equal(ui.isOpen(), false);
  assert.equal(ui.dataHidden(), true);
});

test("adjacent and two-card swaps show different count changes and restart the comparison", () => {
  const ui = lesson()
    .click("reveal")
    .click("step-swap")
    .click("adjacent", 0)
    .good();
  assert.equal(ui.value("lp-order"), "1 3 2");
  assert.equal(ui.value("lp-seen"), "");
  assert.match(ui.html("lp-workspace"), /逆序数 <strong>2 → 1/);
  ui.click("ordered").click("card", 0).click("card", 2).click("swap").good();
  assert.equal(ui.value("lp-order"), "3 2 1");
  assert.match(ui.html("lp-workspace"), /这次改变 3/);
  assert.equal(ui.value("lp-pair"), "1");
});

test("all five-position progress and selected cards restore from settings", () => {
  const ui = lesson()
    .input("lp-size", "5")
    .click("reversed")
    .click("pair", 8)
    .click("guess-yes")
    .click("reveal")
    .good();
  const restored = lesson(ui.saved).good();
  for (const id of [
    "lp-size",
    "lp-order",
    "lp-pair",
    "lp-seen",
    "lp-guess",
    "lp-selected",
  ])
    assert.equal(restored.value(id), ui.value(id));
  assert.equal(restored.result.headline, ui.result.headline);
  assert.match(restored.html("lp-workspace"), /第 3 位和第 5 位/);
  ui.click("step-swap").click("card", 1).good();
  const selected = lesson(ui.saved).good();
  assert.equal(selected.value("lp-selected"), "1");
  assert.equal(selected.value("lp-mode"), "swap");
});

test("collapsed mapping expands only during export and returns to its prior state", () => {
  const ui = lesson().good();
  assert.equal(ui.isOpen(), false);
  assert.equal(ui.export(), true);
  assert.equal(ui.isOpen(), false);
  ui.click("step-swap").good();
  assert.equal(ui.isOpen(), false);
  assert.equal(ui.export(), true);
  assert.equal(ui.isOpen(), false);
  ui.click("pair", 1).good();
  assert.equal(ui.isOpen(), true);
  assert.equal(ui.export(), true);
  assert.equal(ui.isOpen(), true);
});

test("determinant mode retains every term and selected matrix elements without exposing the full table by default", () => {
  const ui = lesson().input("lp-mode", "det").good();
  assert.equal(ui.isOpen(), false);
  assert.equal(ui.dataHidden(), true);
  assert.equal(ui.result.rows.length, 6);
  assert.equal(ui.result.rows[4][5], 96);
  assert.equal((ui.result.html.match(/class="is-picked"/g) || []).length, 3);
  assert.match(ui.result.html, /<details id="lp-all-terms" >/);
  for (const n of [2, 3, 4, 5]) {
    ui.input("lp-size", String(n)).good();
    assert.equal(ui.result.rows.length, C.all(n).length);
    ui.input("lp-term", String(C.all(n).length)).good();
    assert.equal(
      ui.value("lp-order"),
      Array.from({ length: n }, (_, i) => n - i).join(" "),
    );
    assert.equal((ui.result.html.match(/class="is-picked"/g) || []).length, n);
  }
  ui.input("lp-size", "2")
    .input("lp-matrix", [
      [1, -2],
      [3, 4],
    ])
    .input("lp-term", "2")
    .good();
  assert.equal(ui.result.rows[1][5], 6);
  assert.match(ui.result.html, /元素乘积是 -6/);
});
