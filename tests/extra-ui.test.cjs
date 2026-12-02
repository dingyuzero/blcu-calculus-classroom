const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Calc = require("../dist/math-core.js");
const CalcExtra = require("../dist/math-extra.js");

function harness(values = {}, width = 720, height = 440) {
  const nodes = new Map(),
    graphs = [],
    points = [],
    segments = [];
  let box, table, metrics;
  const context = {
    Calc,
    CalcExtra,
    LessonGuide: {
      install() {},
      say(text) {
        context.lessonText = text;
      },
    },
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
    segment(...args) {
      segments.push(args);
    },
    area() {},
    point: (x, y, ...extra) => {
      points.push([x, y, ...extra]);
      return { setAttribute() {} };
    },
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
    points,
    segments,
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

test("affine transformations track the original point through scaling and translation", () => {
  const h = harness({
    "base-function": "square",
    amplitude: "-2",
    frequency: "2",
    horizontal: "1",
    vertical: "3",
  });
  h.context.transformLab();
  assert.deepEqual(
    h.points.map((p) => p.slice(0, 2)),
    [
      [1, 1],
      [1.5, 1],
    ],
  );
  assert.ok(Math.abs(h.graphs[0](1.5) - 1) < 1e-12);
});
test("inverse exchange moves through the perpendicular bisector and reaches the reflected point", () => {
  for (const t of [0, 0.5, 1]) {
    const h = harness({
      "inverse-pair": "square",
      "inverse-point": "2",
      "inverse-swap": String(t),
    });
    h.context.inverseLab();
    assert.deepEqual(h.points[1].slice(0, 2), [2 + 2 * t, 4 - 2 * t]);
    assert.equal(h.points[1][0] + h.points[1][1], 6);
  }
});
test("accumulation compares the added area per width with the endpoint height", () => {
  const errors = [];
  for (const dx of [0.5, 0.05, 0.02]) {
    const h = harness({
      "acc-kind": "linear",
      "acc-base": "0",
      "acc-end": "1",
      "acc-dx": String(dx),
    });
    h.context.accumulationLab();
    const start = h.points.find((p) => p[4] === "F(x)"),
      end = h.points.find((p) => p[4] === "F(x+Δx)");
    const quotient = (end[1] - start[1]) / dx;
    assert.ok(Math.abs(quotient - (1 + dx / 2)) < 1e-12);
    errors.push(Math.abs(quotient - 1));
  }
  assert.ok(errors[2] < errors[1] && errors[1] < errors[0]);
});
test("Taylor error envelopes use each plotted x rather than a constant bound at the probe", () => {
  const h = harness({
    "error-kind": "exp",
    "error-center": "0",
    "error-order": "3",
    "error-probe": "1",
  });
  h.context.taylorErrorLab();
  const [error, upper, lower] = h.graphs;
  for (const x of [-0.1, 0, 0.2, 0.7, 1, 1.1]) {
    const expected = (Math.exp(Math.max(0, x)) * Math.abs(x) ** 4) / 24;
    assert.ok(Math.abs(upper(x) - expected) < 1e-12);
    assert.ok(Math.abs(lower(x) + expected) < 1e-12);
    assert.ok(Math.abs(error(x)) <= upper(x) + 1e-12);
  }
  assert.ok(upper(0.2) < upper(1));
});

test("sequence feedback distinguishes points outside and inside the chosen error band", () => {
  for (const [n, epsilon, inside] of [
    [2, 0.01, false],
    [100, 0.02, true],
  ]) {
    const h = harness({
      "sequence-kind": "euler",
      "sequence-count": String(n),
      "sequence-epsilon": String(epsilon),
    });
    h.context.sequenceLab();
    const actualInside = Math.abs((1 + 1 / n) ** n - Math.E) < epsilon;
    assert.equal(actualInside, inside);
    assert.match(h.context.lessonText, inside ? /已进入/ : /还未进入/);
    assert.equal(h.points.at(-1)[2], inside ? "teal" : "orange");
  }
});

test("added area endpoints and derivative slope markers remain in view at slider limits", () => {
  for (const kind of ["sin", "square", "linear", "exp"]) {
    const h = harness({ "acc-kind": kind, "acc-end": "3", "acc-dx": "0.5" });
    h.context.accumulationLab();
    for (const [x, y] of h.points)
      assert.ok(
        x > h.box[0] && x < h.box[2] && y < h.box[1] && y > h.box[3],
        kind,
      );
  }
  for (const kind of ["cubic", "sin", "square", "exp"]) {
    for (const a of [-2.5, 2.5]) {
      const h = harness({ "graph-kind": kind, "graph-point": String(a) });
      h.context.derivativeGraphLab();
      for (const [x, y] of h.points)
        assert.ok(
          x >= h.box[0] && x <= h.box[2] && y < h.box[1] && y > h.box[3],
          kind,
        );
    }
  }
});

test("Newton feedback explains a horizontal tangent instead of asking to click a disabled step", () => {
  const h = harness({
    "root-kind": "square",
    "root-start": "0",
    "root-steps": "1",
  });
  h.context.newtonLab();
  assert.equal(h.context.$("#next-root").disabled, true);
  assert.match(h.context.lessonText, /导数/);
  assert.doesNotMatch(h.context.lessonText, /点“再迭代一步”/);
});

test("Newton final display step offers a new starting point when stepping is complete", () => {
  const h = harness({
    "root-kind": "cubic",
    "root-start": "-3",
    "root-steps": "8",
  });
  h.context.newtonLab();
  assert.equal(h.context.$("#next-root").disabled, true);
  assert.match(h.context.lessonText, /已展示 8 步/);
  assert.doesNotMatch(h.context.lessonText, /再走一步/);
});
