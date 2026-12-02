const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const LA = require("../dist/linear-core.js");
const teaching = require("../dist/linear-basic-teaching.js");
const plain = (value) => JSON.parse(JSON.stringify(value));
const matrixText = (A) => A.map((row) => row.join(" ")).join("\n");
const near = (value, expected) =>
  assert.ok(
    Math.abs(value - expected) <= 1e-10 * Math.max(1, Math.abs(expected)),
    value + " != " + expected,
  );
const A = [
  [1, 2, 3],
  [0, 4, 5],
  [1, 0, 6],
];

test("selected a12 exposes the actual deleted row/column, minor, checkerboard sign and contribution", () => {
  const before = plain(A),
    term = teaching.cofactor(A, 0, 1);
  assert.deepEqual(term.minor, [
    [0, 5],
    [1, 6],
  ]);
  assert.equal(term.element, 2);
  assert.equal(term.minorDet, -5);
  assert.equal(term.sign, -1);
  assert.equal(term.cofactor, 5);
  assert.equal(term.contribution, 10);
  assert.deepEqual(A, before);
});

test("each row and column expansion sums to the same determinant in orders two through five", () => {
  for (let n = 2; n <= 5; n++) {
    const matrix = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i + 1) ** j),
    );
    const expected = Array.from({ length: n }, (_, i) => i).reduce(
      (product, i) =>
        product *
        Array.from({ length: n - i - 1 }, (_, j) => j + 1).reduce(
          (p, x) => p * x,
          1,
        ),
      1,
    );
    for (const direction of ["row", "column"])
      for (let index = 0; index < n; index++) {
        const terms = teaching.expansion(matrix, direction, index);
        near(
          terms.reduce((sum, term) => sum + term.contribution, 0),
          expected,
        );
        assert.ok(
          terms.every((term) =>
            direction === "row" ? term.row === index : term.column === index,
          ),
        );
      }
  }
});

test("moving the default block boundary redistributes visible contributions while retaining AB", () => {
  const left = [
      [1, 2, 3],
      [4, 5, 6],
    ],
    right = [
      [1, 2],
      [2, 1],
      [1, 1],
    ];
  const first = teaching.blockProduct(left, right, 1, 0, 0),
    second = teaching.blockProduct(left, right, 2, 0, 0);
  assert.deepEqual(first.result, [
    [8, 7],
    [20, 19],
  ]);
  assert.deepEqual(first.result, second.result);
  assert.deepEqual([first.firstValue, first.secondValue], [1, 7]);
  assert.deepEqual([second.firstValue, second.secondValue], [5, 3]);
  assert.deepEqual(
    first.firstTerms.map((term) => term.index),
    [0],
  );
  assert.deepEqual(
    second.secondTerms.map((term) => term.index),
    [2],
  );
});

test("every rectangular block partition reconstructs the full matrix product", () => {
  for (let inner = 2; inner <= 5; inner++) {
    const left = Array.from({ length: 3 }, (_, i) =>
      Array.from({ length: inner }, (_, j) => (i - j) / 2),
    );
    const right = Array.from({ length: inner }, (_, i) => [i + 1, 2 - i]);
    const expected = LA.multiply(left, right);
    for (let split = 1; split < inner; split++)
      for (let row = 0; row < 3; row++)
        for (let column = 0; column < 2; column++) {
          const result = teaching.blockProduct(left, right, split, row, column);
          assert.deepEqual(result.result, expected);
          near(result.firstValue + result.secondValue, expected[row][column]);
          near(
            result.firstTerms
              .concat(result.secondTerms)
              .reduce((sum, term) => sum + term.product, 0),
            expected[row][column],
          );
        }
  }
});

