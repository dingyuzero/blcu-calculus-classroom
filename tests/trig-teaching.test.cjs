const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const Trig = require("../dist/trig-core.js");

function harness(initial = {}, width = 800) {
  const nodes = new Map();
  function node(id) {
    if (!nodes.has(id)) {
      const ends = [{ textContent: "" }, { textContent: "" }],
        listeners = {};
      const item = {
        value: "",
        innerHTML: "",
        textContent: "",
        hidden: false,
        disabled: false,
        min: "",
        max: "",
        dataset: {},
        clientWidth: width,
        classList: { add() {}, remove() {} },
        closest() {
          return this;
        },
        querySelectorAll() {
          return ends;
        },
        addEventListener(type, fn) {
          (listeners[type] ||= []).push(fn);
        },
        dispatchEvent(event) {
          for (const fn of listeners[event.type] || []) fn(event);
        },
        remove() {},
        insertAdjacentHTML() {},
      };
      nodes.set(id, item);
    }
    return nodes.get(id);
  }
  const context = {
    Trig,
    purple: "#7454bd",
    orange: "#d88d51",
    teal: "#389c96",
    esc: (s) =>
      String(s).replace(
        /[<>&]/g,
        (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c],
      ),
    fmt: (x, n = 4) =>
      Number.isFinite(x) ? String(Number(x.toFixed(n))) : "未定义",
    $: node,
    $$: () => [],
    activeTitle: () => "三角函数教学",
    range(id, label, value) {
      if (node("#" + id).value === "") node("#" + id).value = String(value);
      return "";
    },
    select(id, label, options) {
      if (node("#" + id).value === "") node("#" + id).value = options[0][0];
      return "";
    },
    metric: () => "",
    setMath() {},
    setDataTable() {},
    values() {},
    timer: null,
    LessonGuide: {
      install(config) {
        context.guide = config;
      },
      say(text) {
        context.feedback = text;
      },
    },
  };
  context.num = (id) => Number(node("#" + id).value);
  for (const [id, value] of Object.entries(initial))
    node("#" + id).value = String(value);
  vm.createContext(context);
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../dist/trig-labs.js"), "utf8"),
    context,
  );
  context.trigSetup = () => {};
  context.trigBind = (draw) => {
    context.draw = draw;
    draw();
  };
  context.trigMetrics = (html) => {
    context.details = html;
  };
  return { context, node, plot: node("#plot") };
}

test("phase shift moves the same value left and reaches cosine at pi/2", () => {
  const { context: c } = harness();
  for (const theta of [-Math.PI, -2, -0.3, 0, 1, Math.PI / 2, Math.PI]) {
    const original = c.trigTeachingPhase(theta, 0);
    for (const shift of [0, Math.PI / 6, Math.PI / 2]) {
      const p = c.trigTeachingPhase(theta, shift);
      assert.equal(p.source[0], theta, "the original point does not move");
      assert.equal(p.source[0], original.source[0]);
      assert.equal(
        p.source[1],
        original.source[1],
        "changing shift preserves the original height",
      );
      assert.equal(p.target[0], theta - shift);
      assert.ok(Math.abs(p.source[0] - p.target[0] - shift) < 1e-12);
      assert.equal(p.source[1], p.target[1]);
      assert.ok(Math.abs(p.source[1] - Math.sin(p.source[0])) < 1e-12);
      assert.ok(Math.abs(p.target[1] - Math.sin(p.target[0] + shift)) < 1e-12);
      if (shift === Math.PI / 2)
        assert.ok(Math.abs(p.target[1] - Math.cos(p.target[0])) < 1e-12);
      for (const point of [p.source, p.target])
        assert.ok(point[0] <= 1.5 * Math.PI && point[0] >= -1.5 * Math.PI);
    }
  }
  const peak = c.trigTeachingPhase(Math.PI / 2, Math.PI / 2);
  assert.equal(peak.source[0], Math.PI / 2);
  assert.equal(peak.source[1], 1);
  assert.equal(peak.target[0], 0);
  assert.equal(peak.target[1], 1);
});

