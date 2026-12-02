// Mathematical UI smoke checks. The tiny DOM models input events and range
// clamping; browser rendering and accessibility remain separate checks.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const LA = require("../dist/linear-core.js");
const matrixEditor = require("../dist/linear-inputs.js");
const source = fs.readFileSync(
  path.join(__dirname, "../dist/linear-labs.js"),
  "utf8",
);
const ids = [
  "main",
  "cofactors",
  "matrix",
  "transform",
  "inverse",
  "blocks",
  "elimination",
  "systems",
  "vectors",
  "nullspace",
  "space",
];
const plain = (value) => JSON.parse(JSON.stringify(value));
const textOf = (A) => A.map((row) => row.join(" ")).join("\n");
const near = (actual, expected, message) =>
  assert.ok(
    Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected)),
    message || `${actual} != ${expected}`,
  );

function harness(id, saved = {}) {
  const nodes = new Map(),
    controls = [],
    saveHistory = [];
  let storedControls = plain(saved);
  let currentMetrics,
    currentTable,
    matrices = [];
  let guideConfig, guideFeedback;
  function node(key, tagName = "DIV", type = "") {
    if (nodes.has(key)) return nodes.get(key);
    let value = "",
      maximum = "100";
    const listeners = {},
      end = { textContent: "" },
      field = { hidden: false, querySelector: () => end };
    const element = {
      id: key.replace(/^#/, ""),
      tagName,
      type,
      min: "0",
      textContent: "",
      innerHTML: "",
      outerHTML: "",
      dataset: {},
      disabled: false,
      classList: { add() {} },
      remove() {},
      insertAdjacentHTML() {},
      closest: () => field,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener(event, callback) {
        (listeners[event] ||= []).push(callback);
      },
      dispatch(event, detail = {}) {
        for (const callback of listeners[event] || [])
          callback({
            type: event,
            target: element,
            preventDefault() {},
            ...detail,
          });
      },
      get value() {
        return value;
      },
      set value(v) {
        value = String(
          type === "range" ? Math.max(+element.min, Math.min(+maximum, +v)) : v,
        );
      },
      get max() {
        return maximum;
      },
      set max(v) {
        maximum = String(v);
        if (type === "range") element.value = value;
      },
    };
    nodes.set(key, element);
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tagName))
      controls.push(element);
    return element;
  }
  function inspectNumbers(values) {
    for (const value of values.flat(Infinity))
      if (typeof value === "number")
        assert.ok(Number.isFinite(value), `nonfinite drawing value: ${value}`);
  }
  const drawing = {
    text(...args) {
      inspectNumbers(args);
    },
    raw() {},
    finish() {},
    frame(...args) {
      inspectNumbers(args);
      const [x, y, width, height, left, right, bottom, top] = args;
      return {
        X: (value) => x + ((value - left) / (right - left)) * width,
        Y: (value) => y + height - ((value - bottom) / (top - bottom)) * height,
        line: inspectNumbers,
        path: inspectNumbers,
        point: (...values) => inspectNumbers(values),
        label() {},
      };
    },
  };
  const context = {
    LA,
    LessonGuide: {
      install(config) {
        guideConfig = config;
      },
      say(message) {
        guideFeedback = message;
      },
    },
    LABasicTeaching: require("../dist/linear-basic-teaching.js"),
    LAMatrixEditor: { ...matrixEditor, mount() {}, sync() {} },
    console,
    currentModule: id,
    renderPlot: null,
    purple: "#7454bd",
    orange: "#d88b31",
    teal: "#318b88",
    topics: [],
    chapterModules: {},
    $: (selector) =>
      selector === "#la-order" && !nodes.has(selector) ? null : node(selector),
    $$: (selector) => {
      if (selector === "[data-step]")
        return Array.from(nodes.values()).filter((e) => e.dataset.step);
      if (selector.includes(".la-editor")) return [];
      if (selector === ".la-free-parameters input")
        return controls.filter((e) => e.id.startsWith("la-free"));
      if (selector.includes("range"))
        return controls.filter((e) => e.type === "range");
      return controls;
    },
    num: (name) => +node("#" + name).value,
    esc: (value) => String(value),
    fmt: (value, digits = 4) =>
      Number(value.toPrecision(digits + 2)).toString(),
    select(name, label, options) {
      node("#" + name, "SELECT").value = options[0][0];
      return "";
    },
    range(name, label, value, min, max) {
      const e = node("#" + name, "INPUT", "range");
      e.min = String(min);
      e.max = max;
      e.value = value;
      return "";
    },
    scaffold(chapter, fields) {
      for (const match of fields.matchAll(
        /<textarea id="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/g,
      ))
        node("#" + match[1], "TEXTAREA").value = match[2];
      for (const match of fields.matchAll(
        /<input id="([^"]+)" type="hidden" value="([^"]+)"/g,
      ))
        node("#" + match[1], "INPUT", "hidden").value = match[2];
      for (const match of fields.matchAll(/<button[^>]+data-step="([^"]+)"/g))
        node("step-" + match[1], "BUTTON").dataset.step = match[1];
      // The page scaffold restores once while range controls still have their
      // static HTML bounds. laBind must derive dynamic bounds and restore again.
      context.restoreControls();
    },
    metric: () => "",
    setMath() {},
    saveControls() {
      storedControls = Object.fromEntries(controls.map((e) => [e.id, e.value]));
      saveHistory.push(plain(storedControls));
    },
    restoreControls() {
      for (const e of controls)
        if (typeof storedControls[e.id] === "string") {
          e.value = storedControls[e.id];
          node("#" + e.id + "-value").textContent = e.value;
        }
    },
    stateKey() {
      return "linear";
    },
    trigDrawing: () => drawing,
    values(headline, detail) {
      currentMetrics = { headline, detail };
    },
    setDataTable(headers, rows) {
      currentTable = plain({ headers, rows });
    },
  };
  for (const name of [
    "laOrthogonal",
    "laEigen",
    "laSimilarity",
    "laQuadratic",
    "laCompleting",
    "laBasis",
    "laLinearMap",
    "laPolynomial",
  ])
    context[name] = () => {};
  vm.createContext(context);
  vm.runInContext(source, context);
  const originalMatrices = context.laMatrices;
  context.laMatrices = (items) => {
    matrices = plain(items);
    originalMatrices(items);
  };
  vm.runInContext(
    `laModules.find(m => m.id === ${JSON.stringify(id)}).render()`,
    context,
  );
  const api = {
    context,
    input(name, value, event) {
      const e = node("#" + name);
      e.value = Array.isArray(value) ? textOf(value) : value;
      e.dispatch(event || (e.tagName === "SELECT" ? "change" : "input"));
      return api;
    },
    element: (name) => node("#" + name),
    step(action) {
      node("step-" + action).dispatch("click");
      return api;
    },
    productCell(row, column) {
      node("#la-result").dispatch("click", {
        target: {
          closest: () => ({ dataset: { productCell: `${row},${column}` } }),
        },
      });
      return api;
    },
    get metrics() {
      return currentMetrics;
    },
    get guide() {
      return { config: guideConfig, feedback: guideFeedback };
    },
    get table() {
      return currentTable;
    },
    get matrices() {
      return matrices;
    },
    get html() {
      return node("#la-result").innerHTML;
    },
    get error() {
      return node("#error").textContent;
    },
    get saved() {
      return plain(storedControls);
    },
    get saveHistory() {
      return plain(saveHistory);
    },
    good() {
      assert.equal(api.error, "", `${id}: ${api.error}`);
      assert.ok(currentMetrics);
      assert.ok(currentTable);
      return api;
    },
  };
  return api;
}