test("matrix drawings mark cell targets, removed coordinates and actual block boundaries", () => {
  const minor = teaching.matrixSVG(A, {
    x: 20,
    y: 60,
    cell: 40,
    selected: [0, 1],
    removedRow: 0,
    removedColumn: 1,
    kind: "cofactor",
  });
  assert.equal((minor.match(/role="button"/g) || []).length, 9);
  assert.equal((minor.match(/lb-svg-deleted/g) || []).length, 4);
  assert.match(minor, /data-lb-cell="0,1" tabindex="0"/);
  const blocks = teaching.matrixSVG(A, {
    x: 20,
    y: 60,
    cell: 40,
    splitColumns: 2,
  });
  assert.match(blocks, /d="M100 55 V185"/);
  assert.match(blocks, /#fff0dc/);
  assert.match(blocks, /#eee7fa/);
});

test("column swaps, collapse and doubling change oriented volume by the predicted factors in orders 2 to 5", () => {
  for (let n = 2; n <= 5; n++) {
    const A = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) =>
        i === j ? i + 2 : j === i + 1 ? 1 : 0,
      ),
    );
    const original = plain(A),
      determinant = Array.from({ length: n }, (_, i) => i + 2).reduce(
        (p, v) => p * v,
        1,
      );
    near(LA.det(teaching.determinantAction(A, "swap")), -determinant);
    near(LA.det(teaching.determinantAction(A, "dependent")), 0);
    near(LA.det(teaching.determinantAction(A, "double")), 2 * determinant);
    assert.deepEqual(A, original);
  }
});

test("transformation frames follow basis images and distinguish A then B from B then A", () => {
  const A = teaching.transformMatrix("shear", 1),
    B = [
      [1, 0],
      [0, 2],
    ];
  assert.deepEqual(teaching.apply(A, [1, 0]), [1, 0]);
  assert.deepEqual(teaching.apply(A, [0, 1]), [1, 1]);
  assert.deepEqual(teaching.apply(A, [1, 1]), [2, 1]);
  assert.deepEqual(teaching.apply(LA.multiply(B, A), [1, 1]), [2, 2]);
  assert.deepEqual(teaching.apply(LA.multiply(A, B), [1, 1]), [3, 2]);
  for (const kind of ["rotation", "reflection"]) {
    const transformed = teaching.apply(
      teaching.transformMatrix(kind, 0.73),
      [3, 4],
    );
    near(Math.hypot(...transformed), 5);
  }
  const projection = teaching.transformMatrix("collapse", 0.8);
  assert.deepEqual(LA.multiply(projection, projection), projection);
  assert.equal(teaching.apply(projection, [3, 4])[1], 0);
});

test("visible equations preserve coefficient signs, zero rows and the actual right hand side", () => {
  assert.equal(teaching.equation([1, -1], 0), "x −y = 0");
  assert.equal(teaching.equation([0, 0], 1), "0 = 1");
  assert.equal(teaching.equation([-2, 0.5], 3), "−2x +0.5y = 3");
});

