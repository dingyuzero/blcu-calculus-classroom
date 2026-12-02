"use strict";

// Chapter five and six classrooms. Matrices use the shared LA numerical core.
function laAdvPreset(id, entries, apply) {
  $("#" + id).addEventListener("change", () =>
    apply(entries[$("#" + id).value]),
  );
}
function laAdvSet(id, matrix) {
  $("#" + id).value = matrix.map((row) => row.join(" ")).join("\n");
}
function laAdvSquare(A, n) {
  if (A.length !== A[0].length || (n && A.length !== n))
    throw Error(n ? `请输入 ${n}×${n} 矩阵。` : "请输入方阵。");
}
function laAdvSymmetric(A, n) {
  laAdvSquare(A, n);
  const scale = Math.max(...A.flat().map(Math.abs));
  if (
    A.some((r, i) =>
      r.some((v, j) => Math.abs(v - A[j][i]) > 32 * Number.EPSILON * scale),
    )
  )
    throw Error("二次型矩阵请填写对称矩阵：aᵢⱼ = aⱼᵢ。");
}
function laAdvColumn(vector) {
  return vector.map((x) => [x]);
}
function laAdvApply(A, vector) {
  return LA.multiply(A, laAdvColumn(vector)).map((r) => r[0]);
}
function laAdvColumns(A) {
  return LA.transpose(A);
}
function laAdvDot(a, b) {
  return a.reduce((s, v, i) => s + v * b[i], 0);
}
function laAdvVector(v) {
  return "(" + v.map((x) => fmt(x, 4)).join(", ") + ")";
}
function laAdvBasis(vectors, dimension, title) {
  return vectors.length
    ? laHTMLMatrix(LA.transpose(vectors), title)
    : `<p><strong>${esc(title)}</strong>为空集 ∅；对应零子空间 {0} ⊂ ℝ<sup>${dimension}</sup>，维数为 0。</p>`;
}
function laAdvEigenTolerances(A, eigen) {
  // Resolve each direction at its own scale. A tiny diagonal entry can be
  // meaningful while a similarly small cancellation residue represents zero.
  return eigen.values.map((_, k) =>
    A.reduce(
      (sum, row, i) =>
        sum +
        row.reduce(
          (s, value, j) =>
            s +
            64 *
              Number.EPSILON *
              Math.abs(eigen.vectors[i][k] * value * eigen.vectors[j][k]),
          0,
        ),
      0,
    ),
  );
}
function laAdvContourDescription(A, level) {
  const eigen = LA.symmetricEigen(A),
    tolerance = laAdvEigenTolerances(A, eigen);
  const positive = eigen.values.filter((v, i) => v > tolerance[i]).length;
  const negative = eigen.values.filter((v, i) => v < -tolerance[i]).length;
  if (level === 0) {
    if (!positive && !negative)
      return "k=0 时，每个点都满足方程，等高集是整个平面";
    if (positive && negative) return "k=0 时，等高集是两条相交直线";
    if (positive + negative === 1) return "k=0 时，等高集是通过原点的一条直线";
    return "k=0 时，等高集只有原点";
  }
  if ((level > 0 && !positive) || (level < 0 && !negative))
    return `当前二次型取不到 ${fmt(level)}，因此这条等高线为空`;
  if (positive && negative) return "当前等高线是双曲线";
  if (positive + negative === 1) return "当前等高线是两条平行直线";
  return "当前等高线是椭圆";
}
function laAdvArrow(f, vector, color, label, origin = [0, 0]) {
  const end = [origin[0] + vector[0], origin[1] + (vector[1] || 0)];
  f.line(origin, end, color, "", 3);
  f.point(...end, color, false, label);
}
function laAdvExtent(...vectors) {
  return Math.max(3, ...vectors.flat().map((v) => Math.abs(v) * 1.35));
}
function laAdvComplex(v) {
  if (typeof v === "number") return fmt(v, 5);
  return `${fmt(v.re, 5)} ${v.im < 0 ? "−" : "+"} ${fmt(Math.abs(v.im), 5)}i`;
}