test("all basic matrix demonstrations render numeric results", () => {
  for (const id of ids) harness(id).good();
});

test("every basic lesson provides an actionable question and feedback derived from the current result", () => {
  for (const id of ids) {
    const page = harness(id).good();
    assert.ok(page.guide.config.question.length > 8, id);
    assert.ok(page.guide.config.instruction.length > 12, id);
    assert.equal(page.guide.feedback, page.metrics.detail, id);
  }
});

test("determinant comparison actions preserve the input while exposing sign, collapse and scale", () => {
  const page = harness("main").good(),
    original = page.element("la-a").value;
  for (const [action, expected] of [
    ["swap", -7],
    ["dependent", 0],
    ["double", 14],
    ["original", 7],
  ]) {
    page.input("la-det-action", action).good();
    assert.equal(page.table.rows[0][1], expected);
    assert.equal(page.element("la-a").value, original);
    assert.match(page.guide.feedback, /原行列式 7/);
  }
});

test("irrelevant matrix inputs are hidden and selected product entries survive restoration", () => {
  const page = harness("matrix").productCell(1, 1).good();
  assert.equal(page.saved["la-product-row"], "1");
  assert.equal(page.saved["la-product-column"], "1");
  assert.match(
    harness("matrix", page.saved).good().guide.feedback,
    /第 2 行、第 2 列/,
  );
  page.input("la-operation", "transpose").input("la-b", "not a matrix").good();
  assert.equal(page.element("la-b").disabled, true);
  assert.equal(page.element("la-k").disabled, true);
  assert.match(page.guide.feedback, /原第 2 行、第 2 列/);
  page.input("la-operation", "scale").input("la-k", 3).good();
  assert.equal(page.element("la-k").disabled, false);
  assert.match(page.guide.feedback, /3 × \(1\) = 3/);
});

