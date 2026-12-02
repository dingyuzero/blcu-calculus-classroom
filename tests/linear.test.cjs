const { test } = require("node:test");
const assert = require("node:assert/strict");
const LA = require("../dist/linear-core.js");
const near = (a, b, tol = 1e-10) =>
  assert.ok(
    Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)),
    `${a} should equal ${b}`,
  );
const matrixNear = (A, B, tol = 1e-10) => {
  assert.equal(A.length, B.length);
  A.forEach((row, i) => {
    assert.equal(row.length, B[i].length);
    row.forEach((x, j) => near(x, B[i][j], tol));
  });
};
const matmul = (A, B) =>
  A.map((row) =>
    B[0].map((_, j) => row.reduce((s, x, k) => s + x * B[k][j], 0)),
  );
const trans = (A) => A[0].map((_, j) => A.map((row) => row[j]));
const apply = (A, v) =>
  A.map((row) => row.reduce((s, x, j) => s + x * v[j], 0));
const diagonal = (values) =>
  values.map((v, i) => values.map((_, j) => (i === j ? v : 0)));
const eigenResidual = (A, lambda, v) =>
  apply(A, v).forEach((x, i) => near(x, lambda * v[i], 1e-9));
const verifyElementarySteps = (steps, original) => {
  matrixNear(steps[0].elementary, LA.eye(original.length));
  matrixNear(steps[0].matrix, original);
  let product = LA.eye(original.length);
  for (let i = 1; i < steps.length; i++) {
    matrixNear(
      matmul(steps[i].elementary, steps[i - 1].matrix),
      steps[i].matrix,
    );
    product = matmul(steps[i].elementary, product);
  }
  matrixNear(matmul(product, original), steps.at(-1).matrix);
};
const verifyRref = (matrix) => {
  let previousPivot = -1,
    zeroRows = false;
  for (let i = 0; i < matrix.length; i++) {
    const pivot = matrix[i].findIndex((x) => Math.abs(x) > 1e-9);
    if (pivot === -1) {
      zeroRows = true;
      continue;
    }
    assert.equal(zeroRows, false, "zero rows must follow pivot rows");
    assert.ok(pivot > previousPivot, "pivots must move to the right");
    near(matrix[i][pivot], 1);
    matrix.forEach((row, j) => {
      if (i !== j) near(row[pivot], 0);
    });
    previousPivot = pivot;
  }
};