test("period comparison chooses a visible partner exactly one period away", () => {
  const { context: c } = harness();
  for (const key of Trig.keys)
    for (const theta of [-Math.PI, -0.9, 0, 1.2, Math.PI]) {
      const p = c.trigTeachingPeriod(key, theta, -2 * Math.PI, 2 * Math.PI);
      assert.ok(p.other >= -2 * Math.PI && p.other <= 2 * Math.PI);
      assert.ok(Math.abs(Math.abs(p.other - theta) - p.period) < 1e-12);
      const a = Trig.value(key, theta),
        b = Trig.value(key, p.other);
      assert.equal(Number.isFinite(a), Number.isFinite(b));
      if (Number.isFinite(a))
        assert.ok(Math.abs(a - b) < 1e-10 * Math.max(1, Math.abs(a)));
    }
});

test("sine lesson legend follows the mode and the selected result curve color", () => {
  const { context: c, node } = harness({
    "sine-mode": "shift",
    "trig-kind": "sec",
  });
  c.trigSine();
  assert.match(node(".legend").innerHTML, /固定取点/);
  node("#sine-mode").value = "combine";
  c.draw();
  assert.match(node(".legend").innerHTML, /上图 sin θ/);
  assert.match(node(".legend").innerHTML, /上图 cos θ/);
  assert.match(
    node(".legend").innerHTML,
    /--teal:#497bad[^>]*>下图结果：sec θ/,
  );
  assert.doesNotMatch(node(".legend").innerHTML, /平移|固定取点/);
  node("#trig-kind").value = "cot";
  c.draw();
  assert.match(
    node(".legend").innerHTML,
    /--teal:#b65d85[^>]*>下图结果：cot θ/,
  );
  node("#sine-mode").value = "shift";
  c.draw();
  assert.match(node(".legend").innerHTML, /同一点的水平移动路径/);
});

test("coordinate exchange ends at the reflected point and crosses y=x halfway", () => {
  const { context: c } = harness();
  for (const [a, b] of [
    [Math.PI / 6, 0.5],
    [2, -4],
    [-1, -3],
    [1, 1],
  ]) {
    const start = c.trigTeachingReflection(a, b, 0),
      mid = c.trigTeachingReflection(a, b, 0.5),
      end = c.trigTeachingReflection(a, b, 1);
    assert.equal(start[0], a);
    assert.equal(start[1], b);
    assert.equal(mid[0], mid[1]);
    assert.equal(end[0], b);
    assert.equal(end[1], a);
    assert.equal(end[0] + end[1], start[0] + start[1]);
  }
});

test("steep positive and negative derivatives stay in view and match the slope triangle", () => {
  const { context: c } = harness();
  const cases = [
    ["tan", false, 1.2],
    ["cot", false, 0.1],
    ["sec", false, 1.5],
    ["sin", true, 0.99],
    ["cos", true, -0.99],
    ["sec", true, -1.05],
    ["csc", true, 1.05],
  ];
  for (const [key, inv, x] of cases) {
    const t = c.trigTeachingTangent(key, inv, x);
    assert.ok(Math.abs(t.slope) < t.slopeExtent, `${key}: slope is visible`);
    assert.ok(Math.abs(t.value) < t.valueExtent);
    assert.ok(Math.abs(t.value + t.dy) < t.valueExtent);
    assert.ok(
      Math.abs(t.dy / t.dx - t.slope) < 1e-10 * Math.max(1, Math.abs(t.slope)),
    );
    assert.ok(Math.abs(x + t.dx) <= t.limit);
  }
  const vertical = c.trigTeachingTangent("sin", true, 1);
  assert.ok(Number.isFinite(vertical.value));
  assert.ok(!Number.isFinite(vertical.slope));
});

test("all seven lessons provide working comparison presets and dynamic SVG feedback", () => {
  for (const render of [
    "trigCircle",
    "trigGraphs",
    "trigSine",
    "trigIdentities",
    "trigInverse",
    "trigCompose",
    "trigCalculus",
  ]) {
    const { context: c, plot, node } = harness();
    c[render]();
    assert.equal(c.guide.presets.length, 3, render);
    const presets = c.guide.presets;
    const images = [];
    for (const preset of presets) {
      for (const [id, value] of preset.values) node("#" + id).value = value;
      c[render]();
      assert.match(plot.innerHTML, /<svg /, render);
      assert.doesNotMatch(plot.innerHTML, /NaN|Infinity/, render);
      assert.ok(c.feedback.length > 20, render);
      images.push(plot.innerHTML);
    }
    assert.ok(new Set(images).size >= 2, render + " must visibly change");
  }
});