test("transformation stages explain the actual basis and composed point coordinates", () => {
  const page = harness("transform").good();
  assert.equal(page.element("la-amount").disabled, true);
  page.input("la-stage", "1").good();
  assert.equal(page.element("la-amount").disabled, false);
  assert.match(page.guide.feedback, /Ae₁=\(1, 0\)、Ae₂=\(1, 1\)/);
  assert.match(page.guide.feedback, /\(2, 1\)/);
  page.input("la-stage", "2").good();
  assert.match(page.guide.feedback, /先 A：\(2, 1\)；再 B：\(2, 2\)/);
});

test("dependent directions lose the target while removing a redundant column preserves its span", () => {
  const vectors = harness("vectors").input("la-u", -1).input("la-v", 2).good();
  assert.match(vectors.guide.feedback, /已到达目标/);
  vectors
    .input("la-a", [
      [1, 2],
      [0, 0],
    ])
    .good();
  assert.match(vectors.guide.feedback, /怎样调整系数都无法到达/);
  const space = harness("space").good();
  assert.match(space.html, /a3 = \(1\)a1 \+ \(1\)a2/);
  space
    .input("la-a", [
      [1, 0],
      [0, 1],
      [0, 0],
    ])
    .good();
  assert.deepEqual(space.table.rows, [[2, "是"]]);
  space.input("la-v", [[2], [3], [1]]).good();
  assert.deepEqual(space.table.rows, [[2, "否"]]);
  assert.match(space.guide.feedback, /第3分量都是0，但目标这一分量是1/);
});

test("system and elimination feedback identifies the visible constraint or eliminated entry", () => {
  const systems = harness("systems").input("la-case", "none").good();
  assert.match(systems.guide.feedback, /0 = 1/);
  systems.input("la-case", "infinite").good();
  assert.match(systems.guide.feedback, /0=0/);
  const elimination = harness("elimination").step("next").step("next").good();
  assert.match(elimination.guide.feedback, /第2行第1列/);
  assert.match(elimination.guide.feedback, /= 0/);
});

test("matrix multiplication selects the corresponding row and column for any result cell", () => {
  const page = harness("matrix");
  page
    .input("la-a", [
      [1, 2, 3],
      [4, 5, 6],
    ])
    .input("la-b", [
      [1, 2],
      [3, 4],
      [5, 6],
    ])
    .good();
  page.productCell(1, 1).good();
  assert.match(page.html, /第 2 行 × 第 2 列/);
  assert.match(
    page.html,
    /\(4\) × \(2\) \+ \(5\) × \(4\) \+ \(6\) × \(6\) = 64/,
  );
  page.input("la-operation", "transpose").good();
  assert.doesNotMatch(page.html, /data-product-cell/);
});

test("matrix row resizing keeps the right-hand vector aligned and preserves existing entries", () => {
  const page = harness("inverse");
  page.input("la-a", LA.eye(4)).good();
  assert.deepEqual(LA.parse(page.element("la-b").value), [[1], [2], [0], [0]]);
  page.input("la-a", LA.eye(2)).good();
  assert.deepEqual(LA.parse(page.element("la-b").value), [[1], [2]]);
});

test("elimination step buttons move through and persist the existing calculation", () => {
  const page = harness("elimination"),
    slider = page.element("la-step");
  assert.equal(+slider.value, 0);
  page.step("next").good();
  assert.equal(+slider.value, 1);
  page.step("last").good();
  assert.equal(+slider.value, +slider.max);
  page.step("previous").good();
  assert.equal(+slider.value, +slider.max - 1);
  page.step("first").good();
  assert.equal(+slider.value, 0);
  assert.equal(page.saved["la-step"], "0");
});