function laOrthogonal() {
  const presets = {
    plane: [
      [2, 1],
      [1, 2],
    ],
    dependent: [
      [1, 2],
      [2, 4],
    ],
    space: [
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
    ],
  };
  laSetup(
    select("lao-example", "向量组", [
      ["plane", "平面中的两个向量"],
      ["dependent", "两个相关向量"],
      ["space", "三维中的三个向量"],
    ]) +
      laMatrixInput("lao-a", "向量按列输入", presets.plane) +
      range("lao-t", "去掉投影的进度", 1, 0, 1, 0.02),
    "从内积读出长度和夹角，把一个向量在另一个方向上的分量去掉。",
    "u₂ = v₂ − ⟨v₂,u₁⟩/⟨u₁,u₁⟩ · u₁；qᵢ = uᵢ / ‖uᵢ‖",
    [
      "拖动进度，观察橙色向量减去沿紫色方向的投影。",
      "查看正交化后的内积：不同列的内积为 0。",
      "选择三维向量组，比较正交基与单位正交基。",
    ],
  );
  laAdvPreset("lao-example", presets, (A) => laAdvSet("lao-a", A));
  laBind(() => {
    const A = laRead("lao-a");
    if (A.length < 2) throw Error("每个向量至少输入两个坐标。");
    const vectors = laAdvColumns(A),
      gs = LA.gramSchmidt(vectors),
      t = Number($("#lao-t").value),
      u = vectors[0],
      hasSecond = vectors.length > 1,
      v = vectors[1] || u.map(() => 0),
      length = Math.hypot(...u),
      unit = length ? u.map((x) => x / length) : u.map(() => 0),
      proj = unit.map((x) => x * laAdvDot(v, unit)),
      moving = v.map((x, i) => x - t * proj[i]),
      extent = laAdvExtent(u, v, moving);
    laPlot((f, d) => {
      laAdvArrow(f, u, purple, "v₁");
      if (hasSecond) {
        laAdvArrow(f, v, orange, "v₂");
        laAdvArrow(f, moving, teal, `v₂ − ${fmt(t, 2)}投影`);
        f.line([proj[0], proj[1]], [v[0], v[1]], "#8b97a8", "5 4", 2);
      }
      d.text(
        52,
        30,
        !hasSecond
          ? "单个非零向量除以长度，即得到单位向量"
          : A.length === 2
            ? "去掉平行分量，得到垂直分量"
            : "图示前两个坐标投影；完整向量见下表",
        "#536179",
        16,
      );
    }, extent);
    const gram = LA.multiply(LA.transpose(A), A),
      Q = gs.orthonormal.length ? LA.transpose(gs.orthonormal) : null;
    laResult(
      `<p>${hasSecond ? "紫色 v₁，橙色 v₂，青色为当前去掉投影后的向量。" : "当前向量组只有一列，非零向量归一化后就是一组单位正交基。"}内积为零表示正交，‖v‖=√⟨v,v⟩。</p>${laHTMLMatrix(gram, "原向量的内积矩阵 AᵀA")}${laAdvBasis(gs.orthogonal, A.length, "正交向量组")}${Q ? laHTMLMatrix(Q, "单位正交向量组 Q") + laHTMLMatrix(LA.multiply(LA.transpose(Q), Q), "QᵀQ") : ""}<p>${gs.dependentIndices.length ? `第 ${gs.dependentIndices.map((i) => i + 1).join("、")} 列去掉已有方向后为零；保留 ${gs.orthogonal.length} 个独立方向。` : `得到 ${gs.orthogonal.length} 个两两正交的方向。`}</p>`,
      `${gs.orthogonal.length} 个独立方向`,
      "内积决定夹角；归一化令长度为 1。",
      ["向量", ...A.map((_, i) => "坐标 " + (i + 1)), "长度"],
      vectors.map((v, i) => ["v" + (i + 1), ...v, Math.hypot(...v)]),
    );
  });
}

