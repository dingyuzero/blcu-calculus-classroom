(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LA = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const EPS = Number.EPSILON;
  const clone = (A) => A.map((row) => row.slice());
  const maxAbs = (A) => Math.max(0, ...A.flat().map(Math.abs));
  const dot = (u, v) => u.reduce((sum, x, i) => sum + x * v[i], 0);
  const norm = (u) => Math.hypot(...u);
  function parse(text) {
    const rows = String(text)
      .trim()
      .replace(/[−–]/g, "-")
      .replace(/；/g, ";")
      .split(/[;\r\n]+/)
      .map((row) => row.trim())
      .filter(Boolean);
    if (!rows.length || rows.length > 5)
      throw Error("请输入 1 至 5 行矩阵，每行用换行或分号分隔。");
    const real = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
    const A = rows.map((row, i) =>
      row.split(/[\s,，]+/).map((token, j) => {
        const parts = token.split("/");
        if (parts.length > 2 || parts.some((part) => !real.test(part)))
          throw Error(
            `第 ${i + 1} 行第 ${j + 1} 列请输入实数或分数，例如 0.5 或 1/2。`,
          );
        const denominator = parts.length === 2 ? Number(parts[1]) : 1;
        const value = Number(parts[0]) / denominator;
        if (!Number.isFinite(value))
          throw Error(`第 ${i + 1} 行第 ${j + 1} 列的数值无法计算。`);
        return value;
      }),
    );
    const n = A[0].length;
    if (n > 5 || A.some((row) => row.length !== n))
      throw Error("每行应有相同的 1 至 5 个数，用空格或逗号分隔。");
    return A;
  }
  function squareSize(A) {
    if (!A.length || A.some((row) => row.length !== A.length))
      throw Error("此运算需要方阵。");
    return A.length;
  }
  const eye = (n) =>
    Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => +(i === j)),
    );
  const transpose = (A) => A[0].map((_, j) => A.map((row) => row[j]));
  const scale = (A, k) => A.map((row) => row.map((x) => x * k));
  function add(A, B) {
    if (A.length !== B.length || A[0].length !== B[0].length)
      throw Error("相加的两个矩阵应具有相同的行数和列数。");
    return A.map((row, i) => row.map((x, j) => x + B[i][j]));
  }
  function multiply(A, B) {
    if (A[0].length !== B.length)
      throw Error("左矩阵的列数应等于右矩阵的行数。");
    const columns = transpose(B);
    return A.map((row) => columns.map((column) => dot(row, column)));
  }
  const minor = (A, i, j) =>
    A.filter((_, r) => r !== i).map((row) => row.filter((_, c) => c !== j));
  function determinant(A) {
    if (A.length === 0) return 1;
    if (A.length === 1) return A[0][0];
    if (A.length === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    return A[0].reduce(
      (sum, x, j) => sum + (j % 2 ? -1 : 1) * x * determinant(minor(A, 0, j)),
      0,
    );
  }
  function det(A) {
    squareSize(A);
    return determinant(A);
  }
  function cofactors(A) {
    squareSize(A);
    return A.map((row, i) =>
      row.map((_, j) => ((i + j) % 2 ? -1 : 1) * determinant(minor(A, i, j))),
    );
  }
  function permutations(n) {
    if (!Number.isInteger(n) || n < 1 || n > 5)
      throw Error("请选择 1 至 5 阶。");
    const result = [];
    function visit(prefix, remaining) {
      if (!remaining.length) {
        let inversions = 0;
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++)
            if (prefix[i] > prefix[j]) inversions++;
        result.push({
          permutation: prefix,
          inversions,
          sign: inversions % 2 ? -1 : 1,
        });
        return;
      }
      remaining.forEach((x, i) =>
        visit(
          [...prefix, x],
          remaining.filter((_, j) => j !== i),
        ),
      );
    }
    visit(
      [],
      Array.from({ length: n }, (_, i) => i),
    );
    return result;
  }
  const shown = (x) => Number(x.toPrecision(6)).toString();
  function rref(A, coefficientCols = A[0].length) {
    const matrix = clone(A),
      m = A.length,
      n = A[0].length;
    // Each equation has its own units. Carry its roundoff scale through the
    // same row operations instead of comparing every pivot with one large entry.
    const errors = A.map(
      (row) =>
        32 *
        EPS *
        Math.max(m, coefficientCols) *
        maxAbs([row.slice(0, coefficientCols)]),
    );
    const pivots = [],
      steps = [
        { label: "初始矩阵", matrix: clone(matrix), elementary: eye(m) },
      ];
    const snapshot = (label, elementary = eye(m)) =>
      steps.push({ label, matrix: clone(matrix), elementary });
    let row = 0;
    for (let col = 0; col < coefficientCols && row < m; col++) {
      let best = -1,
        bestRatio = -1;
      for (let r = row; r < m; r++) {
        const candidate = Math.abs(matrix[r][col]);
        if (candidate <= errors[r]) continue;
        const ratio = errors[r] ? candidate / errors[r] : Infinity;
        if (ratio > bestRatio) {
          best = r;
          bestRatio = ratio;
        }
      }
      if (best === -1) {
        for (let r = row; r < m; r++) matrix[r][col] = 0;
        continue;
      }
      if (best !== row) {
        [matrix[row], matrix[best]] = [matrix[best], matrix[row]];
        [errors[row], errors[best]] = [errors[best], errors[row]];
        const E = eye(m);
        [E[row], E[best]] = [E[best], E[row]];
        snapshot(`R${row + 1} 与 R${best + 1} 交换`, E);
      }
      const pivot = matrix[row][col];
      if (pivot !== 1) {
        matrix[row] = matrix[row].map((x) => x / pivot);
        errors[row] /= Math.abs(pivot);
        matrix[row][col] = 1;
        const E = eye(m);
        E[row][row] = 1 / pivot;
        snapshot(`R${row + 1} ÷ (${shown(pivot)})`, E);
      }
      for (let r = 0; r < m; r++)
        if (r !== row && matrix[r][col] !== 0) {
          const factor = matrix[r][col];
          for (let c = 0; c < n; c++) matrix[r][c] -= factor * matrix[row][c];
          errors[r] += Math.abs(factor) * errors[row];
          matrix[r][col] = 0;
          const E = eye(m);
          E[r][row] = -factor;
          snapshot(`R${r + 1} − (${shown(factor)}) R${row + 1}`, E);
        }
      pivots.push(col);
      row++;
    }
    if (JSON.stringify(steps.at(-1).matrix) !== JSON.stringify(matrix))
      snapshot("行最简形");
    return { matrix, pivots, rank: pivots.length, steps };
  }
  function inverse(A) {
    const n = squareSize(A),
      I = eye(n),
      reduced = rref(
        A.map((row, i) => [...row, ...I[i]]),
        n,
      );
    return reduced.rank === n
      ? reduced.matrix.map((row) => row.slice(n))
      : null;
  }
  function basisFromRref(reduced, n) {
    const basis = [];
    for (let free = 0; free < n; free++)
      if (!reduced.pivots.includes(free)) {
        const v = Array(n).fill(0);
        v[free] = 1;
        reduced.pivots.forEach(
          (pivot, i) => (v[pivot] = -reduced.matrix[i][free]),
        );
        basis.push(v);
      }
    return basis;
  }
  function solve(A, b) {
    if (A.length !== b.length) throw Error("常数项个数应等于方程个数。");
    const n = A[0].length,
      reduced = rref(
        A.map((row, i) => [...row, b[i]]),
        n,
      );
    const basis = basisFromRref(reduced, n),
      particular = Array(n).fill(0);
    reduced.pivots.forEach(
      (pivot, i) => (particular[pivot] = reduced.matrix[i][n]),
    );
    let rhsScale = b.map(Math.abs);
    for (const step of reduced.steps.slice(1))
      rhsScale = step.elementary.map((row) =>
        row.reduce((sum, x, j) => sum + Math.abs(x) * rhsScale[j], 0),
      );
    const coordinateError = Array(n).fill(0),
      roundoff = 64 * EPS * Math.max(A.length, n);
    reduced.pivots.forEach((pivot, i) => {
      coordinateError[pivot] = roundoff * rhsScale[i];
    });
    // Check the candidate against each original equation. A zero equation with
    // a nonzero right side remains a contradiction even beside a very large row.
    const inconsistent =
      reduced.matrix.slice(reduced.rank).some((row) => row[n] !== 0) &&
      A.some((row, i) => {
        const terms = row.map((value, j) => value * particular[j]);
        const residual = Math.abs(
          terms.reduce((sum, value) => sum + value, 0) - b[i],
        );
        const tolerance =
          roundoff *
            (Math.abs(b[i]) +
              terms.reduce((sum, value) => sum + Math.abs(value), 0)) +
          row.reduce(
            (sum, value, j) => sum + Math.abs(value) * coordinateError[j],
            0,
          );
        return residual > tolerance;
      });
    if (
      !inconsistent &&
      reduced.matrix.slice(reduced.rank).some((row) => row[n] !== 0)
    ) {
      for (let i = reduced.rank; i < A.length; i++) reduced.matrix[i][n] = 0;
      reduced.steps.push({
        label: "行最简形",
        matrix: clone(reduced.matrix),
        elementary: eye(A.length),
      });
    }
    // A conflicting system has one additional pivot in the augmented column.
    // Keep the coefficient pivots above for rank and the homogeneous basis.
    if (inconsistent) {
      const matrix = reduced.matrix,
        m = A.length,
        row = reduced.rank;
      const snapshot = (label, elementary) =>
        reduced.steps.push({ label, matrix: clone(matrix), elementary });
      let best = row;
      for (let i = row + 1; i < m; i++)
        if (Math.abs(matrix[i][n]) > Math.abs(matrix[best][n])) best = i;
      if (best !== row) {
        [matrix[row], matrix[best]] = [matrix[best], matrix[row]];
        const E = eye(m);
        [E[row], E[best]] = [E[best], E[row]];
        snapshot(`R${row + 1} 与 R${best + 1} 交换`, E);
      }
      const pivot = matrix[row][n];
      if (pivot !== 1) {
        matrix[row] = matrix[row].map((x) => x / pivot);
        matrix[row][n] = 1;
        const E = eye(m);
        E[row][row] = 1 / pivot;
        snapshot(`R${row + 1} ÷ (${shown(pivot)})`, E);
      }
      for (let i = 0; i < m; i++)
        if (i !== row && matrix[i][n] !== 0) {
          const factor = matrix[i][n];
          for (let j = 0; j <= n; j++) matrix[i][j] -= factor * matrix[row][j];
          matrix[i][n] = 0;
          const E = eye(m);
          E[i][row] = -factor;
          snapshot(`R${i + 1} − (${shown(factor)}) R${row + 1}`, E);
        }
    }
    return {
      kind: inconsistent ? "none" : reduced.rank === n ? "unique" : "infinite",
      rank: reduced.rank,
      augRank: reduced.rank + (inconsistent ? 1 : 0),
      particular: inconsistent ? null : particular,
      basis,
      rref: reduced.matrix,
      steps: reduced.steps,
    };
  }
  const nullspace = (A) => basisFromRref(rref(A), A[0].length);
  function gramSchmidt(vectors) {
    const orthogonal = [],
      orthonormal = [],
      dependentIndices = [];
    vectors.forEach((v, index) => {
      let residual = v.slice();
      // A second projection pass keeps already-orthogonal directions accurate.
      for (let pass = 0; pass < 2; pass++)
        for (const q of orthonormal) {
          const projection = dot(residual, q);
          residual = residual.map((x, j) => x - projection * q[j]);
        }
      const length = norm(residual),
        threshold = 64 * EPS * Math.max(v.length, vectors.length) * norm(v);
      if (length <= threshold) {
        dependentIndices.push(index);
        return;
      }
      orthogonal.push(residual);
      orthonormal.push(residual.map((x) => x / length));
    });
    return { orthogonal, orthonormal, dependentIndices };
  }
  function normalizeDirection(v) {
    const length = norm(v),
      first = v.find((x) => x !== 0),
      sign = first < 0 ? -1 : 1;
    return v.map((x) => (sign * x) / length);
  }
  function eigen2(A) {
    if (squareSize(A) !== 2) throw Error("此演示使用二阶矩阵。");
    const magnitude = maxAbs(A);
    if (magnitude === 0)
      return {
        values: [0, 0],
        vectors: [
          [1, 0],
          [0, 1],
        ],
        diagonalizable: true,
      };
    const [[a, b], [c, d]] = A.map((row) => row.map((x) => x / magnitude)),
      trace = a + d;
    const term1 = (a - d) ** 2,
      term2 = 4 * b * c;
    let discriminant = term1 + term2;
    if (Math.abs(discriminant) <= 8 * EPS * (Math.abs(term1) + Math.abs(term2)))
      discriminant = 0;
    if (discriminant < 0) {
      const re = (trace / 2) * magnitude,
        im = (Math.sqrt(-discriminant) / 2) * magnitude;
      return {
        values: [
          { re, im },
          { re, im: -im },
        ],
        vectors: [null, null],
        diagonalizable: false,
      };
    }
    const vectorFor = (lambda) => {
      const u = [a - lambda, b],
        v = [c, d - lambda],
        row = norm(u) >= norm(v) ? u : v;
      return normalizeDirection([-row[1], row[0]]);
    };
    if (discriminant === 0) {
      const lambda = trace / 2,
        scalar = b === 0 && c === 0 && a === d;
      return {
        values: [lambda * magnitude, lambda * magnitude],
        vectors: scalar
          ? [
              [1, 0],
              [0, 1],
            ]
          : [vectorFor(lambda), null],
        diagonalizable: scalar,
      };
    }
    const root = Math.sqrt(discriminant) / 2;
    const first = trace / 2 + (trace < 0 ? -root : root),
      second = (a * d - b * c) / first;
    const values = [first, second].sort((x, y) => x - y);
    return {
      values: values.map((x) => x * magnitude),
      vectors: values.map(vectorFor),
      diagonalizable: true,
    };
  }
  function symmetricEigen(A) {
    const n = squareSize(A),
      magnitude = maxAbs(A),
      vectors = eye(n);
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (
          Math.abs(A[i][j] - A[j][i]) >
          32 * EPS * Math.max(magnitude, Math.abs(A[i][j]), Math.abs(A[j][i]))
        )
          throw Error("正交对角化需要实对称矩阵，请使 aᵢⱼ = aⱼᵢ。");
    if (magnitude === 0) return { values: Array(n).fill(0), vectors };
    const M = A.map((row) => row.map((x) => x / magnitude));
    for (let iteration = 0; iteration < 80 * n * n; iteration++) {
      let p = 0,
        q = 0,
        largest = 0;
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++)
          if (Math.abs(M[i][j]) > largest) {
            largest = Math.abs(M[i][j]);
            p = i;
            q = j;
          }
      if (largest <= 16 * EPS) break;
      const theta = 0.5 * Math.atan2(2 * M[p][q], M[q][q] - M[p][p]),
        c = Math.cos(theta),
        s = Math.sin(theta);
      const app = M[p][p],
        aqq = M[q][q],
        apq = M[p][q];
      for (let k = 0; k < n; k++)
        if (k !== p && k !== q) {
          const akp = M[k][p],
            akq = M[k][q];
          M[k][p] = M[p][k] = c * akp - s * akq;
          M[k][q] = M[q][k] = s * akp + c * akq;
        }
      M[p][p] = c * c * app - 2 * s * c * apq + s * s * aqq;
      M[q][q] = s * s * app + 2 * s * c * apq + c * c * aqq;
      M[p][q] = M[q][p] = 0;
      for (let k = 0; k < n; k++) {
        const vkp = vectors[k][p],
          vkq = vectors[k][q];
        vectors[k][p] = c * vkp - s * vkq;
        vectors[k][q] = s * vkp + c * vkq;
      }
    }
    const order = Array.from({ length: n }, (_, i) => i).sort(
      (i, j) => M[i][i] - M[j][j],
    );
    const columns = order.map((i) =>
      normalizeDirection(vectors.map((row) => row[i])),
    );
    return {
      values: order.map((i) => M[i][i] * magnitude),
      vectors: transpose(columns),
    };
  }
  function ldlt2(A) {
    if (squareSize(A) !== 2) throw Error("配方法演示使用二阶对称矩阵。");
    if (Math.abs(A[0][1] - A[1][0]) > 32 * EPS * maxAbs(A))
      throw Error("二次型矩阵应为对称矩阵。");
    const a = A[0][0],
      b = A[0][1],
      c = A[1][1];
    if (a === 0)
      return b === 0
        ? {
            possible: true,
            L: eye(2),
            D: [
              [0, 0],
              [0, c],
            ],
          }
        : { possible: false, L: null, D: null };
    return {
      possible: true,
      L: [
        [1, 0],
        [b / a, 1],
      ],
      D: [
        [a, 0],
        [0, c - (b / a) * b],
      ],
    };
  }
  return {
    parse,
    det,
    cofactors,
    inverse,
    transpose,
    multiply,
    add,
    scale,
    eye,
    permutations,
    rref,
    solve,
    nullspace,
    gramSchmidt,
    eigen2,
    symmetricEigen,
    ldlt2,
  };
});