test("all active nullspace sliders change the solution and follow the actual nullity", () => {
  const page = harness("nullspace"),
    A = [
      [1, 2, -1, 3, 0],
      [2, 4, -2, 6, 0],
    ];
  page.input("la-solution-example", "two-free").good();
  page
    .input("la-a", A)
    .input("la-free", 0.5)
    .input("la-free-2", -1.2)
    .input("la-free-3", 2)
    .input("la-free-4", -3)
    .good();
  const x = page.table.rows.map((row) => row[1]);
  LA.multiply(
    A,
    x.map((value) => [value]),
  ).forEach((row, i) => near(row[0], [1, 2][i]));
  assert.equal(page.element("la-free-4").disabled, false);
  assert.equal(page.element("la-free-5").disabled, true);
  assert.match(page.html, /\(-3\)v₄/);
  page.input("la-a", LA.eye(3)).good();
  assert.equal(page.element("la-free").disabled, true);
  page
    .input("la-a", [[0, 0, 0, 0, 0]])
    .input("la-b", [[0]])
    .good();
  assert.equal(page.element("la-free-5").disabled, false);
  page.input("la-free-5", 2.4).good();
  near(page.table.rows[4][1], 2.4);
});

test("orders 2 to 5 determinant examples agree with known values", () => {
  const det = harness("main");
  const expected = [7, 30, 157, 972];
  for (let n = 2; n <= 5; n++) {
    det.input("la-order", n).input("la-example", "normal").good();
    near(det.table.rows[0][1], expected[n - 2]);
    det.input("la-example", "diagonal").good();
    near(
      det.table.rows[0][1],
      Array.from({ length: n }, (_, i) => i + 2).reduce((a, b) => a * b, 1),
    );
    det.input("la-example", "singular").good();
    assert.equal(det.table.rows[0][1], 0);
    assert.equal(det.table.rows[0][2], n - 1);
  }
});

test("every row and column cofactor expansion works through fifth order", () => {
  const ui = harness("cofactors");
  for (let n = 2; n <= 5; n++) {
    const A = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? i + 2 : j > i ? 1 : 0)),
    );
    const determinant = Array.from({ length: n }, (_, i) => i + 2).reduce(
      (a, b) => a * b,
      1,
    );
    ui.input("la-a", A).input("la-cofactor-mode", "expand");
    for (const direction of ["row", "column"])
      for (let index = 1; index <= n; index++) {
        ui.input("la-direction", direction).input("la-index", index).good();
        near(
          ui.table.rows.reduce((sum, row) => sum + row[6], 0),
          determinant,
        );
      }
    for (const [operation, multiplier] of [
      ["swap", -1],
      ["scale", 2],
      ["add", 1],
    ]) {
      ui.input("la-cofactor-mode", "properties")
        .input("la-property", operation)
        .good();
      near(ui.table.rows[0][2], determinant * multiplier);
    }
  }
  ui.input("la-a", [
    [1, 2],
    [3, 4],
  ]).good();
  assert.equal(ui.element("la-index").value, "2");
});
test("determinant interpretation follows rank despite floating point cancellation", () => {
  const ui = harness("main");
  ui.input("la-a", [
    [0.1, 0.2, 0.3],
    [0.4, 0.5, 0.6],
    [0.1, 0.2, 0.3],
  ]).good();
  assert.equal(ui.table.rows[0][2], 2);
  assert.doesNotMatch(ui.html, /A 可逆/);
  assert.match(ui.html, /不能张成/);
  ui.input("la-a", [
    [1, 2, 3],
    [4, 5, 6],
  ]);
  assert.match(ui.error, /方阵/);
  ui.input("la-a", [
    [1, 2],
    [3, 4],
  ]).good();
  assert.match(ui.html, /A 可逆/);
});

test("rectangular multiplication, transpose, arithmetic and dimension recovery", () => {
  const ui = harness("matrix");
  ui.input("la-a", [
    [1, 2, 3],
    [4, 5, 6],
  ])
    .input("la-b", [
      [7, 8],
      [9, 10],
      [11, 12],
    ])
    .good();
  assert.deepEqual(ui.table.rows, [
    [58, 64],
    [139, 154],
  ]);
  ui.input("la-operation", "transpose").good();
  assert.deepEqual(ui.table.rows, [
    [1, 4],
    [2, 5],
    [3, 6],
  ]);
  ui.input("la-operation", "reverse").good();
  assert.deepEqual(ui.table.rows, [
    [39, 54, 69],
    [49, 68, 87],
    [59, 82, 105],
  ]);
  ui.input("la-operation", "add");
  assert.notEqual(ui.error, "");
  ui.input("la-b", [
    [1, 1, 1],
    [1, 1, 1],
  ]).good();
  assert.deepEqual(ui.table.rows, [
    [2, 3, 4],
    [5, 6, 7],
  ]);
  ui.input("la-operation", "subtract").good();
  assert.deepEqual(ui.table.rows, [
    [0, 1, 2],
    [3, 4, 5],
  ]);
  ui.input("la-operation", "scale").input("la-k", -2).good();
  assert.deepEqual(ui.table.rows, [
    [-2, -4, -6],
    [-8, -10, -12],
  ]);
  ui.input("la-operation", "power");
  assert.notEqual(ui.error, "");
  ui.input("la-a", [
    [1, 2],
    [3, 4],
  ]).good();
  assert.deepEqual(ui.table.rows, [
    [7, 10],
    [15, 22],
  ]);
});