function laEigen() {
  const presets = {
    stretch: [
      [2, 1],
      [1, 2],
    ],
    reflection: [
      [1, 0],
      [0, -1],
    ],
    rotation: [
      [0, -1],
      [1, 0],
    ],
    jordan: [
      [1, 1],
      [0, 1],
    ],
    scalar: [
      [2, 0],
      [0, 2],
    ],
  };
  laSetup(
    select("lae-example", "矩阵例子", [
      ["stretch", "两个特征方向"],
      ["reflection", "镜面反射"],
      ["rotation", "旋转 90°"],
      ["jordan", "重根与一个特征方向"],
      ["scalar", "重根与全部方向"],
    ]) +
      laMatrixInput("lae-a", "矩阵 A（2×2）", presets.stretch) +
      range("lae-angle", "向量 v 的方向（度）", 30, 0, 360, 1),
    "沿特征向量方向作用时，矩阵只改变向量的倍数。",
    "Av = λv；det(λI−A)=0",
    [
      "转动紫色向量 v，比较橙色 Av 的方向。",
      "沿虚线所示特征方向，观察同向伸长或反向翻转。",
      "切换旋转矩阵与两个重根例子，比较特征空间。",
    ],
  );
  laAdvPreset("lae-example", presets, (A) => laAdvSet("lae-a", A));
  laBind(() => {
    const A = laRead("lae-a");
    laAdvSquare(A, 2);
    const eig = LA.eigen2(A),
      angle = (Number($("#lae-angle").value) * Math.PI) / 180,
      v = [Math.cos(angle), Math.sin(angle)],
      Av = laAdvApply(A, v),
      extent = Math.max(2.5, ...A.map((row) => Math.hypot(...row) * 1.35));
    laPlot((f, d) => {
      const circle = Array.from({ length: 181 }, (_, i) => [
        Math.cos((i * Math.PI) / 90),
        Math.sin((i * Math.PI) / 90),
      ]);
      f.path(circle, "#bbb3d3", 1.8, "4 4");
      f.path(
        circle.map((p) => laAdvApply(A, p)),
        orange,
        2,
      );
      eig.vectors.forEach((w, i) => {
        if (w) {
          const norm = Math.hypot(...w);
          f.line(
            w.map((x) => (-extent * x) / norm),
            w.map((x) => (extent * x) / norm),
            i === 0 ? teal : "#b65d85",
            "5 4",
            1.8,
          );
        }
      });
      laAdvArrow(f, v, purple, "v");
      laAdvArrow(f, Av, orange, "Av");
      d.text(
        52,
        30,
        "单位圆经过 A 变成橙色曲线；虚线标出实特征方向",
        "#536179",
        16,
      );
    }, extent);
    const trace = A[0][0] + A[1][1],
      det = LA.det(A),
      complex = eig.values.some((x) => typeof x !== "number"),
      rows = eig.values.map((x, i) => [
        "λ" + (i + 1),
        typeof x === "number" ? x : x.re,
        typeof x === "number" ? 0 : x.im,
        eig.vectors[i]?.[0] ?? "",
        eig.vectors[i]?.[1] ?? "",
      ]);
    laResult(
      `<p>特征多项式为 λ² − (${fmt(trace)})λ + (${fmt(det)})。两个特征值之和为 tr(A)，乘积为 det(A)。</p>${laHTMLMatrix(A, "A")}${laHTMLMatrix([v, Av], "两行分别为 v 与 Av")}<p>${complex ? "这个实矩阵有一对共轭复特征值，平面内没有保持方向的非零实向量。" : eig.diagonalizable ? "可以找到两个独立实特征向量，把它们作为新基可将 A 对角化。" : "重特征值只有一个独立实特征方向，特征空间的维数为 1。"}</p>`,
      eig.values.map(laAdvComplex).join("，"),
      "特征值决定沿相应方向的伸缩倍数。",
      ["特征值", "实部", "虚部", "实特征向量 x₁", "实特征向量 x₂"],
      rows,
    );
  });
}

