const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const LA = require("../dist/linear-core.js");
const source = fs.readFileSync(
  path.join(__dirname, "../dist/linear-advanced.js"),
  "utf8",
);
const plain = (value) => JSON.parse(JSON.stringify(value));
const textOf = (A) => A.map((row) => row.join(" ")).join("\n");
const near = (a, b, tolerance = 1e-9) =>
  assert.ok(
    Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(b)),
    `${a} != ${b}`,
  );
const multiply = (A, B) =>
  A.map((row) =>
    B[0].map((_, j) => row.reduce((sum, x, k) => sum + x * B[k][j], 0)),
  );
const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
const eye = (n) =>
  Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => +(i === j)),
  );
const matrixNear = (A, B) => {
  assert.equal(A.length, B.length);
  A.forEach((row, i) => {
    assert.equal(row.length, B[i].length);
    row.forEach((x, j) => near(x, B[i][j]));
  });
};

function harness(name) {
  const controls = new Map();
  let result,
    error = "",
    matrices = [],
    drawing = [];
  const field = (id, tagName, value, options = null) => {
    const listeners = {};
    const element = {
      id,
      tagName,
      value: String(value),
      options,
      addEventListener(event, callback) {
        (listeners[event] ||= []).push(callback);
      },
      dispatch() {
        for (const callback of listeners[
          tagName === "SELECT" ? "change" : "input"
        ] || [])
          callback();
      },
    };
    controls.set(id, element);
    return "";
  };
  const frame = {
    line: (...args) => drawing.push({ kind: "line", args: plain(args) }),
    path: (...args) => drawing.push({ kind: "path", args: plain(args) }),
    point: (...args) => drawing.push({ kind: "point", args: plain(args) }),
    label() {},
  };
  const board = {
    frame: () => frame,
    text: (...args) => drawing.push({ kind: "text", args: plain(args) }),
    raw() {},
    finish() {},
  };
  const context = {
    LA,
    console,
    purple: "purple",
    orange: "orange",
    teal: "teal",
    $: (selector) => {
      const element = controls.get(selector.slice(1));
      assert.ok(element, `missing control ${selector}`);
      return element;
    },
    select: (id, label, options) =>
      field(
        id,
        "SELECT",
        options[0][0],
        options.map((pair) => pair[0]),
      ),
    range: (id, label, value) => field(id, "INPUT", value),
    laMatrixInput: (id, label, A) => field(id, "TEXTAREA", textOf(A)),
    laRead: (id) => LA.parse(controls.get(id).value),
    laSetup() {},
    laBind(draw) {
      const update = () => {
        error = "";
        result = null;
        matrices = [];
        drawing = [];
        try {
          draw();
        } catch (e) {
          error = e.message;
        }
      };
      for (const element of controls.values())
        element.addEventListener(
          element.tagName === "SELECT" ? "change" : "input",
          update,
        );
      update();
    },
    laHTMLMatrix(A, label = "") {
      matrices.push({ A: plain(A), label });
      return `<matrix>${label}</matrix>`;
    },
    laResult(html, headline, detail, headers, rows) {
      result = {
        html,
        headline,
        detail,
        headers: plain(headers),
        rows: plain(rows),
      };
    },
    laPlot: (draw) => draw(frame, board),
    trigDrawing: () => board,
    esc: (value) => String(value),
    fmt: (value) =>
      Number.isFinite(value)
        ? Number(value.toPrecision(7)).toString()
        : "未定义",
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  context[name]();
  const api = {
    context,
    input(id, value) {
      const e = controls.get(id);
      assert.ok(e);
      e.value = Array.isArray(value) ? textOf(value) : String(value);
      e.dispatch();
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
    get error() {
      return error;
    },
    get drawing() {
      return drawing;
    },
    get matrices() {
      return matrices;
    },
    get controls() {
      return controls;
    },
    matrix(label) {
      const item = matrices.find((item) => item.label === label);
      assert.ok(item, label);
      return item.A;
    },
  };
  return api;
}

test("all eight advanced laboratories and every preset produce results", () => {
  for (const [name, selector] of [
    ["laOrthogonal", "lao-example"],
    ["laEigen", "lae-example"],
    ["laSimilarity", "las-example"],
    ["laQuadratic", "laq-example"],
    ["laCompleting", "lac-example"],
    ["laBasis", "lab-example"],
    ["laLinearMap", "lam-example"],
    ["laPolynomial", "lap-basis"],
  ]) {
    const ui = harness(name).good();
    for (const option of ui.controls.get(selector).options) {
      ui.input(selector, option).good();
      for (const { A } of ui.matrices)
        for (const value of A.flat())
          assert.ok(Number.isFinite(value), `${name}/${option}`);
    }
  }
});

test("orthogonalization supports one vector, zero vectors and small projection scales", () => {
  const ui = harness("laOrthogonal")
    .input("lao-a", [[3], [4]])
    .good();
  matrixNear(ui.matrix("单位正交向量组 Q"), [[0.6], [0.8]]);
  assert.equal(
    ui.drawing.some((item) => item.kind === "point" && item.args[4] === "v₂"),
    false,
  );
  ui.input("lao-a", [
    [0, 0],
    [0, 0],
  ]).good();
  assert.match(ui.result.html, /空集 ∅/);
  assert.doesNotMatch(ui.result.html, /正交向量组<\/strong> = \{0\}/);
  ui.input("lao-a", [
    [1e-200, 1e-200],
    [0, 1e-200],
  ]).good();
  const moving = ui.drawing.find(
    (item) => item.kind === "point" && String(item.args[4]).startsWith("v₂ −"),
  );
  near(moving.args[0] / 1e-200, 0);
  near(moving.args[1] / 1e-200, 1);
  matrixNear(ui.matrix("QᵀQ"), eye(2));
});

test("Jordan matrices keep one eigendirection while scalar and complex branches are explicit", () => {
  const ui = harness("laEigen").input("lae-example", "jordan").good();
  assert.match(ui.result.html, /特征空间的维数为 1/);
  assert.equal(ui.result.rows[1][3], "");
  ui.input("lae-example", "scalar").good();
  assert.match(ui.result.html, /两个独立实特征向量/);
  ui.input("lae-example", "rotation").good();
  assert.deepEqual(
    ui.result.rows.map((row) => row.slice(1, 3)),
    [
      [0, 1],
      [0, -1],
    ],
  );
});

test("similarity preserves AP=PB in orders three through five and identifies a genuine off-diagonal entry", () => {
  const ui = harness("laSimilarity");
  for (let n = 3; n <= 5; n++) {
    const P = eye(n).map((row, i) =>
      row.map((x, j) => (j === i + 1 ? 0.25 : x)),
    );
    const D = eye(n).map((row, i) => row.map((x) => x * (i - 2)));
    const A = multiply(multiply(P, D), LA.inverse(P));
    ui.input("las-a", A).input("las-p", P).good();
    matrixNear(ui.matrix("B = P⁻¹AP"), D);
    matrixNear(ui.matrix("AP"), ui.matrix("PB"));
    assert.equal(ui.result.headline, "已经对角化");
    ui.input(
      "las-a",
      eye(n).map((row, i) => row.map((x, j) => (j === i + 1 ? 1 : x))),
    )
      .input("las-p", eye(n))
      .good();
    assert.equal(ui.result.headline, "得到新的坐标表示");
  }
  ui.input("las-a", [
    [1e15, 1],
    [0, 1],
  ])
    .input("las-p", eye(2))
    .good();
  assert.equal(ui.result.headline, "得到新的坐标表示");
});

test("quadratic inertia resolves small exact directions and decimal cancellation", () => {
  const ui = harness("laQuadratic");
  for (const [A, kind] of [
    [
      [
        [1e-14, 0],
        [0, 1],
      ],
      "正定",
    ],
    [
      [
        [-1e-14, 0],
        [0, 1],
      ],
      "不定",
    ],
    [
      [
        [0.1, 0.2],
        [0.2, 0.4],
      ],
      "半正定",
    ],
    [
      [
        [0, 0],
        [0, 0],
      ],
      "零二次型",
    ],
    [
      [
        [0, 0],
        [0, -1e-200],
      ],
      "半负定",
    ],
  ]) {
    ui.input("laq-a", A).good();
    assert.equal(ui.result.headline, kind);
  }
  for (let n = 3; n <= 5; n++) {
    const A = eye(n).map((row, i) =>
      row.map((x, j) => (i === j ? i - 2 : Math.abs(i - j) === 1 ? 0.2 : 0)),
    );
    ui.input("laq-a", A).good();
    const Q = ui.matrix("正交特征基 Q"),
      D = ui.matrix("标准形矩阵 QᵀAQ");
    matrixNear(multiply(transpose(Q), Q), eye(n));
    matrixNear(multiply(multiply(Q, D), transpose(Q)), A);
    D.forEach((row, i) =>
      row.forEach((x, j) => {
        if (i !== j) near(x, 0);
      }),
    );
  }
});

test("tiny indefinite zero-level contours retain both crossing lines", () => {
  const ui = harness("laQuadratic");
  for (const scale of [1e-200, 1, 1e200]) {
    const lines = [],
      other = [];
    ui.context.laAdvContours(
      {
        line: (a, b) => lines.push([a, b]),
        path: (...x) => other.push(x),
        point: (...x) => other.push(x),
      },
      [
        [-scale, 0],
        [0, scale],
      ],
      0,
      4,
    );
    assert.equal(lines.length, 2);
    assert.equal(other.length, 0);
    for (const line of lines)
      for (const v of line) near(Math.abs(v[0]), Math.abs(v[1]));
  }
});

test("quadratic level-set descriptions explain empty, point, line and curve cases", () => {
  const ui = harness("laQuadratic");
  for (const [A, level, pattern] of [
    [eye(2), -1, /等高线为空/],
    [eye(2), 0, /只有原点/],
    [eye(2), 1, /椭圆/],
    [
      [
        [1, 0],
        [0, -1],
      ],
      0,
      /两条相交直线/,
    ],
    [
      [
        [1, 0],
        [0, -1],
      ],
      1,
      /双曲线/,
    ],
    [
      [
        [1, 0],
        [0, 0],
      ],
      0,
      /一条直线/,
    ],
    [
      [
        [1, 0],
        [0, 0],
      ],
      1,
      /两条平行直线/,
    ],
    [
      [
        [0, 0],
        [0, 0],
      ],
      0,
      /整个平面/,
    ],
  ]) {
    ui.input("laq-a", A).input("laq-level", level).good();
    assert.match(ui.result.html, pattern);
  }
  ui.input("laq-a", [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, -1],
  ])
    .input("laq-level", -1)
    .good();
  assert.equal(ui.result.headline, "不定");
  assert.match(ui.result.html, /二维截面上，.*等高线为空/);
});

test("completing squares preserves congruence for tiny cross terms and large finite coefficients", () => {
  const ui = harness("laCompleting");
  for (const scale of [1e-200, 1, 1e200])
    for (const base of [
      [
        [0, 1],
        [1, 0],
      ],
      [
        [1, 1],
        [1, 2],
      ],
      [
        [0, 0],
        [0, 2],
      ],
    ]) {
      const A = base.map((row) => row.map((x) => x * scale));
      ui.input("lac-a", A).good();
      const D = ui.matrix("标准形 D"),
        actual = ui.matrix("核对 PᵀAP");
      matrixNear(
        actual.map((row) => row.map((x) => x / scale)),
        D.map((row) => row.map((x) => x / scale)),
      );
      assert.ok(D.flat().every(Number.isFinite));
    }
});

test("coordinates reconstruct the same vector under unequal-scale and nonorthogonal bases", () => {
  const ui = harness("laBasis");
  for (const B of [
    [
      [1e15, 0],
      [0, 1],
    ],
    [
      [1e-14, 0],
      [0, 1],
    ],
    [
      [1, 2],
      [3, 5],
    ],
  ]) {
    ui.input("lab-b", B)
      .input("lab-c", [
        [1, 0.5],
        [0, 2],
      ])
      .good();
    matrixNear(
      ui.result.rows.slice(1).map((row) => row.slice(1)),
      [
        [2, 1],
        [2, 1],
      ],
    );
    const transition = ui.matrix("坐标变换矩阵 C⁻¹B");
    matrixNear(
      multiply(transition, ui.matrix("旧基坐标 α")),
      ui.matrix("新基坐标 β"),
    );
  }
});

test("kernel and image bases use columns, preserve rank-nullity and represent zero-space bases as empty", () => {
  const ui = harness("laLinearMap").good();
  assert.match(ui.result.html, /核的一组基<\/strong>为空集 ∅/);
  const A = [
    [1, 2, 0, 1, 0],
    [0, 0, 1, 1, 0],
    [0, 0, 0, 0, 0],
  ];
  ui.input("lam-a", A)
    .input("lam-x", [[1], [2], [3], [4], [5]])
    .good();
  const kernel = ui.matrix("核的一组基"),
    image = ui.matrix("像的一组基");
  matrixNear(
    multiply(A, kernel),
    Array.from({ length: 3 }, () => Array(3).fill(0)),
  );
  assert.equal(kernel[0].length + image[0].length, 5);
  matrixNear(image, [
    [1, 0],
    [0, 1],
    [0, 0],
  ]);
  ui.input("lam-a", [
    [0, 0],
    [0, 0],
  ])
    .input("lam-x", [[1], [2]])
    .good();
  assert.match(ui.result.html, /像的一组基<\/strong>为空集 ∅/);
});

test("polynomial basis coordinates and derivative matrices retain the same polynomial", () => {
  const ui = harness("laPolynomial")
    .input("lap-p", [[2, -3, 4]])
    .good();
  const bases = {
    standard: eye(3),
    shifted: [
      [1, -1, 1],
      [0, 1, -2],
      [0, 0, 1],
    ],
    legendre: [
      [1, 0, -0.5],
      [0, 1, 0],
      [0, 0, 1.5],
    ],
  };
  for (const [name, B] of Object.entries(bases)) {
    ui.input("lap-basis", name).good();
    const coords = ui.matrix("p 在当前基下的坐标"),
      derivative = ui.matrix("p′ 在当前基下的坐标"),
      D = ui.matrix("求导变换在当前基下的矩阵");
    matrixNear(multiply(B, coords), [[2], [-3], [4]]);
    matrixNear(multiply(B, derivative), [[-3], [8], [0]]);
    matrixNear(multiply(multiply(D, D), D), [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ]);
    assert.deepEqual(ui.result.headers, [
      "对象",
      "第 1 分量",
      "第 2 分量",
      "第 3 分量",
    ]);
  }
});

test("advanced matrix editors recover from malformed entries and invalid dimensions", () => {
  for (const [name, id] of [
    ["laOrthogonal", "lao-a"],
    ["laEigen", "lae-a"],
    ["laSimilarity", "las-a"],
    ["laQuadratic", "laq-a"],
    ["laCompleting", "lac-a"],
    ["laBasis", "lab-b"],
    ["laLinearMap", "lam-a"],
    ["laPolynomial", "lap-p"],
  ]) {
    const ui = harness(name),
      original = ui.controls.get(id).value;
    ui.input(id, "1 nope\n2 3");
    assert.notEqual(ui.error, "");
    ui.input(id, original).good();
  }
});