test("all linear transformation presets respect determinant composition", () => {
  const ui = harness("transform");
  for (const [kind, determinant] of [
    ["shear", 1],
    ["rotation", 1],
    ["reflection", -1],
    ["collapse", 0],
  ]) {
    ui.input("la-transform", kind).input("la-amount", 0.7).good();
    near(ui.table.rows[0][1], determinant);
    near(ui.table.rows[1][1], determinant * 2);
  }
});

test("inverse and Cramer agree in 2 to 5 dimensions; singular cases recover", () => {
  const ui = harness("inverse");
  for (let n = 2; n <= 5; n++) {
    const A = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) =>
        i === j ? i + 2 : j === i + 1 ? 1 : 0,
      ),
    );
    const solution = Array.from({ length: n }, (_, i) => i - 1),
      b = A.map((row) => [row.reduce((sum, x, j) => sum + x * solution[j], 0)]);
    ui.input("la-a", A).input("la-b", b).good();
    ui.table.rows.forEach((row, i) => {
      near(row[2], solution[i]);
      near(row[3], solution[i]);
    });
  }
  ui.input("la-a", [
    [1, 1],
    [2, 2],
  ])
    .input("la-b", [[2], [4]])
    .good();
  assert.match(ui.metrics.detail, /无穷多解/);
  ui.input("la-b", [[2], [5]]).good();
  assert.match(ui.metrics.detail, /无解/);
});

test("block multiplication supports rectangular dimensions and slider reduction", () => {
  const ui = harness("blocks");
  ui.input("la-a", [
    [1, 2, 3],
    [4, 5, 6],
  ]).input("la-b", [
    [7, 8],
    [9, 10],
    [11, 12],
  ]);
  for (const split of [1, 2]) {
    ui.input("la-split", split).good();
    assert.deepEqual(ui.table.rows, [
      [58, 64],
      [139, 154],
    ]);
  }
  ui.input("la-a", [[1, 2]])
    .input("la-b", [[3], [4]])
    .good();
  assert.equal(ui.element("la-split").value, "1");
  assert.deepEqual(ui.table.rows, [[11]]);
});

test("elimination steps clamp when the input changes and support rectangular rank", () => {
  const ui = harness("elimination");
  ui.input("la-step", 100).good();
  ui.input("la-a", [
    [1, 0, 2],
    [0, 1, 3],
  ]).good();
  assert.match(ui.metrics.headline, /2/);
  ui.input("la-a", [
    [0, 0],
    [0, 0],
  ]).good();
  assert.match(ui.metrics.headline, /0/);
  assert.ok(+ui.element("la-step").value <= +ui.element("la-step").max);
});

test("refresh restores dynamic slider positions after deriving bounds without overwriting the saved value", () => {
  const elimination = harness("elimination").input("la-step", 8).good();
  assert.equal(elimination.element("la-step").value, "8");
  const five = Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 5 }, (_, j) => (i === j ? i + 2 : 0)),
  );
  const cofactors = harness("cofactors")
    .input("la-a", five)
    .input("la-index", 5)
    .good();
  const blocks = harness("blocks")
    .input("la-a", five)
    .input("la-b", five)
    .input("la-split", 4)
    .good();
  for (const [id, previous, slider, expected] of [
    ["elimination", elimination, "la-step", "8"],
    ["cofactors", cofactors, "la-index", "5"],
    ["blocks", blocks, "la-split", "4"],
  ]) {
    const restored = harness(id, previous.saved).good();
    assert.equal(restored.element(slider).value, expected, id);
    assert.equal(restored.element(slider + "-value").textContent, expected, id);
    assert.equal(restored.saved[slider], expected, id);
    assert.equal(
      restored.saveHistory.length,
      1,
      "the preliminary bound calculation must not save",
    );
    assert.equal(restored.saveHistory[0][slider], expected, id);
    assert.deepEqual(restored.table, previous.table, id);
    assert.deepEqual(restored.metrics, previous.metrics, id);
  }
});

