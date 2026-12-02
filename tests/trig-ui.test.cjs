const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Trig = require("../dist/trig-core.js");

function drawingHarness() {
  const plot = { innerHTML: "", dataset: {}, clientWidth: 800 },
    nodes = new Map([["#plot", plot]]),
    context = {
      Trig,
      LessonGuide: { install() {}, say() {} },
      purple: "#7454bd",
      orange: "#d88b31",
      teal: "#318b88",
      esc: String,
      fmt: (value, digits = 4) => String(Number(value.toFixed(digits))),
      activeTitle: () => "图形检查",
      $: (selector) => {
        if (!nodes.has(selector))
          nodes.set(selector, {
            value: "",
            textContent: "",
            classList: { add() {} },
            closest() {
              return this;
            },
            querySelectorAll() {
              return [{ textContent: "" }, { textContent: "" }];
            },
            addEventListener() {},
          });
        return nodes.get(selector);
      },
      $$: () => [],
      range: () => "",
      select: () => "",
      metric: () => "",
      setMath() {},
      setDataTable() {},
      values() {},
    };
  context.num = (id) => Number(context.$("#" + id).value);
  vm.createContext(context);
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../dist/trig-labs.js"), "utf8"),
    context,
  );
  context.trigSetup = () => {};
  context.trigBind = (draw) => draw();
  context.trigMetrics = () => {};
  return { context, plot, nodes };
}

test("shared SVG axes keep a bounded, readable set of ticks at every scale", () => {
  const { context, plot } = drawingHarness();
  for (const extent of [0.000001, 0.03, 4, 68, 1000000, 1e12]) {
    const ticks = context.trigAxisTicks(-extent, extent, 465);
    assert.ok(
      ticks.length >= 3 && ticks.length <= 9,
      `${extent}: ${ticks.length}`,
    );
    assert.equal(new Set(ticks.map((t) => t.label)).size, ticks.length);
    assert.ok(ticks.every((t) => t.value >= -extent && t.value <= extent));
    for (const tick of ticks)
      assert.ok(
        Math.abs(Number(tick.label) - tick.value) <= extent * 1e-9,
        `tick label ${tick.label} should locate ${tick.value}`,
      );
    const drawing = context.trigDrawing(620, 570);
    drawing.frame(78, 42, 465, 465, -extent, extent, -extent, extent);
    drawing.finish();
    assert.ok((plot.innerHTML.match(/<path /g) || []).length <= 20);
    assert.ok(plot.innerHTML.length < 12000);
    assert.doesNotMatch(plot.innerHTML, /NaN|Infinity/);
  }
});

test("six-function graphs render every selectable ordinate range", () => {
  const { context, plot } = drawingHarness();
  context.$("#theta").value = "30";
  context.$("#cycles").value = "2";
  context.$("#graph-comparison").value = "overview";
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
    context.$("#height").value = height;
    context.trigGraphs();
    assert.equal(plot.dataset.sceneItems, "6");
    assert.doesNotMatch(plot.innerHTML, /NaN|Infinity/);
    assert.ok((plot.innerHTML.match(/<path /g) || []).length < 180);
  }
});

test("SVG paths preserve geometry within a large-coordinate viewport", () => {
  const { context, plot } = drawingHarness();
  const drawing = context.trigDrawing(620, 570),
    frame = drawing.frame(60, 30, 480, 480, -1e9, 1e9, -1e9, 1e9);
  frame.path(
    [
      [0, 0],
      [5e8, 7.5e8],
      [-5e8, -7.5e8],
    ],
    "#123456",
    3,
  );
  drawing.finish();
  assert.match(
    plot.innerHTML,
    /d="M300\.000,270\.000L420\.000,90\.000L180\.000,450\.000"[^>]*stroke="#123456"/,
  );
  assert.doesNotMatch(plot.innerHTML, /NaN|Infinity/);
});

test("phase-shift overlay places radian labels below its single shared graph", () => {
  const { context, plot } = drawingHarness();
  context.$("#theta").value = "30";
  context.$("#trig-kind").value = "sec";
  context.$("#sine-mode").value = "shift";
  context.$("#sine-shift").value = "90";
  context.trigSine();
  const labelHeights = [
    ...plot.innerHTML.matchAll(/<text[^>]* y="([\d.]+)"[^>]*>π\/2<\/text>/g),
  ].map((match) => Number(match[1]));
  assert.equal(labelHeights.length, 1);
  assert.ok(labelHeights[0] > 288 && labelHeights[0] < 345);
});