test("matrix input accepts fractions, decimals and row separators", () => {
  assert.deepEqual(LA.parse("1/2, -2; 3 4.5"), [
    [0.5, -2],
    [3, 4.5],
  ]);
  assert.deepEqual(LA.parse("1e-3 −2\n0 1/-2"), [
    [0.001, -2],
    [0, -0.5],
  ]);
  assert.throws(() => LA.parse("1 2\n3"), /相同/);
  assert.throws(() => LA.parse("1/0"), /数值/);
});
test("determinants of orders 2 to 5 match closed-form Vandermonde values", () => {
  for (let n = 2; n <= 5; n++) {
    const A = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => i ** j),
    );
    let expected = 1;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) expected *= j - i;
    near(LA.det(A), expected);
    const swapped = A.map((row) => row.slice());
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    near(LA.det(swapped), -expected);
  }
  near(
    LA.det([
      [6, 1, 1],
      [4, -2, 5],
      [2, 8, 7],
    ]),
    -306,
  );
  near(
    LA.det([
      [1, 2],
      [2, 4],
    ]),
    0,
  );
  near(
    LA.det([
      [3e-12, 8e-12],
      [4e-12, 6e-12],
    ]) / 1e-24,
    -14,
  );
});
test("cofactors and the adjugate identity match independent integer fixtures", () => {
  const A = [
      [6, 1, 1],
      [4, -2, 5],
      [2, 8, 7],
    ],
    C = [
      [-54, -18, 36],
      [1, 40, -46],
      [7, -26, -16],
    ];
  assert.deepEqual(LA.cofactors(A), C);
  matrixNear(matmul(A, trans(C)), diagonal([-306, -306, -306]));
  assert.deepEqual(LA.cofactors([[7]]), [[1]]);
});
test("matrix products, sums, transpose, inverses and singularity", () => {
  assert.deepEqual(
    LA.multiply(
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
      [
        [7, 8],
        [9, 10],
        [11, 12],
      ],
    ),
    [
      [58, 64],
      [139, 154],
    ],
  );
  assert.deepEqual(LA.add([[1, 2]], [[3, -2]]), [[4, 0]]);
  assert.deepEqual(LA.transpose([[1, 2, 3]]), [[1], [2], [3]]);
  matrixNear(
    LA.inverse([
      [4, 7],
      [2, 6],
    ]),
    [
      [0.6, -0.7],
      [-0.2, 0.4],
    ],
  );
  assert.equal(
    LA.inverse([
      [1, 2],
      [2, 4],
    ]),
    null,
  );
  for (const scale of [1e-12, 1, 1e12]) {
    const A = [
      [4 * scale, 7 * scale],
      [2 * scale, 6 * scale],
    ];
    matrixNear(matmul(A, LA.inverse(A)), LA.eye(2));
  }
});
test("permutation signs count inversions and exhaust all fifth-order terms", () => {
  const ps = LA.permutations(5);
  assert.equal(ps.length, 120);
  assert.equal(new Set(ps.map((p) => p.permutation.join(","))).size, 120);
  assert.equal(ps.filter((p) => p.sign === 1).length, 60);
  const reverse = ps.find((p) => p.permutation.join("") === "43210");
  assert.equal(reverse.inversions, 10);
  assert.equal(reverse.sign, 1);
  assert.deepEqual(
    LA.permutations(2).map((p) => p.sign),
    [1, -1],
  );
});
test("row-reduction exposes the initial and final matrices without changing input", () => {
  const A = [
      [1, 2, -1, -4],
      [2, 3, -1, -11],
      [-2, 0, -3, 22],
    ],
    copy = structuredClone(A),
    r = LA.rref(A, 3);
  assert.deepEqual(A, copy);
  assert.deepEqual(r.pivots, [0, 1, 2]);
  assert.equal(r.rank, 3);
  matrixNear(r.matrix, [
    [1, 0, 0, -8],
    [0, 1, 0, 1],
    [0, 0, 1, -2],
  ]);
  assert.deepEqual(r.steps[0].matrix, A);
  matrixNear(r.steps.at(-1).matrix, r.matrix);
  assert.ok(r.steps.some((step) => /交换/.test(step.label)));
  verifyElementarySteps(r.steps, A);
});
test("unique, infinite and inconsistent systems retain solution-space structure", () => {
  const A = [
      [1, 2, 3],
      [2, 4, 6],
    ],
    b = [4, 8],
    r = LA.solve(A, b);
  assert.equal(r.kind, "infinite");
  assert.equal(r.rank, 1);
  assert.equal(r.augRank, 1);
  assert.deepEqual(r.particular, [4, 0, 0]);
  matrixNear(r.basis, [
    [-2, 1, 0],
    [-3, 0, 1],
  ]);
  for (const v of r.basis) apply(A, v).forEach((x) => near(x, 0));
  apply(A, r.particular).forEach((x, i) => near(x, b[i]));
  const no = LA.solve(A, [4, 9]);
  assert.equal(no.kind, "none");
  assert.equal(no.augRank, 2);
  assert.equal(no.particular, null);
  matrixNear(no.rref, [
    [1, 2, 3, 0],
    [0, 0, 0, 1],
  ]);
  verifyElementarySteps(
    no.steps,
    A.map((row, i) => [...row, [4, 9][i]]),
  );
  const unique = LA.solve(
    [
      [1, 0],
      [0, 1],
      [1, 1],
    ],
    [2, 3, 5],
  );
  assert.equal(unique.kind, "unique");
  assert.deepEqual(unique.particular, [2, 3]);
  for (const scale of [1e-12, 1e12]) {
    const q = LA.solve(
      A.map((row) => row.map((x) => x * scale)),
      b.map((x) => x * scale),
    );
    assert.equal(q.kind, "infinite");
    matrixNear([q.particular], [[4, 0, 0]]);
  }
});
test("complete augmented RREF and elementary matrices preserve coefficient rank and nullspace", () => {
  for (const [A, b] of [
    [
      [
        [1, 1],
        [2, 2],
      ],
      [2, 5],
    ],
    [
      [
        [1, 2],
        [2, 4],
        [3, 6],
        [0, 0],
        [0, 0],
      ],
      [2, 5, 6, 3, -7],
    ],
    [
      [
        [0, 0],
        [0, 0],
        [0, 0],
      ],
      [0, 2, 7],
    ],
    [
      [
        [0, 0],
        [0, 0],
      ],
      [0, 0],
    ],
    [
      [
        [1, 0],
        [0, 1],
        [1, 1],
      ],
      [2, 3, 5],
    ],
  ]) {
    const solved = LA.solve(A, b),
      augmented = A.map((row, i) => [...row, b[i]]);
    verifyRref(solved.rref);
    verifyElementarySteps(solved.steps, augmented);
    assert.equal(solved.rank, LA.rref(A).rank);
    assert.equal(solved.augRank, LA.rref(augmented).rank);
    assert.equal(solved.basis.length + solved.rank, A[0].length);
    for (const vector of solved.basis)
      apply(A, vector).forEach((value) => near(value, 0));
    if (solved.particular)
      apply(A, solved.particular).forEach((value, i) => near(value, b[i]));
    matrixNear(solved.steps.at(-1).matrix, solved.rref);
  }
});
test("zero matrices and rectangular matrices obey rank-nullity", () => {
  const zero = [
    [0, 0, 0],
    [0, 0, 0],
  ];
  matrixNear(LA.nullspace(zero), LA.eye(3));
  assert.equal(LA.solve(zero, [0, 0]).kind, "infinite");
  assert.equal(LA.solve(zero, [0, 1e-20]).kind, "none");
  for (const A of [
    [
      [1, 2, 3],
      [2, 4, 6],
    ],
    [
      [1, 0, 2],
      [0, 1, -1],
    ],
    [
      [0, 0],
      [0, 0],
    ],
    [
      [1, 2],
      [3, 4],
      [5, 6],
    ],
  ]) {
    const basis = LA.nullspace(A);
    assert.equal(basis.length + LA.rref(A).rank, A[0].length);
    for (const v of basis) apply(A, v).forEach((x) => near(x, 0));
  }
});
test("Gram-Schmidt identifies dependence and returns orthonormal spanning vectors", () => {
  const vectors = [
      [1, 1, 0],
      [1, 0, 1],
      [2, 1, 1],
      [0, 0, 0],
    ],
    g = LA.gramSchmidt(vectors);
  assert.deepEqual(g.dependentIndices, [2, 3]);
  assert.equal(g.orthonormal.length, 2);
  matrixNear(matmul(g.orthonormal, trans(g.orthonormal)), LA.eye(2));
  for (const v of vectors) {
    const reconstructed = Array(v.length).fill(0);
    for (const q of g.orthonormal) {
      const coefficient = v.reduce((s, x, i) => s + x * q[i], 0);
      q.forEach((x, i) => (reconstructed[i] += coefficient * x));
    }
    matrixNear([reconstructed], [v]);
  }
  assert.equal(LA.gramSchmidt([[0, 0]]).orthonormal.length, 0);
});
test("real, complex, repeated and defective two-dimensional eigenproblems", () => {
  for (const A of [
    [
      [2, 1],
      [1, 2],
    ],
    [
      [-2, 0],
      [0, 3],
    ],
    [
      [3, 0],
      [2, 1],
    ],
    [
      [1e-12, 0],
      [0, 2e-12],
    ],
    [
      [1e10, 1],
      [0, 1],
    ],
  ]) {
    const result = LA.eigen2(A);
    assert.equal(result.diagonalizable, true);
    result.values.forEach((lambda, i) =>
      eigenResidual(A, lambda, result.vectors[i]),
    );
  }
  matrixNear(
    [
      LA.eigen2([
        [2, 1],
        [1, 2],
      ]).values,
    ],
    [[1, 3]],
  );
  const jordan = LA.eigen2([
    [2, 1],
    [0, 2],
  ]);
  assert.equal(jordan.diagonalizable, false);
  assert.equal(jordan.vectors[1], null);
  eigenResidual(
    [
      [2, 1],
      [0, 2],
    ],
    2,
    jordan.vectors[0],
  );
  const scalar = LA.eigen2([
    [3, 0],
    [0, 3],
  ]);
  assert.equal(scalar.diagonalizable, true);
  matrixNear(scalar.vectors, LA.eye(2));
  const rotation = LA.eigen2([
    [0, -1],
    [1, 0],
  ]);
  assert.equal(rotation.diagonalizable, false);
  assert.deepEqual(rotation.values, [
    { re: 0, im: 1 },
    { re: 0, im: -1 },
  ]);
  assert.deepEqual(rotation.vectors, [null, null]);
  const tiny = LA.eigen2([
    [1e-320, 0],
    [0, 2e-320],
  ]);
  assert.deepEqual(
    tiny.values.map((x) => x / 1e-320),
    [1, 2],
  );
  assert.equal(tiny.diagonalizable, true);
  assert.deepEqual(
    LA.eigen2([
      [0, 0],
      [0, 0],
    ]).values,
    [0, 0],
  );
});
test("symmetric eigenvectors reconstruct a known five-dimensional spectrum", () => {
  const v = [1, 2, 3, 4, 5],
    v2 = 55,
    H = v.map((x, i) => v.map((y, j) => (i === j ? 1 : 0) - (2 * x * y) / v2));
  const spectrum = [-2, 0, 1, 3, 7],
    A = matmul(matmul(H, diagonal(spectrum)), H),
    r = LA.symmetricEigen(A);
  matrixNear([r.values], [spectrum], 1e-9);
  matrixNear(matmul(trans(r.vectors), r.vectors), LA.eye(5));
  matrixNear(
    matmul(matmul(r.vectors, diagonal(r.values)), trans(r.vectors)),
    A,
    1e-9,
  );
  r.values.forEach((lambda, i) =>
    eigenResidual(
      A,
      lambda,
      r.vectors.map((row) => row[i]),
    ),
  );
  for (const scale of [1e-12, 1e12]) {
    const scaled = LA.symmetricEigen(A.map((row) => row.map((x) => x * scale)));
    matrixNear([scaled.values.map((x) => x / scale)], [spectrum], 1e-9);
  }
  const tiny = LA.symmetricEigen([
    [1e-320, 0],
    [0, 2e-320],
  ]);
  assert.deepEqual(
    tiny.values.map((x) => x / 1e-320),
    [1, 2],
  );
  assert.deepEqual(
    LA.symmetricEigen([
      [0, 0],
      [0, 0],
    ]).values,
    [0, 0],
  );
  assert.deepEqual(
    LA.symmetricEigen([
      [2, 0],
      [0, 2],
    ]).values,
    [2, 2],
  );
});
test("LDL transpose completes squares for definite, indefinite and zero-leading forms", () => {
  const A = [
      [4, 2],
      [2, 3],
    ],
    r = LA.ldlt2(A);
  assert.equal(r.possible, true);
  matrixNear(r.L, [
    [1, 0],
    [0.5, 1],
  ]);
  matrixNear(r.D, [
    [4, 0],
    [0, 2],
  ]);
  for (const M of [
    A,
    [
      [1, 2],
      [2, 1],
    ],
    [
      [0, 0],
      [0, 2],
    ],
    [
      [0, 0],
      [0, 0],
    ],
  ]) {
    const ldl = LA.ldlt2(M);
    assert.equal(ldl.possible, true);
    matrixNear(matmul(matmul(ldl.L, ldl.D), trans(ldl.L)), M);
  }
  assert.equal(
    LA.ldlt2([
      [0, 1],
      [1, 0],
    ]).possible,
    false,
  );
});