test("three system presets and rectangular systems display the correct ranks", () => {
  const ui = harness("systems");
  for (const [kind, headline, ranks] of [
    ["unique", "唯一解", [2, 2, 0]],
    ["infinite", "无穷多解", [1, 1, 1]],
    ["none", "无解", [1, 2, "无解"]],
  ]) {
    ui.input("la-case", kind).good();
    assert.equal(ui.metrics.headline, headline);
    assert.deepEqual(ui.table.rows[0], ranks);
  }
  ui.input("la-a", [[1, 2, 3, 4, 5]])
    .input("la-b", [[6]])
    .good();
  assert.deepEqual(ui.table.rows[0], [1, 1, 4]);
  ui.input("la-a", [[1], [2], [3], [4], [5]])
    .input("la-b", [[2], [4], [6], [8], [10]])
    .good();
  assert.deepEqual(ui.table.rows[0], [1, 1, 0]);
});

test("nullspace vectors are used as columns and every generated solution satisfies Ax=b", () => {
  const ui = harness("nullspace")
    .input("la-solution-example", "two-free")
    .good();
  for (const t of [-2, 0, 1.5]) {
    ui.input("la-free", t).good();
    const x = ui.table.rows.map((row) => [row[1]]);
    assert.deepEqual(
      LA.multiply(
        [
          [1, 2, -1],
          [2, 4, -2],
        ],
        x,
      ),
      [[1], [2]],
    );
    assert.equal(x.length, 3);
  }
  ui.input("la-b", [[1], [3]]).good();
  assert.equal(ui.metrics.headline, "无解");
  ui.input("la-a", [
    [1, 0],
    [0, 1],
  ])
    .input("la-b", [[2], [3]])
    .good();
  assert.match(ui.metrics.headline, /0 个自由参数/);
  assert.deepEqual(ui.table.rows, [
    [1, 2],
    [2, 3],
  ]);
});

test("solution-line lesson moves the solution while preserving each original equation", () => {
  const ui = harness("nullspace");
  ui.input("la-free", 1.5).good();
  assert.deepEqual(ui.table.rows, [
    [1, 0.5],
    [2, 1.5],
  ]);
  assert.match(ui.html, /代回原方程/);
  ui.input("la-solution-example", "homogeneous").good();
  assert.deepEqual(ui.table.rows, [
    [1, -1.5],
    [2, 1.5],
  ]);
  ui.input("la-solution-example", "unique").good();
  assert.deepEqual(ui.table.rows, [
    [1, 1],
    [2, 1],
  ]);
  assert.equal(ui.element("la-free").disabled, true);
});

test("Cramer replacement selection and inverse journey preserve the same solution", () => {
  const ui = harness("inverse");
  ui.input("la-cramer-col", 2).good();
  assert.match(ui.html, /第 2 列对应 x2/);
  near(ui.table.rows[1][2], 0.6);
  ui.input("la-inverse-mode", "undo").good();
  for (let stage = 0; stage < 3; stage++) {
    ui.input("la-inverse-stage", stage).good();
    assert.equal(ui.metrics.headline, ["给定 b", "A⁻¹b = x", "Ax = b"][stage]);
    near(ui.table.rows[0][3], 0.2);
  }
});

test("span membership uses original pivot columns and handles the zero space", () => {
  const ui = harness("space");
  assert.deepEqual(ui.table.rows[0], [2, "是"]);
  ui.input("la-v", [[2], [3], [1]]).good();
  assert.deepEqual(ui.table.rows[0], [2, "否"]);
  ui.input("la-a", [
    [0, 0],
    [0, 0],
  ])
    .input("la-v", [[0], [0]])
    .good();
  assert.deepEqual(ui.table.rows[0], [0, "是"]);
  assert.match(ui.html, /基为空集/);
});

test("every matrix editor clears errors and results after a corrected parse", () => {
  for (const id of ids.filter((id) => id !== "transform")) {
    const ui = harness(id),
      original = ui.element("la-a").value;
    for (const invalid of ["", "1 2\n3", "1 x\n3 4", "1/0 2\n3 4"]) {
      ui.input("la-a", invalid);
      assert.notEqual(
        ui.error,
        "",
        id + " invalid input must explain the problem",
      );
      assert.equal(ui.html, "");
      ui.input("la-a", original).good();
    }
  }
});