function laSimilarity() {
  const presets = {
    symmetric: {
      a: [
        [2, 1],
        [1, 2],
      ],
      p: [
        [1, 1],
        [1, -1],
      ],
    },
    triangular: {
      a: [
        [2, 1],
        [0, 3],
      ],
      p: [
        [1, 1],
        [0, 1],
      ],
    },
    jordan: {
      a: [
        [1, 1],
        [0, 1],
      ],
      p: [
        [1, 0],
        [0, 1],
      ],
    },
    three: {
      a: [
        [2, 1, 0],
        [0, 3, 0],
        [0, 0, 4],
      ],
      p: [
        [1, 1, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
    },
  };
  laSetup(
    select("las-example", "相似变换例子", [
      ["symmetric", "对称矩阵的特征基"],
      ["triangular", "非正交的特征基"],
      ["jordan", "重根与一个特征方向"],
      ["three", "三阶矩阵"],
    ]) +
      laMatrixInput("las-a", "矩阵 A", presets.symmetric.a) +
      laMatrixInput("las-p", "新基矩阵 P（基向量按列）", presets.symmetric.p),
    "同一个线性变换，用另一组基描述，矩阵变成 P⁻¹AP。",
    "B = P⁻¹AP；AP = PB",
    [
      "观察新基向量 p₁、p₂ 与它们经过 A 后的像。",
      "查看 B 是否为对角矩阵。",
      "改动 P 的一列，观察坐标表示怎样变化。",
    ],
  );
  laAdvPreset("las-example", presets, (o) => {
    laAdvSet("las-a", o.a);
    laAdvSet("las-p", o.p);
  });
  laBind(() => {
    const A = laRead("las-a"),
      P = laRead("las-p");
    laAdvSquare(A);
    laAdvSquare(P);
    if (A.length !== P.length) throw Error("A 与 P 请使用同一阶数。");
    const inv = LA.inverse(P);
    if (!inv) throw Error("P 的列需构成一组基：请选择可逆的 P。");
    const B = LA.multiply(LA.multiply(inv, A), P),
      AP = LA.multiply(A, P),
      cols = laAdvColumns(P),
      images = laAdvColumns(AP),
      extent = laAdvExtent(...cols, ...images),
      tolerance = LA.multiply(
        LA.multiply(
          inv.map((row) => row.map((v) => 64 * Number.EPSILON * Math.abs(v))),
          A.map((row) => row.map(Math.abs)),
        ),
        P.map((row) => row.map(Math.abs)),
      ),
      diagonal = B.every((r, i) =>
        r.every((v, j) => i === j || Math.abs(v) <= tolerance[i][j]),
      );
    laPlot((f, d) => {
      cols
        .slice(0, 2)
        .forEach((v, i) => laAdvArrow(f, v, i ? teal : purple, "p" + (i + 1)));
      images
        .slice(0, 2)
        .forEach((v, i) => laAdvArrow(f, v, orange, "Ap" + (i + 1)));
      d.text(
        52,
        30,
        A.length === 2
          ? "基向量与经过变换后的方向"
          : "图示前两个坐标投影；完整关系见矩阵",
        "#536179",
        16,
      );
    }, extent);
    const trace = (M) => M.reduce((s, r, i) => s + r[i], 0),
      realState = A.length === 2 ? LA.eigen2(A) : null;
    laResult(
      `${laHTMLMatrix(B, "B = P⁻¹AP")}${laHTMLMatrix(AP, "AP")}${laHTMLMatrix(LA.multiply(P, B), "PB")}<p>${diagonal ? "B 为对角矩阵：每个新基方向分别伸缩，列向量 pᵢ 是 A 的特征向量。" : realState && !realState.diagonalizable ? "该矩阵没有两条独立实特征方向，不能在实数域用特征基对角化。" : `B 含非零的非对角元素；若能找到 ${A.length} 个线性无关的特征向量，以它们为列组成 P，就能将 A 对角化。`}</p>`,
      diagonal ? "已经对角化" : "得到新的坐标表示",
      "相似变换保留特征多项式、行列式、迹和秩。",
      ["量", "A", "P⁻¹AP"],
      [
        ["行列式", LA.det(A), LA.det(B)],
        ["迹", trace(A), trace(B)],
        ["秩", LA.rref(A).rank, LA.rref(B).rank],
      ],
    );
  });
}

function laAdvContours(f, A, level, extent) {
  const eigen = LA.symmetricEigen(A),
    l = eigen.values,
    Q = eigen.vectors,
    tol = laAdvEigenTolerances(A, eigen);
  if (level === 0) {
    if (l.every((v, i) => Math.abs(v) <= tol[i])) {
      f.path(
        [
          [-extent, -extent],
          [extent, -extent],
          [extent, extent],
          [-extent, extent],
          [-extent, -extent],
        ],
        teal,
        1,
        "",
        "#e5f3ee",
      );
      return;
    }
    if (l[0] < -tol[0] && l[1] > tol[1]) {
      for (const sign of [-1, 1]) {
        const v = laAdvApply(Q, [
            Math.sqrt(Math.abs(l[1])),
            sign * Math.sqrt(Math.abs(l[0])),
          ]),
          n = Math.hypot(...v);
        f.line(
          v.map((x) => (-extent * 2 * x) / n),
          v.map((x) => (extent * 2 * x) / n),
          teal,
          "",
          2.5,
        );
      }
    } else {
      const index = l.findIndex((v, i) => Math.abs(v) <= tol[i]);
      if (index >= 0) {
        const v = Q.map((row) => row[index]);
        f.line(
          v.map((x) => -extent * 2 * x),
          v.map((x) => extent * 2 * x),
          teal,
          "",
          2.5,
        );
      } else f.point(0, 0, teal);
    }
    return;
  }
  const points = Array.from({ length: 1441 }, (_, i) => {
    const theta = (i * Math.PI) / 720,
      u = [Math.cos(theta), Math.sin(theta)],
      value = laAdvDot(u, laAdvApply(A, u)),
      r = level / value > 0 ? Math.sqrt(level / value) : NaN;
    return Number.isFinite(r) && r < extent * 8
      ? u.map((v) => v * r)
      : [NaN, NaN];
  });
  f.path(points, teal, 2.8);
}

function laQuadratic() {
  const presets = {
    positive: [
      [2, 1],
      [1, 2],
    ],
    indefinite: [
      [1, 0],
      [0, -1],
    ],
    semidefinite: [
      [1, 1],
      [1, 1],
    ],
    negative: [
      [-2, -1],
      [-1, -2],
    ],
    three: [
      [2, 1, 0],
      [1, 2, 0],
      [0, 0, 3],
    ],
  };
  laSetup(
    select("laq-example", "二次型例子", [
      ["positive", "正定：旋转的椭圆"],
      ["indefinite", "不定：双曲线"],
      ["semidefinite", "半正定"],
      ["negative", "负定"],
      ["three", "三元正定二次型"],
    ]) +
      laMatrixInput("laq-a", "对称矩阵 A", presets.positive) +
      range("laq-level", "等高线 f(x)=k 中的 k", 2, -4, 4, 0.25),
    "交叉项来自坐标方向的选择。转到正交特征基，二次型只剩各方向的平方。",
    "f(x)=xᵀAx；x=Qy；QᵀAQ=diag(λ₁,…,λₙ)",
    [
      "拖动等高线数值 k，观察曲线形状。",
      "比较正定、半正定与不定例子。",
      "查看特征值、正交变换矩阵及顺序主子式。",
    ],
  );
  laAdvPreset("laq-example", presets, (A) => laAdvSet("laq-a", A));
  laBind(() => {
    const A = laRead("laq-a");
    laAdvSymmetric(A);
    if (A.length < 2) throw Error("请输入至少二阶对称矩阵。");
    const eig = LA.symmetricEigen(A),
      tol = laAdvEigenTolerances(A, eig),
      pos = eig.values.filter((v, i) => v > tol[i]).length,
      neg = eig.values.filter((v, i) => v < -tol[i]).length,
      kind =
        pos === A.length
          ? "正定"
          : neg === A.length
            ? "负定"
            : pos && neg
              ? "不定"
              : pos
                ? "半正定"
                : neg
                  ? "半负定"
                  : "零二次型",
      level = Number($("#laq-level").value),
      slice = A.slice(0, 2).map((r) => r.slice(0, 2)),
      small = LA.symmetricEigen(slice);
    laPlot((f, d) => {
      laAdvContours(f, slice, level, 4);
      small.vectors[0].forEach((_, i) => {
        const v = small.vectors.map((row) => row[i]);
        f.line(
          v.map((x) => -4 * x),
          v.map((x) => 4 * x),
          i ? orange : purple,
          "5 4",
          1.5,
        );
      });
      d.text(
        52,
        30,
        A.length === 2
          ? `等高线 xᵀAx = ${fmt(level)}；虚线为正交特征方向`
          : `二维截面 x₃=…=xₙ=0，f(x)=${fmt(level)}`,
        "#536179",
        16,
      );
    }, 4);
    const D = LA.multiply(
        LA.multiply(LA.transpose(eig.vectors), A),
        eig.vectors,
      ),
      minors = A.map((_, i) =>
        LA.det(A.slice(0, i + 1).map((row) => row.slice(0, i + 1))),
      );
    laResult(
      `<p>该二次型为<strong>${kind}</strong>。惯性指数：正 ${pos}，负 ${neg}，零 ${A.length - pos - neg}。正定对应所有特征值为正，也等价于所有顺序主子式为正。</p><p>${A.length > 2 ? "图中的二维截面上，" : ""}${laAdvContourDescription(slice, level)}。</p>${laHTMLMatrix(eig.vectors, "正交特征基 Q")}${laHTMLMatrix(D, "标准形矩阵 QᵀAQ")}<p>标准形：${eig.values.map((v, i) => `(${fmt(v)})y${i + 1}²`).join(" + ")}。</p>`,
      kind,
      `特征值：${eig.values.map((v) => fmt(v)).join("，")}`,
      ["序号", "特征值", "顺序主子式"],
      eig.values.map((v, i) => [i + 1, v, minors[i]]),
    );
  });
}

function laCompleting() {
  const presets = {
    ordinary: [
      [2, 1],
      [1, 3],
    ],
    cross: [
      [0, 1],
      [1, 0],
    ],
    semidefinite: [
      [1, 2],
      [2, 4],
    ],
    swap: [
      [0, 0],
      [0, 2],
    ],
    zero: [
      [0, 0],
      [0, 0],
    ],
  };
  laSetup(
    select("lac-example", "配方例子", [
      ["ordinary", "含平方项和交叉项"],
      ["cross", "只有交叉项 2x₁x₂"],
      ["semidefinite", "完全平方"],
      ["swap", "交换变量"],
      ["zero", "零二次型"],
    ]) +
      laMatrixInput("lac-a", "对称矩阵 A（2×2）", presets.ordinary) +
      range("lac-x", "x₁", 1, -2, 2, 0.1) +
      range("lac-y", "x₂", 1, -2, 2, 0.1),
    "把交叉项吸收到一个完全平方中，得到二次型的标准形。",
    "a x₁²+2b x₁x₂+c x₂² = a(x₁+b/a·x₂)²+(c−b²/a)x₂²",
    [
      "改变点 x，比较配方前后的数值。",
      "选择只有交叉项的例子，先换元再配方。",
      "比较配方法的合同变换与上一页的正交对角化。",
    ],
  );
  laAdvPreset("lac-example", presets, (A) => laAdvSet("lac-a", A));
  laBind(() => {
    const A = laRead("lac-a");
    laAdvSymmetric(A, 2);
    let S = LA.eye(2),
      B = A,
      note = "直接以 x₁ 的平方项配方。";
    const tol = 64 * Number.EPSILON * Math.max(...A.flat().map(Math.abs));
    if (Math.abs(A[0][0]) <= tol && Math.abs(A[1][1]) > tol) {
      S = [
        [0, 1],
        [1, 0],
      ];
      note = "先交换 x₁、x₂，再配方。";
    } else if (Math.abs(A[0][0]) <= tol && Math.abs(A[0][1]) > tol) {
      const h = 1 / Math.sqrt(2);
      S = [
        [h, h],
        [h, -h],
      ];
      note = "先令 x₁=(z₁+z₂)/√2，x₂=(z₁−z₂)/√2，再配方。";
    }
    B = LA.multiply(LA.multiply(LA.transpose(S), A), S);
    const factor = LA.ldlt2(B);
    if (!factor.possible) throw Error("请先选用含非零平方项的变量顺序。");
    const T = LA.transpose(factor.L),
      P = LA.multiply(S, LA.inverse(T)),
      x = [Number($("#lac-x").value), Number($("#lac-y").value)],
      z = laAdvApply(LA.transpose(S), x),
      y = laAdvApply(T, z),
      before = laAdvDot(x, laAdvApply(A, x)),
      after = laAdvDot(y, laAdvApply(factor.D, y)),
      extent = Math.max(4, laAdvExtent(x, y));
    laPlot((f, d) => {
      laAdvContours(f, A, before, extent);
      laAdvArrow(f, x, purple, "x");
      laAdvArrow(f, y, orange, "y（新坐标）");
      d.text(
        52,
        30,
        "青色为经过 x 的等高线；两种坐标给出同一二次型值",
        "#536179",
        16,
      );
    }, extent);
    laResult(
      `<p>${note} 写成 x=Py 后，PᵀAP=D。</p>${laHTMLMatrix(P, "合同变换矩阵 P")}${laHTMLMatrix(factor.D, "标准形 D")}${laHTMLMatrix(LA.multiply(LA.multiply(LA.transpose(P), A), P), "核对 PᵀAP")}<p>配方后的表达式：(${fmt(factor.D[0][0])})y₁² + (${fmt(factor.D[1][1])})y₂²。合同变换保持正、负平方项的个数。</p>`,
      `${fmt(before)} = ${fmt(after)}`,
      "左边是 xᵀAx，右边是 yᵀDy。",
      ["坐标", "第一个分量", "第二个分量"],
      [
        ["原坐标 x", ...x],
        ["新坐标 y", ...y],
      ],
    );
  });
}

function laBasis() {
  const presets = {
    oblique: {
      b: [
        [1, 0],
        [0, 1],
      ],
      c: [
        [1, 1],
        [0, 1],
      ],
    },
    rotated: {
      b: [
        [1, 0],
        [0, 1],
      ],
      c: [
        [0.6, -0.8],
        [0.8, 0.6],
      ],
    },
    both: {
      b: [
        [1, 1],
        [1, -1],
      ],
      c: [
        [2, 0],
        [1, 1],
      ],
    },
  };
  laSetup(
    select("lab-example", "两组基", [
      ["oblique", "标准基与斜基"],
      ["rotated", "标准基与旋转基"],
      ["both", "两组一般基"],
    ]) +
      laMatrixInput("lab-b", "旧基 B（基向量按列）", presets.oblique.b) +
      laMatrixInput("lab-c", "新基 C（基向量按列）", presets.oblique.c) +
      range("lab-x", "向量 x 的水平坐标", 2, -3, 3, 0.1) +
      range("lab-y", "向量 x 的竖直坐标", 1, -3, 3, 0.1),
    "向量是固定的几何对象，坐标是它在一组基下的系数。",
    "x = Bα = Cβ；β = C⁻¹Bα",
    [
      "移动向量 x，比较它在两组基下的坐标。",
      "改变新基方向，看坐标如何变化。",
      "沿折线把两个基向量的倍数相加，得到同一个 x。",
    ],
  );
  laAdvPreset("lab-example", presets, (o) => {
    laAdvSet("lab-b", o.b);
    laAdvSet("lab-c", o.c);
  });
  laBind(() => {
    const B = laRead("lab-b"),
      C = laRead("lab-c");
    laAdvSquare(B, 2);
    laAdvSquare(C, 2);
    const Bi = LA.inverse(B),
      Ci = LA.inverse(C);
    if (!Bi || !Ci) throw Error("两组基都需要两个独立向量。");
    const x = [Number($("#lab-x").value), Number($("#lab-y").value)],
      alpha = laAdvApply(Bi, x),
      beta = laAdvApply(Ci, x),
      transition = LA.multiply(Ci, B),
      bc = laAdvColumns(B),
      cc = laAdvColumns(C),
      bpart = bc[0].map((v) => v * alpha[0]),
      cpart = cc[0].map((v) => v * beta[0]),
      extent = laAdvExtent(x, ...bc, ...cc, bpart, cpart);
    laPlot((f, d) => {
      bc.forEach((v, i) => laAdvArrow(f, v, purple, "b" + (i + 1)));
      cc.forEach((v, i) => laAdvArrow(f, v, orange, "c" + (i + 1)));
      f.path([[0, 0], bpart, x], purple, 2, "5 4");
      f.path([[0, 0], cpart, x], orange, 2, "5 4");
      laAdvArrow(f, x, teal, "x");
      d.text(
        52,
        30,
        "紫色旧基、橙色新基；两条分解路径到达同一个向量",
        "#536179",
        16,
      );
    }, extent);
    laResult(
      `${laHTMLMatrix(laAdvColumn(alpha), "旧基坐标 α")}${laHTMLMatrix(laAdvColumn(beta), "新基坐标 β")}${laHTMLMatrix(transition, "坐标变换矩阵 C⁻¹B")}<p>基 B 的两个向量线性无关并张成平面，因此每个向量都有唯一坐标。更换基不改变向量，也不改变空间的维数 2。</p>`,
      `${laAdvVector(alpha)} → ${laAdvVector(beta)}`,
      "同一个 x，使用不同的基记录。",
      ["表示", "横坐标", "纵坐标"],
      [
        ["x", ...x],
        ["Bα", ...laAdvApply(B, alpha)],
        ["Cβ", ...laAdvApply(C, beta)],
      ],
    );
  });
}

function laLinearMap() {
  const presets = {
    shear: {
      a: [
        [1, 1],
        [0, 1],
      ],
      x: [[1], [1]],
    },
    projection: {
      a: [
        [1, 0],
        [0, 0],
      ],
      x: [[1], [2]],
    },
    threeToTwo: {
      a: [
        [1, 0, 1],
        [0, 1, 1],
      ],
      x: [[1], [1], [1]],
    },
    twoToThree: {
      a: [
        [1, 0],
        [0, 1],
        [1, 1],
      ],
      x: [[1], [1]],
    },
  };
  laSetup(
    select("lam-example", "线性变换例子", [
      ["shear", "平面剪切"],
      ["projection", "投影到横轴"],
      ["threeToTwo", "三维到二维"],
      ["twoToThree", "二维到三维"],
    ]) +
      laMatrixInput("lam-a", "变换矩阵 A", presets.shear.a) +
      laMatrixInput("lam-x", "输入向量 x（按列）", presets.shear.x) +
      range("lam-scale", "向量倍数 c", 1, -2, 2, 0.1),
    "矩阵的各列记录基向量的像。核描述消失的方向，像描述能到达的方向。",
    "T(x)=Ax；T(cx)=cT(x)；dim ker(T)+dim im(T)=dim V",
    [
      "拖动倍数 c，比较输入与输出怎样同步缩放。",
      "切换投影例子，观察哪些方向被压到零。",
      "查看矩阵的列空间、核与维数关系。",
    ],
  );
  laAdvPreset("lam-example", presets, (o) => {
    laAdvSet("lam-a", o.a);
    laAdvSet("lam-x", o.x);
  });
  laBind(() => {
    const A = laRead("lam-a"),
      column = laRead("lam-x");
    if (column[0].length !== 1 || column.length !== A[0].length)
      throw Error(`输入向量请填 ${A[0].length} 行 1 列。`);
    const x = column.map((r) => r[0]),
      c = Number($("#lam-scale").value),
      cx = x.map((v) => c * v),
      y = laAdvApply(A, x),
      cy = laAdvApply(A, cx),
      reduced = LA.rref(A),
      kernel = LA.nullspace(A),
      image = reduced.pivots.map((j) => A.map((row) => row[j])),
      extent = laAdvExtent(cx, cy, ...kernel, ...image),
      d = trigDrawing(720, 400),
      left = d.frame(
        55,
        55,
        270,
        270,
        -extent,
        extent,
        -extent,
        extent,
        `输入空间 ℝ${A[0].length}`,
      ),
      right = d.frame(
        410,
        55,
        270,
        270,
        -extent,
        extent,
        -extent,
        extent,
        `输出空间 ℝ${A.length}`,
      );
    kernel.forEach((v, i) => laAdvArrow(left, v, teal, "核方向" + (i + 1)));
    image.forEach((v, i) => laAdvArrow(right, v, teal, "像方向" + (i + 1)));
    laAdvArrow(left, cx, purple, "cx");
    laAdvArrow(right, cy, orange, "A(cx)");
    d.text(
      55,
      375,
      A.length > 2 || A[0].length > 2
        ? "图显示前两个坐标投影；完整坐标与基在下方。"
        : "核在左图，像在右图。矩阵的列就是标准基向量的像。",
      "#536179",
      16,
    );
    d.finish();
    const unit = Array.from({ length: x.length }, (_, i) => (i === 0 ? 1 : 0)),
      sum = x.map((v, i) => v + unit[i]),
      addLeft = laAdvApply(A, sum),
      addRight = laAdvApply(A, x).map((v, i) => v + laAdvApply(A, unit)[i]);
    laResult(
      `${laHTMLMatrix(laAdvColumn(cy), "输出 A(cx)")}${laAdvBasis(kernel, A[0].length, "核的一组基")}${laAdvBasis(image, A.length, "像的一组基")}<p>核的维数 ${kernel.length} + 像的维数 ${reduced.rank} = 定义域维数 ${A[0].length}。</p><p>加法性示例（e₁ 为第一标准基向量）：A(x+e₁)=${laAdvVector(addLeft)}；Ax+Ae₁=${laAdvVector(addRight)}。</p>`,
      `秩 ${reduced.rank}，核维数 ${kernel.length}`,
      "输入维数由列数决定，输出维数由行数决定。",
      ["分量", "cx", "A(cx)", "cAx"],
      Array.from({ length: Math.max(cx.length, cy.length) }, (_, i) => [
        i + 1,
        cx[i] ?? "",
        cy[i] ?? "",
        y[i] === undefined ? "" : c * y[i],
      ]),
    );
  });
}

function laPolynomial() {
  const bases = {
      standard: [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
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
    },
    names = {
      standard: "1，t，t²",
      shifted: "1，t−1，(t−1)²",
      legendre: "1，t，(3t²−1)/2",
    };
  laSetup(
    select("lap-basis", "多项式空间的一组基", [
      ["standard", "1，t，t²"],
      ["shifted", "1，t−1，(t−1)²"],
      ["legendre", "1，t，(3t²−1)/2"],
    ]) +
      laMatrixInput("lap-p", "p(t)=a+bt+ct² 的系数（1 行 3 列）", [
        [1, -2, 1],
      ]) +
      range("lap-t", "观察位置 t", 0.5, -2, 2, 0.1),
    "向量也可以是多项式。加法与数乘仍按向量空间的规则运算，求导是一个线性变换。",
    "P₂={a+bt+ct²}；D(p)=p′；[D]新基=B⁻¹[D]标准基B",
    [
      "改变三个系数，观察多项式与导函数。",
      "切换基，比较同一个多项式的三维坐标。",
      "查看求导变换的矩阵、核与像。",
    ],
  );
  laBind(() => {
    const row = laRead("lap-p");
    if (row.length !== 1 || row[0].length !== 3)
      throw Error("请用 1 行 3 列输入常数项、一次项、二次项系数。");
    const coeff = row[0],
      basis = $("#lap-basis").value,
      B = bases[basis],
      D = [
        [0, 1, 0],
        [0, 0, 2],
        [0, 0, 0],
      ],
      coords = laAdvApply(LA.inverse(B), coeff),
      matrix = LA.multiply(LA.multiply(LA.inverse(B), D), B),
      derived = laAdvApply(D, coeff),
      derivedCoords = laAdvApply(matrix, coords),
      p = (t) => coeff[0] + coeff[1] * t + coeff[2] * t * t,
      dp = (t) => coeff[1] + 2 * coeff[2] * t,
      t = Number($("#lap-t").value),
      points = Array.from({ length: 241 }, (_, i) => -2.2 + (4.4 * i) / 240),
      ys = points.flatMap((x) => [p(x), dp(x)]),
      bottom = Math.min(-1, ...ys),
      top = Math.max(1, ...ys),
      pad = Math.max(0.5, (top - bottom) * 0.08),
      d = trigDrawing(640, 420),
      f = d.frame(
        60,
        50,
        520,
        300,
        -2.2,
        2.2,
        bottom - pad,
        top + pad,
        "紫：p(t)；橙：p′(t)",
      );
    f.path(
      points.map((x) => [x, p(x)]),
      purple,
      3,
    );
    f.path(
      points.map((x) => [x, dp(x)]),
      orange,
      2.5,
    );
    f.point(t, p(t), purple, false, "p(t)");
    f.point(t, dp(t), orange, false, "p′(t)");
    f.line(
      [-2.2, p(t) + dp(t) * (-2.2 - t)],
      [2.2, p(t) + dp(t) * (2.2 - t)],
      teal,
      "4 4",
      1.5,
    );
    d.text(
      60,
      395,
      "青虚线为 p 在观察点的切线；导函数给出切线斜率。",
      "#536179",
      16,
    );
    d.finish();
    laResult(
      `<p>P₂ 包含次数不超过 2 的实多项式，维数为 3。当前基：${names[basis]}。</p>${laHTMLMatrix(laAdvColumn(coords), "p 在当前基下的坐标")}${laHTMLMatrix(matrix, "求导变换在当前基下的矩阵")}${laHTMLMatrix(laAdvColumn(derivedCoords), "p′ 在当前基下的坐标")}<p>求导的核为所有常数多项式，维数 1；像为 P₁=span{1,t}，维数 2。连续求导三次得到零，因此 D³=0。</p>`,
      `p(${fmt(t)})=${fmt(p(t))}`,
      `p′(${fmt(t)})=${fmt(dp(t))}；基变了，多项式没有变。`,
      ["对象", "第 1 分量", "第 2 分量", "第 3 分量"],
      [
        ["p 的标准系数", ...coeff],
        ["p 的当前基坐标", ...coords],
        ["p′ 的标准系数", ...derived],
        ["p′ 的当前基坐标", ...derivedCoords],
      ],
    );
  });
}