test("row scales preserve independently sized equations and detect small contradictions", () => {
  for (const diagonalValues of [
    [1e15, 1],
    [1e-14, 1],
    [1e15, 1, 1e-12],
  ]) {
    const A = diagonal(diagonalValues),
      reduced = LA.rref(A);
    assert.equal(reduced.rank, A.length);
    matrixNear(reduced.matrix, LA.eye(A.length));
    matrixNear(matmul(A, LA.inverse(A)), LA.eye(A.length));
  }
  assert.equal(
    LA.rref([
      [0.1, 0.2, 0.3],
      [0.4, 0.5, 0.6],
      [0.1, 0.2, 0.3],
    ]).rank,
    2,
  );
  const conflict = LA.solve(
    [
      [1, 0],
      [0, 0],
    ],
    [1e15, 1],
  );
  assert.equal(conflict.kind, "none");
  assert.equal(conflict.augRank, 2);
  verifyRref(conflict.rref);
  assert.equal(
    LA.solve(
      [
        [1, 0],
        [0, 1],
        [0, 1],
      ],
      [1e15, 0, 1],
    ).kind,
    "none",
  );
  const zeroCoordinate = LA.solve(
    [
      [-4e8, -3e8],
      [2e-5, 3e-5],
      [-4e-12, 0],
    ],
    [9e8, -9e-5, 0],
  );
  assert.equal(zeroCoordinate.kind, "unique");
  matrixNear([zeroCoordinate.particular], [[0, -3]]);
  verifyRref(zeroCoordinate.rref);
  assert.ok(zeroCoordinate.rref.flat().every(Number.isFinite));
  for (const scale of [1e-15, 1, 1e15]) {
    const consistent = LA.solve(
      [
        [1, 2],
        [2 * scale, 4 * scale],
      ],
      [3, 6 * scale],
    );
    assert.equal(consistent.kind, "infinite");
    matrixNear([consistent.particular], [[3, 0]]);
  }
  const mixed = [
    [-0.03, 0.01, -0.01, 0.01, 0],
    [1e10, 3e10, 2e10, 2e10, -4e10],
    [2e-9, -1e-9, -1e-9, 4e-9, 4e-9],
    [-0.0001, -0.0001, 0, 0.0001, 0.0003],
    [-0.006, 0.002, -0.002, 0.002, 0],
  ];
  const b = mixed.map((row) => row[4]),
    sameColumn = LA.solve(mixed, b);
  assert.equal(sameColumn.kind, "infinite");
  assert.equal(sameColumn.rank, 4);
  verifyRref(sameColumn.rref);
  mixed.forEach((row, i) =>
    near(
      apply([row], sameColumn.particular)[0] / Math.max(...row.map(Math.abs)),
      b[i] / Math.max(...row.map(Math.abs)),
    ),
  );
});

test("matrices already in RREF have no duplicate no-op final step", () => {
  for (const A of [
    LA.eye(3),
    [
      [0, 0],
      [0, 0],
    ],
    [
      [1, 0, 2],
      [0, 1, 3],
    ],
  ]) {
    const reduced = LA.rref(A);
    assert.equal(reduced.steps.length, 1);
    matrixNear(reduced.steps[0].matrix, A);
    matrixNear(reduced.steps[0].elementary, LA.eye(A.length));
  }
});

test("large representable eigenvalues and LDL coefficients avoid intermediate overflow", () => {
  const eig = LA.eigen2([
    [1e308, -1e307],
    [1e307, 1e308],
  ]);
  eig.values.forEach((value) => {
    near(value.re / 1e308, 1);
    near(Math.abs(value.im) / 1e307, 1);
  });
  const factor = LA.ldlt2([
    [1e200, 1e200],
    [1e200, 2e200],
  ]);
  assert.equal(factor.possible, true);
  matrixNear(factor.L, [
    [1, 0],
    [1, 1],
  ]);
  matrixNear(
    factor.D.map((row) => row.map((x) => x / 1e200)),
    [
      [1, 0],
      [0, 1],
    ],
  );
});
