const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Calc = require("../dist/math-core.js");
const CalcExtra = require("../dist/math-extra.js");

function harness(values = {}, width = 720, height = 440) {
  const nodes = new Map(),
    graphs = [];
  let box, table, metrics;
  const context = {
    Calc,
    CalcExtra,
    purple: "purple",
    orange: "orange",
    teal: "teal",
    $: (selector) => {
      if (!nodes.has(selector))
        nodes.set(selector, {
          value: values[selector.slice(1)] ?? "",
          clientWidth: width,
          clientHeight: height,
          textContent: "",
        });
      return nodes.get(selector);
    },
    fmt: (n, digits = 4) => String(Number(n.toFixed(digits))),
    scaffold() {},
    metric: () => "",
    range: (id, label, value) => field(id, value),
    number: (id, label, value) => field(id, value),
    select: (id, label, options) => field(id, options[0][0]),
    initBoard: (bounds) => {
      box = bounds;
      assert.ok(box.every(Number.isFinite));
      assert.ok(box[0] < box[2] && box[1] > box[3]);
    },
    curve: (f) => graphs.push(f),
    line() {},
    segment() {},
    area() {},
    point: () => ({ setAttribute() {} }),
    rectanglePaths() {},
    scene: { data() {} },
    values: (headline, detail) => {
      metrics = { headline, detail };
    },
    setMath() {},
    setDataTable: (headers, rows) => {
      table = { headers, rows };
    },
  };
  function field(id, value) {
    context.$("#" + id).value = values[id] ?? String(value);
    return "";
  }
  vm.createContext(context);
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../dist/extra-labs.js"), "utf8"),
    context,
  );
  context.extraBind = (draw) => {
    draw();
    return draw;
  };
  return {
    context,
    get box() {
      return box;
    },
    get table() {
      return table;
    },
    get metrics() {
      return metrics;
    },
    graphs,
  };
}

test("all twelve supplementary calculus demonstrations produce finite views and result tables", () => {
  for (const name of [
    "transformLab",
    "inverseLab",
    "epsilonLab",
    "sequenceLab",
    "derivativeGraphLab",
    "newtonLab",
    "accumulationLab",
    "quadratureLab",
    "taylorErrorLab",
    "geometricLab",
    "forgettingLab",
    "logisticLab",
  ]) {
    const h = harness();
    h.context[name]();
    assert.ok(h.box, name);
    assert.ok(h.metrics.headline, name);
    assert.ok(h.table.rows.length, name);
  }
});

test("inverse-function geometry uses equal coordinate units on desktop and phone plots", () => {
  for (const [width, height] of [
    [720, 440],
    [360, 440],
  ])
    for (const pair of ["square", "exp", "ten", "two"])
      for (const a of [0, 1, 2]) {
        const h = harness(
          { "inverse-pair": pair, "inverse-point": String(a) },
          width,
          height,
        );
        h.context.inverseLab();
        const [left, top, right, bottom] = h.box,
          pixelsPerX = width / (right - left),
          pixelsPerY = height / (top - bottom),
          [f, inverse] = h.graphs;
        assert.ok(Math.abs(pixelsPerX / pixelsPerY - 1) < 1e-12);
        assert.ok(Math.abs(inverse(f(a)) - a) < 1e-12);
        for (const value of [a, f(a)])
          assert.ok(
            value >= left && value <= right && value >= bottom && value <= top,
          );
      }
});

test("accumulation and quadrature views retain signed integrals and analytic comparisons", () => {
  const accumulation = harness({
    "acc-kind": "square",
    "acc-base": "2",
    "acc-end": "-1",
  });
  accumulation.context.accumulationLab();
  assert.equal(Number(accumulation.metrics.headline), -3);
  for (const method of ["mid", "trapezoid", "simpson"]) {
    const h = harness({
      "quad-kind": "linear",
      "quad-a": "-2",
      "quad-b": "2",
      "quad-n": "40",
      "quad-method": method,
    });
    h.context.quadratureLab();
    for (const row of h.table.rows) assert.ok(Math.abs(row[1]) < 1e-12);
  }
});
