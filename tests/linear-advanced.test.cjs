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
    drawing = [],
    frames = [],
    lesson,
    explanation = "";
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
  const makeFrame = (index) =>
    Object.fromEntries(
      ["line", "path", "point", "label"].map((kind) => [
        kind,
        (...args) => drawing.push({ kind, args: plain(args), frame: index }),
      ]),
    );
  const frame = makeFrame(-1);
  const board = {
    frame: (...args) => {
      const index = frames.length;
      frames.push(plain(args));
      return makeFrame(index);
    },
    text: (...args) => drawing.push({ kind: "text", args: plain(args) }),
    raw() {},
    finish() {},
  };
  const context = {
    LA,
    LessonGuide: {
      install(value) {
        lesson = value;
      },
      say(value) {
        explanation = value;
      },
    },
    console,
    purple: "purple",
    orange: "orange",
    teal: "teal",
    $: (selector) => {
      if (selector === "#plot") return { clientWidth: 720 };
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
        frames = [];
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
    laPlot: (draw, extent) => {
      frames.push(extent);
      draw(frame, board);
    },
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
    compare(index) {
      for (const [id, value] of lesson.presets[index].values)
        api.input(id, value);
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
    get frames() {
      return frames;
    },
    get lesson() {
      return lesson;
    },
    get explanation() {
      return explanation;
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

test("every advanced page has working conceptual comparisons and live numerical feedback", () => {
  for (const name of [
    "laOrthogonal",
    "laEigen",
    "laSimilarity",
    "laQuadratic",
    "laCompleting",
    "laBasis",
    "laLinearMap",
    "laPolynomial",
  ]) {
    const ui = harness(name).good();
    assert.ok(ui.lesson.question && ui.lesson.instruction, name);
    assert.ok(
      ui.lesson.presets.length >= 2 && ui.lesson.presets.length <= 3,
      name,
    );
    const statements = new Set();
    for (let i = 0; i < ui.lesson.presets.length; i++) {
      ui.compare(i).good();
      assert.match(ui.explanation, /\d/, name + " needs current values");
      statements.add(ui.explanation);
    }
    assert.equal(
      statements.size,
      ui.lesson.presets.length,
      name + " comparisons need different feedback",
    );
  }
});

test("completing squares puts corresponding points on their own equal-value contours", () => {
  const ui = harness("laCompleting").good();
  assert.equal(ui.frames.length, 2);
  assert.match(ui.frames[0][8], /原坐标/);
  assert.match(ui.frames[1][8], /新坐标/);
  const q = (A, v) =>
    v.reduce((s, x, i) => s + x * A[i].reduce((a, c, j) => a + c * v[j], 0), 0);
  for (const yValue of [1, -1]) {
    ui.input("lac-y", yValue).good();
    const xPoint = ui.drawing.find(
        (item) => item.kind === "point" && item.args[4] === "x",
      ),
      yPoint = ui.drawing.find(
        (item) => item.kind === "point" && item.args[4] === "y",
      ),
      x = xPoint.args.slice(0, 2),
      y = yPoint.args.slice(0, 2),
      A = [
        [2, 1],
        [1, 3],
      ],
      D = ui.matrix("标准形 D"),
      value = q(A, x);
    assert.equal(xPoint.frame, 0);
    assert.equal(yPoint.frame, 1);
    near(q(D, y), value);
    assert.notEqual(
      q(A, y),
      value,
      "new coordinates are not an old-coordinate point",
    );
    for (const [index, matrix] of [
      [0, A],
      [1, D],
    ]) {
      const contour = ui.drawing.find(
        (item) =>
          item.kind === "path" &&
          item.frame === index &&
          item.args[1] === "teal",
      );
      assert.ok(contour);
      for (const point of contour.args[0].filter((p) =>
        p.every(Number.isFinite),
      ))
        near(q(matrix, point), value);
    }
  }
});

test("eigenvector feedback tracks the perpendicular departure and the current stretch", () => {
  const ui = harness("laEigen").input("lae-angle", 30).good(),
    v = ui.drawing
      .find((item) => item.kind === "point" && item.args[4] === "v")
      .args.slice(0, 2),
    departure = ui.drawing.find(
      (item) =>
        item.kind === "line" &&
        item.args[2] === "teal" &&
        item.args[3] === "4 3",
    );
  assert.ok(departure);
  near(
    v.reduce(
      (sum, x, i) => sum + x * (departure.args[1][i] - departure.args[0][i]),
      0,
    ),
    0,
  );
  assert.match(ui.explanation, /不是特征方向/);
  ui.input("lae-angle", 45).good();
  assert.match(ui.result.headline, /λ = 3/);
  assert.match(ui.explanation, /偏离量为 0/);
  ui.input("lae-example", "reflection").input("lae-angle", 90).good();
  assert.match(ui.explanation, /负号表示方向反转/);
});

test("similarity columns reconstruct the selected transformed basis vector", () => {
  const ui = harness("laSimilarity").input("las-angle", 30).good();
  for (const column of [0, 1]) {
    ui.input("las-column", column).good();
    const B = ui.matrix("B = P⁻¹AP");
    assert.ok(Math.abs(B[1 - column][column]) > 0.5);
    const pieces = ui.drawing.filter(
        (item) => item.kind === "line" && item.args[3] === "4 3",
      ),
      endpoint = ui.drawing
        .find(
          (item) => item.kind === "point" && item.args[4] === `Ap${column + 1}`,
        )
        .args.slice(0, 2);
    assert.equal(pieces.length, 2);
    matrixNear([pieces[pieces.length - 1].args[1]], [endpoint]);
    assert.match(ui.explanation, new RegExp(`第 ${column + 1} 列`));
  }
});

test("quadratic axes rotate while the physical contour stays fixed and the cross term vanishes", () => {
  const ui = harness("laQuadratic").good(),
    contour = plain(ui.drawing.find((item) => item.kind === "path").args[0]);
  ui.input("laq-angle", 45).good();
  assert.deepEqual(
    ui.drawing.find((item) => item.kind === "path").args[0],
    contour,
  );
  assert.match(ui.explanation, /交叉项系数从 2 变为 0/);
  const firstAxis = ui.drawing.find(
    (item) => item.kind === "line" && item.args[2] === "purple",
  );
  near(firstAxis.args[1][0], Math.sqrt(8));
  near(firstAxis.args[1][1], Math.sqrt(8));
});

test("polynomial basis components change but their sum remains the same function", () => {
  const ui = harness("laPolynomial").good(),
    total = plain(
      ui.drawing.find(
        (item) => item.kind === "path" && item.args[1] === "purple",
      ).args[0],
    );
  ui.input("lap-basis", "shifted").good();
  matrixNear(ui.matrix("p 在当前基下的坐标"), [[0], [0], [1]]);
  assert.deepEqual(
    ui.drawing.find((item) => item.kind === "path" && item.args[1] === "purple")
      .args[0],
    total,
  );
  const parts = ui.drawing.filter(
    (item) => item.kind === "path" && item.args[3] === "5 3",
  );
  assert.equal(parts.length, 3);
  for (let i = 0; i < total.length; i++)
    near(
      parts.reduce((sum, item) => sum + item.args[0][i][1], 0),
      total[i][1],
    );
  ui.input("lap-view", "derivative").good();
  const derivative = plain(
    ui.drawing.find((item) => item.kind === "path" && item.args[1] === "orange")
      .args[0],
  );
  ui.input("lap-p", [[3, -2, 1]]).good();
  assert.deepEqual(
    ui.drawing.find((item) => item.kind === "path" && item.args[1] === "orange")
      .args[0],
    derivative,
  );
  assert.match(ui.explanation, /常数项 3 求导后消失/);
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
  ])
    .input("lao-t", 1)
    .good();
  const moving = ui.drawing.find(
    (item) => item.kind === "point" && item.args[4] === "剩余 w",
  );
  near(moving.args[0] / 1e-200, 0);
  near(moving.args[1] / 1e-200, 1);
  matrixNear(ui.matrix("QᵀQ"), eye(2));
});

test("orthogonalization progress changes the displayed remainder, inner product and right-angle feedback", () => {
  const ui = harness("laOrthogonal").good(),
    fixedView = plain(ui.frames);
  for (const [t, remainder, dot] of [
    [0, [1, 2], 4],
    [0.5, [0.2, 1.6], 2],
    [1, [-0.6, 1.2], 0],
  ]) {
    ui.input("lao-t", t).good();
    const current = ui.result.rows.find((row) => row[0] === "当前剩余 w"),
      removed = ui.result.rows.find((row) => row[0] === "已去掉 t·p");
    remainder.forEach((value, i) => near(current[i + 1], value));
    near(current.at(-1), dot);
    near(current[1] + removed[1], 1);
    near(current[2] + removed[2], 2);
    assert.deepEqual(ui.frames, fixedView);
    assert.match(
      ui.result.html,
      /<details class="la-teach-details"><summary>查看最终正交基/,
    );
  }
  assert.match(ui.result.html, /90°/);
  ui.input("lao-example", "dependent").input("lao-t", 1).good();
  assert.match(ui.result.html, /零向量无夹角/);
  assert.match(ui.result.html, /没有带来新方向/);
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

test("rotating and stretching the basis changes coordinates while the vector and viewport stay fixed", () => {
  const ui = harness("laBasis").good(),
    view = plain(ui.frames),
    originalC = ui.controls.get("lab-c").value;
  const beta = () => ui.matrix("新基坐标 β").map((row) => row[0]);
  matrixNear([beta()], [[1, 1]]);
  ui.input("lab-stretch", 2).good();
  matrixNear([beta()], [[0.5, 1]]);
  ui.input("lab-angle", 90).good();
  matrixNear([beta()], [[1.5, -2]]);
  assert.equal(ui.controls.get("lab-c").value, originalC);
  assert.deepEqual(ui.frames, view);
  const fixed = ui.drawing.find(
    (item) => item.kind === "point" && item.args[4] === "x",
  );
  near(fixed.args[0], 2);
  near(fixed.args[1], 1);
  matrixNear(multiply(ui.matrix("当前新基 C"), ui.matrix("新基坐标 β")), [
    [2],
    [1],
  ]);
});

test("kernel and image bases use columns, preserve rank-nullity and represent zero-space bases as empty", () => {
  const ui = harness("laLinearMap").input("lam-example", "shear").good();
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

test("moving along the kernel changes input while output and both plotting frames remain fixed", () => {
  const ui = harness("laLinearMap").good(),
    view = plain(ui.frames);
  const positions = () => ui.result.rows.map((row) => [row[2], row[3]]);
  matrixNear(positions(), [
    [1, 1],
    [2, 0],
  ]);
  ui.input("lam-kernel", 2).good();
  matrixNear(positions(), [
    [1, 1],
    [4, 0],
  ]);
  assert.deepEqual(ui.frames, view);
  assert.match(ui.result.headline, /输出不变/);
  ui.input("lam-scale", 2).good();
  matrixNear(positions(), [
    [2, 2],
    [6, 0],
  ]);
  assert.deepEqual(ui.frames, view);
  ui.input("lam-example", "shear").good();
  assert.equal(ui.controls.get("lam-kernel").disabled, true);
  assert.match(ui.result.headline, /核只有零向量/);
  ui.input("lam-example", "projection").good();
  assert.equal(ui.controls.get("lam-kernel").disabled, false);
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
