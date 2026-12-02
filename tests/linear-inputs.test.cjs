const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const editor = require("../dist/linear-inputs.js");
const LA = require("../dist/linear-core.js");

test("matrix editor preserves fractions through spreadsheet paste, grid resize and text conversion", () => {
  const text = "1/2\t-3\t4\r\n0\t2/3\t5";
  const rows = editor.tokens(text);
  assert.deepEqual(rows, [
    ["1/2", "-3", "4"],
    ["0", "2/3", "5"],
  ]);
  assert.deepEqual(editor.tokens(editor.serialize(rows)), rows);
  const expanded = editor.resized(rows, 4, 5);
  assert.equal(expanded[0][0], "1/2");
  assert.equal(expanded[1][1], "2/3");
  assert.equal(expanded[3][4], "0");
  assert.deepEqual(editor.resized(expanded, 2, 3), rows);
  assert.equal(LA.parse(editor.serialize(expanded))[1][1], 2 / 3);
});

test("matrix editor pastes a rectangular block at the selected cell without overwriting other cells", () => {
  const previous = [
    ["1", "2", "3"],
    ["4", "5", "6"],
  ];
  const pasted = [
    ["1/2", "8"],
    ["9", "10"],
  ];
  const result = editor.pastedInto(previous, pasted, 1, 1);
  assert.deepEqual(result, [
    ["1", "2", "3"],
    ["4", "1/2", "8"],
    ["0", "9", "10"],
  ]);
  assert.deepEqual(previous, [
    ["1", "2", "3"],
    ["4", "5", "6"],
  ]);
  assert.equal(LA.parse(editor.serialize(result))[1][1], 0.5);
});

test("matrix editor retains column-vector shape and interprets cleared cells as zero", () => {
  assert.deepEqual(editor.resized([["1/3"], ["2"]], 5, 1), [
    ["1/3"],
    ["2"],
    ["0"],
    ["0"],
    ["0"],
  ]);
  assert.equal(
    editor.serialize([
      ["", "1/2"],
      ["−2", "3"],
    ]),
    "0 1/2\n−2 3",
  );
  assert.deepEqual(
    LA.parse(
      editor.serialize([
        ["", "1/2"],
        ["−2", "3"],
      ]),
    ),
    [
      [0, 0.5],
      [-2, 3],
    ],
  );
});

test("all free parameters contribute to the nonhomogeneous solution", () => {
  const context = { LA };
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
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, "../dist/linear-labs.js"), "utf8"),
    context,
  );
  const A = [
      [1, 2, -1, 3, 0],
      [2, 4, -2, 6, 0],
    ],
    b = [1, 2];
  const solution = LA.solve(A, b);
  assert.equal(solution.basis.length, 4);
  const parameters = [0.5, -1.2, 2, -3];
  const x = context.laComposeSolution(
    solution.particular,
    solution.basis,
    parameters,
  );
  const actual = LA.multiply(
    A,
    x.map((value) => [value]),
  ).map((row) => row[0]);
  actual.forEach((value, i) => assert.ok(Math.abs(value - b[i]) < 1e-12));
  const lastChanged = context.laComposeSolution(
    solution.particular,
    solution.basis,
    [0.5, -1.2, 2, 1],
  );
  assert.ok(lastChanged.some((value, i) => Math.abs(value - x[i]) > 1));
  const zeroSolution = context.laComposeSolution(
    [0, 0, 0, 0, 0],
    LA.eye(5),
    [1, 2, 3, 4, 5],
  );
  assert.deepEqual(Array.from(zeroSolution), [1, 2, 3, 4, 5]);
});