test("unit square path stays fixed and the other two areas change with angle", () => {
  const {
    context: c,
    plot,
    node,
  } = harness({ identity: "circle", theta: 15, "identity-view": 2 });
  const render = () => {
    c.trigIdentities();
    const match = plot.innerHTML.match(/<path d="([^"]+)" fill="#e0f4ee"/);
    assert.ok(match);
    return match[1];
  };
  const first = render(),
    firstHTML = plot.innerHTML;
  node("#theta").value = "75";
  assert.equal(render(), first);
  assert.notEqual(plot.innerHTML, firstHTML);
  for (const mode of ["sec", "csc"]) {
    node("#identity").value = mode;
    node("#theta").value = "30";
    c.trigIdentities();
    assert.doesNotMatch(
      plot.innerHTML,
      /<rect x="60" y="462"/,
      "no normalized area strip in " + mode,
    );
  }
});

test("paired plots retain every selectable y range and the six-plot overview", () => {
  for (const height of [
    "fit",
    "1.2",
    "2",
    "3",
    "4",
    "5",
    "6",
    "10",
    "20",
    "50",
  ]) {
    const {
      context: c,
      plot,
      node,
    } = harness({ "graph-comparison": "cossec", theta: 85, height: height });
    c.trigGraphs();
    assert.equal(plot.dataset.sceneItems, "2");
    assert.doesNotMatch(plot.innerHTML, /NaN|Infinity/);
    node("#graph-comparison").value = "overview";
    c.trigGraphs();
    assert.equal(plot.dataset.sceneItems, "6");
  }
});

test("inverse secant and cosecant sliders remain on the selected valid interval", () => {
  for (const key of ["sec", "csc"])
    for (const branch of ["positive", "negative"]) {
      const { context: c, node } = harness({
        "trig-kind": key,
        "derivative-family": "inverse",
        "derivative-branch": branch,
        "trig-point": 0,
      });
      c.trigCalculus();
      const input = node("#trig-point");
      assert.ok(Math.abs(Number(input.value)) >= 1);
      if (branch === "positive") {
        assert.equal(input.min, 1);
        assert.equal(input.max, 4);
      } else {
        assert.equal(input.min, -4);
        assert.equal(input.max, -1);
      }
    }
});

test("all function choices and endpoint cases render finite SVG coordinates on narrow screens", () => {
  const cases = [];
  for (const key of Trig.keys) {
    for (const theta of [-180, -90, 0, 30, 90, 180, 270]) {
      cases.push(["trigCircle", { "trig-kind": key, theta }]);
      cases.push(["trigCompose", { "trig-kind": key, theta }]);
      cases.push([
        "trigSine",
        {
          "trig-kind": key,
          theta: Math.min(theta, 180),
          "sine-mode": "combine",
        },
      ]);
    }
    for (const branch of ["positive", "negative"]) {
      const [lo, hi] = Trig.angleBounds(key, branch === "negative");
      for (const theta of [lo, hi])
        cases.push([
          "trigInverse",
          {
            "trig-kind": key,
            "inverse-branch": branch,
            theta,
            "inverse-swap": 1,
          },
        ]);
    }
    for (const family of ["forward", "inverse"])
      for (const x of [-4, -1, -0.95, 0, 0.95, 1, 4])
        cases.push([
          "trigCalculus",
          { "trig-kind": key, "derivative-family": family, "trig-point": x },
        ]);
  }
  for (const [render, values] of cases) {
    const { context: c, plot } = harness(values, 390);
    c[render]();
    assert.doesNotMatch(
      plot.innerHTML,
      /(?:NaN|Infinity)/,
      render + JSON.stringify(values),
    );
    assert.ok(c.feedback, render);
  }
});