function harness(name, saved = {}, width = 760) {
  const nodes = new Map(),
    controls = [];
  let result,
    svg = "",
    error = "",
    viewbox,
    update;
  function node(id, type = "div", value = "") {
    if (nodes.has(id)) return nodes.get(id);
    const listeners = {},
      field = { hidden: false, querySelector: () => ({ textContent: "" }) };
    let current = String(value),
      maximum = 100;
    const item = {
      id,
      type,
      min: 0,
      hidden: false,
      clientWidth: width,
      get value() {
        return current;
      },
      set value(v) {
        current = String(
          type === "range" ? Math.max(+item.min, Math.min(maximum, +v)) : v,
        );
      },
      get max() {
        return maximum;
      },
      set max(v) {
        maximum = +v;
        if (type === "range") item.value = current;
      },
      closest: () => field,
      querySelector: () => ({ focus() {} }),
      addEventListener(event, callback) {
        (listeners[event] ||= []).push(callback);
      },
      dispatch(event, detail = {}) {
        for (const callback of listeners[event] || [])
          callback({
            type: event,
            target: item,
            preventDefault() {},
            ...detail,
          });
      },
    };
    nodes.set(id, item);
    if (["range", "select", "textarea", "hidden"].includes(type))
      controls.push(item);
    return item;
  }
  const context = {
    LessonGuide: { install() {}, say() {} },
    LA,
    LABasicTeaching: teaching,
    purple: "#7151b1",
    console,
    $: (selector) => node(selector.replace(/^#/, "")),
    num: (id) => +node(id).value,
    fmt: (value) => String(Number(value.toPrecision(7))),
    esc: (value) =>
      String(value).replace(
        /[&<>"']/g,
        (character) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[character],
      ),
    laHTMLMatrix: (matrix, label) => `<div>${label}</div>`,
    laMatrixInput(id, label, matrix) {
      node(id, "textarea", matrixText(matrix));
      return "";
    },
    laRead: (id) => LA.parse(node(id).value),
    laSquare(matrix) {
      assert.equal(matrix.length, matrix[0].length);
    },
    select(id, label, options) {
      node(id, "select", options[0][0]);
      return "";
    },
    range(id, label, value, min, max) {
      const item = node(id, "range", value);
      item.min = min;
      item.max = max;
      return "";
    },
    laSetup(fields) {
      for (const match of fields.matchAll(
        /<input id="([^"]+)" type="hidden" value="([^"]+)"/g,
      ))
        node(match[1], "hidden", match[2]);
    },
    laBind(draw) {
      update = () => {
        error = "";
        try {
          draw();
        } catch (e) {
          error = e.message;
        }
      };
      for (const control of controls)
        control.addEventListener(
          control.type === "select" ? "change" : "input",
          update,
        );
      update();
      for (const control of controls)
        if (saved[control.id] !== undefined) control.value = saved[control.id];
      update();
      return update;
    },
    trigDrawing(width, height) {
      viewbox = [width, height];
      svg = "";
      return {
        raw: (markup) => {
          svg += markup;
        },
        text: (...args) => {
          assert.ok(args.slice(0, 2).every(Number.isFinite));
          svg += String(args[2]);
        },
        finish() {},
      };
    },
    laResult(html, headline, detail, headers, rows) {
      result = plain({ html, headline, detail, headers, rows });
    },
  };
  const source = fs.readFileSync(
      path.join(__dirname, "../dist/linear-labs.js"),
      "utf8",
    ),
    start = source.indexOf("function " + name + "() {"),
    end = source.indexOf("\nfunction ", start + 10);
  vm.createContext(context);
  vm.runInContext(source.slice(start, end === -1 ? undefined : end), context);
  context[name]();
  const api = {
    input(id, value) {
      const item = node(id);
      item.value = Array.isArray(value) ? matrixText(value) : value;
      item.dispatch(item.type === "select" ? "change" : "input");
      return api;
    },
    choose(kind, row, column, key = null) {
      const target = {
        dataset:
          kind === "term"
            ? { lbTerm: row + "," + column }
            : { lbCell: row + "," + column },
      };
      target.closest = () => target;
      node(kind === "term" ? "la-result" : "plot").dispatch(
        key ? "keydown" : "click",
        { target, key },
      );
      return api;
    },
    good() {
      assert.equal(error, "", name + ": " + error);
      assert.ok(result);
      return api;
    },
    get result() {
      return result;
    },
    get svg() {
      return svg;
    },
    get viewbox() {
      return viewbox;
    },
    get state() {
      return Object.fromEntries(controls.map((item) => [item.id, item.value]));
    },
    getNode: node,
  };
  return api;
}

test("cofactor selection is keyboard operable, updates expansion direction and survives reload", () => {
  const page = harness("laCofactors").good();
  assert.match(page.result.html, /M<sub>12<\/sub> = -5/);
  assert.match(page.result.html, /lb-sign-board/);
  page.choose("cofactor", 2, 0, "Enter").good();
  assert.equal(page.state["la-cell"], "6");
  assert.equal(page.state["la-index"], "3");
  assert.match(page.result.html, /M<sub>31<\/sub> = -2/);
  page.input("la-direction", "column").choose("term", 0, 2, " ").good();
  assert.equal(page.state["la-index"], "3");
  assert.match(page.result.html, /按第 3 列展开/);
  const reloaded = harness("laCofactors", page.state, 390).good();
  assert.equal(reloaded.state["la-cell"], "2");
  assert.match(reloaded.result.html, /M<sub>13<\/sub> = -4/);
});

test("cofactor properties are a separate mode and preserve the determinant transformation laws", () => {
  const page = harness("laCofactors")
    .input("la-cofactor-mode", "properties")
    .good();
  assert.equal(page.getNode(".lb-expand-controls").hidden, true);
  assert.equal(page.getNode(".lb-property-controls").hidden, false);
  assert.deepEqual(page.result.rows[0].slice(1), [22, -22]);
  assert.doesNotMatch(page.result.html, /lb-sign-board|按第/);
  page.input("la-property", "scale").input("la-factor", -3).good();
  assert.deepEqual(page.result.rows[0].slice(1), [22, -66]);
  page.input("la-property", "add").input("la-factor", -1).good();
  assert.deepEqual(page.result.rows[0].slice(1), [22, 22]);
});

test("block result selection and split remain in saved controls while the full product stays fixed", () => {
  const page = harness("laBlocks").good();
  assert.deepEqual(page.result.rows, [
    [8, 7],
    [20, 19],
  ]);
  assert.match(
    page.result.html,
    /lb-part-a">1<\/span> \+ <span class="lb-part-b">7/,
  );
  page.input("la-split", 2).choose("block-result", 1, 1, "Enter").good();
  assert.equal(page.state["la-block-row"], "1");
  assert.equal(page.state["la-block-column"], "1");
  assert.match(page.result.headline, /= 19/);
  assert.match(
    page.result.html,
    /lb-part-a">13<\/span> \+ <span class="lb-part-b">6/,
  );
  const reloaded = harness("laBlocks", page.state, 390).good();
  assert.equal(reloaded.state["la-split"], "2");
  assert.match(reloaded.result.headline, /第 2 行、第 2 列 = 19/);
  assert.equal(
    (reloaded.svg.match(/data-lb-kind="block-result"/g) || []).length,
    4,
  );
});

function productSources(svg) {
  return Object.fromEntries(
    ["left", "right", "products"].map((role) => {
      const group = svg.match(
        new RegExp(`<g data-product-source="${role}"[\\s\\S]*?<\\/g><\\/g>`),
      );
      assert.ok(group, role + " source is visible in the main SVG");
      return [
        role,
        Array.from(
          group[0].matchAll(/data-product-value="([^"]+)"/g),
          (match) => Number(match[1]),
        ),
      ];
    }),
  );
}

test("clicking product cells changes the visible source row, source column and term products", () => {
  const page = harness("laMatrix", {}, 390).good();
  assert.deepEqual(productSources(page.svg), {
    left: [1, 2],
    right: [2, 1],
    products: [2, 2],
  });
  page.choose("matrix-result", 0, 1).good();
  assert.deepEqual(productSources(page.svg), {
    left: [1, 2],
    right: [0, 3],
    products: [0, 6],
  });
  assert.match(page.svg, /aria-label="A 第1行"/);
  assert.match(page.svg, /aria-label="B 第2列"/);
  assert.match(page.svg, /第 \(1,2\) 项 = 6/);
  page.choose("matrix-result", 1, 0, "Enter").good();
  assert.deepEqual(productSources(page.svg), {
    left: [0, 1],
    right: [2, 1],
    products: [0, 1],
  });
  page.input("la-operation", "reverse").choose("matrix-result", 0, 1).good();
  assert.deepEqual(productSources(page.svg), {
    left: [2, 0],
    right: [2, 1],
    products: [4, 0],
  });
  assert.match(page.svg, /aria-label="B 第1行"/);
  assert.match(page.svg, /aria-label="A 第2列"/);
  page.input("la-operation", "power").good();
  assert.deepEqual(productSources(page.svg), {
    left: [1, 2],
    right: [2, 1],
    products: [2, 2],
  });
  assert.match(page.svg, /A²/);
});

test("visible multiplication terms reconstruct every selected rectangular product in sizes two through five", () => {
  for (let rows = 2; rows <= 5; rows++)
    for (let inner = 2; inner <= 5; inner++)
      for (let columns = 2; columns <= 5; columns++) {
        const left = Array.from({ length: rows }, (_, i) =>
            Array.from({ length: inner }, (_, k) => (i + 1) * (k + 2) - 3),
          ),
          right = Array.from({ length: inner }, (_, k) =>
            Array.from({ length: columns }, (_, j) => k - j - 0.5),
          ),
          page = harness(
            "laMatrix",
            { "la-a": matrixText(left), "la-b": matrixText(right) },
            390,
          )
            .choose("matrix-result", rows - 1, columns - 1)
            .good(),
          sources = productSources(page.svg);
        assert.deepEqual(sources.left, left[rows - 1]);
        assert.deepEqual(
          sources.right,
          right.map((row) => row[columns - 1]),
        );
        sources.products.forEach((value, k) =>
          near(value, sources.left[k] * sources.right[k]),
        );
        near(
          sources.products.reduce((sum, value) => sum + value, 0),
          page.result.rows[rows - 1][columns - 1],
        );
        assert.equal(page.viewbox[0], 400);
        for (const match of page.svg.matchAll(
          /<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g,
        )) {
          const [, x, y, width, height] = match.map(Number);
          assert.ok(
            x >= 0 && x + width <= 400 + 1e-9,
            "horizontal mobile bounds",
          );
          assert.ok(
            y >= 0 && y + height <= page.viewbox[1],
            "vertical scene bounds",
          );
        }
      }
});

test("reversed rectangular products and square powers show the correct factor order", () => {
  for (let m = 2; m <= 5; m++)
    for (let n = 2; n <= 5; n++) {
      const A = Array.from({ length: m }, (_, i) =>
          Array.from({ length: n }, (_, j) => i + j + 1),
        ),
        B = Array.from({ length: n }, (_, i) =>
          Array.from({ length: m }, (_, j) => 2 * i - j),
        ),
        page = harness(
          "laMatrix",
          {
            "la-a": matrixText(A),
            "la-b": matrixText(B),
            "la-operation": "reverse",
          },
          390,
        )
          .choose("matrix-result", n - 1, n - 1)
          .good(),
        terms = productSources(page.svg);
      assert.deepEqual(terms.left, B[n - 1]);
      assert.deepEqual(
        terms.right,
        A.map((row) => row[n - 1]),
      );
      near(
        terms.products.reduce((a, b) => a + b, 0),
        LA.multiply(B, A)[n - 1][n - 1],
      );
    }
  for (let n = 2; n <= 5; n++) {
    const A = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => i - j + 0.5),
      ),
      page = harness(
        "laMatrix",
        { "la-a": matrixText(A), "la-operation": "power" },
        390,
      )
        .choose("matrix-result", n - 1, 0)
        .good(),
      terms = productSources(page.svg);
    assert.deepEqual(terms.left, A[n - 1]);
    assert.deepEqual(
      terms.right,
      A.map((row) => row[0]),
    );
    near(
      terms.products.reduce((a, b) => a + b, 0),
      LA.multiply(A, A)[n - 1][0],
    );
  }
});

test("long values fit the mobile term slots and nonproducts retain the original result scene", () => {
  const A = Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 5 }, (_, j) => (i - j + 0.123456789) * 1e12),
    ),
    page = harness(
      "laMatrix",
      { "la-a": matrixText(A), "la-b": matrixText(A) },
      390,
    ).good();
  assert.match(page.svg, /e\+1[24]/);
  assert.match(page.svg, /lengthAdjust="spacingAndGlyphs"/);
  for (const match of page.svg.matchAll(/textLength="([^"]+)"/g))
    assert.ok(+match[1] <= 352);
  for (const op of ["add", "subtract", "transpose", "scale"]) {
    page.input("la-operation", op).good();
    assert.doesNotMatch(page.svg, /data-product-source=/);
    assert.equal(page.viewbox[1], 5 * 58 + 110);
    assert.match(page.svg, /点一个结果格，追踪它的来源/);
  }
});
