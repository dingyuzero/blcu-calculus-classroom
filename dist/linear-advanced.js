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
function laAdvSum(values) {
  return values
    .map((v, i) =>
      i ? `${v < 0 ? " − " : " + "}${fmt(Math.abs(v), 4)}` : fmt(v, 4),
    )
    .join("");
}
function laAdvPairFrames(
  leftTitle,
  rightTitle,
  leftExtent,
  rightExtent = leftExtent,
) {
  const stack = $("#plot").clientWidth < 520,
    d = trigDrawing(stack ? 400 : 720, stack ? 805 : 400),
    left = d.frame(
      stack ? 40 : 55,
      55,
      stack ? 320 : 270,
      stack ? 320 : 270,
      -leftExtent,
      leftExtent,
      -leftExtent,
      leftExtent,
      leftTitle,
    ),
    right = d.frame(
      stack ? 40 : 410,
      stack ? 435 : 55,
      stack ? 320 : 270,
      stack ? 320 : 270,
      -rightExtent,
      rightExtent,
      -rightExtent,
      rightExtent,
      rightTitle,
    );
  return { d, left, right, stack };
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
      range("lao-t", "去掉平行分量", 0, 0, 1, 0.02) +
      '<details class="la-teach-settings"><summary>编辑向量组</summary>' +
      laMatrixInput("lao-a", "向量按列输入", presets.plane) +
      "</details>",
    "把进度从 0 拖到 1：青色向量逐渐失去沿紫色方向的分量，最后与紫色垂直。",
    "u₂ = v₂ − ⟨v₂,u₁⟩/⟨u₁,u₁⟩ · u₁；qᵢ = uᵢ / ‖uᵢ‖",
    [
      "从 0 开始拖动，观察已去掉的部分和剩余部分。",
      "拖到 1，检查内积是否变成 0、夹角是否变成 90°。",
      "选择两个相关向量，观察剩余向量怎样缩成零。",
    ],
  );
  laAdvPreset("lao-example", presets, (A) => laAdvSet("lao-a", A));
  LessonGuide.install({
    question: "怎样从第二个向量中去掉沿第一个向量的部分？",
    instruction: "拖动去投影进度，看青色剩余向量与当前内积怎样一起变化。",
    presets: [
      {
        label: "还没有去投影",
        values: [
          ["lao-example", "plane"],
          ["lao-t", "0"],
        ],
      },
      {
        label: "全部去掉后看直角",
        values: [
          ["lao-example", "plane"],
          ["lao-t", "1"],
        ],
      },
      {
        label: "相关向量为何剩下零",
        values: [
          ["lao-example", "dependent"],
          ["lao-t", "1"],
        ],
      },
    ],
  });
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
      removed = proj.map((x) => t * x),
      moving = v.map((x, i) => x - t * proj[i]),
      remainingLength = Math.hypot(...moving),
      currentDot = laAdvDot(u, v) * (1 - t),
      angle =
        length && remainingLength > 64 * Number.EPSILON * Math.hypot(...v)
          ? (Math.acos(
              Math.max(
                -1,
                Math.min(
                  1,
                  laAdvDot(
                    unit,
                    moving.map((x) => x / remainingLength),
                  ),
                ),
              ),
            ) *
              180) /
            Math.PI
          : null,
      extent = laAdvExtent(
        u,
        v,
        proj,
        v.map((x, i) => x - proj[i]),
      );
    laPlot((f, d) => {
      laAdvArrow(f, u, purple, "v₁");
      if (hasSecond) {
        if (t > 0) laAdvArrow(f, v, orange, "v₂");
        laAdvArrow(f, moving, teal, t === 0 ? "v₂ = w" : "剩余 w");
        f.line([0, 0], [proj[0], proj[1]], purple, "5 4", 2);
        f.point(proj[0], proj[1], purple, true, "平行分量 p");
        f.line([moving[0], moving[1]], [v[0], v[1]], orange, "4 4", 3);
        if (
          A.length === 2 &&
          t === 1 &&
          length &&
          remainingLength > 1e-12 * Math.hypot(...v)
        ) {
          const a = unit.map((x) => x * extent * 0.07),
            b = moving.map((x) => (x / remainingLength) * extent * 0.07);
          f.path([a, a.map((x, i) => x + b[i]), b], teal, 2);
        }
      }
      d.text(
        52,
        30,
        !hasSecond
          ? "单个非零向量除以长度，即得到单位向量"
          : A.length === 2
            ? `已去掉 ${Math.round(t * 100)}% 平行分量；橙虚线是已去掉的部分`
            : "图示前两个坐标投影；完整向量见下表",
        "#536179",
        16,
      );
    }, extent);
    const gram = LA.multiply(LA.transpose(A), A),
      Q = gs.orthonormal.length ? LA.transpose(gs.orthonormal) : null;
    LessonGuide.say(
      hasSecond
        ? length
          ? `沿 v₁ 的完整分量 p=(${fmt(laAdvDot(v, unit) / length, 4)})v₁=${laAdvVector(proj)}。现在去掉 ${Math.round(t * 100)}%，剩余 w=${laAdvVector(moving)}，内积从 ${fmt(laAdvDot(u, v))} 变为 ${fmt(currentDot)}${angle === null ? "，剩余为零，没有新的方向。" : `，完整向量的夹角为 ${fmt(angle, 1)}°。`}`
          : `第一个向量为零；第二个向量 ${laAdvVector(v)} 保持原样，当前内积为 0。`
        : `当前向量长 ${fmt(length)}${length ? `，除以长度得到 ${laAdvVector(unit)}。` : "，它是零向量。"}`,
    );
    laResult(
      `${hasSecond ? `<div class="la-teach-cards"><div><span>已去掉 t·p</span><strong>${laAdvVector(removed)}</strong></div><div><span>当前剩余 w = v₂ − t·p</span><strong>${laAdvVector(moving)}</strong></div><div><span>v₁ 与 w 的夹角</span><strong>${angle === null ? "零向量无夹角" : fmt(angle, 1) + "°"}</strong></div></div><p class="la-teach-feedback">${!length ? "第一个向量为零，当前向量保持原样。" : t < 1 ? "继续去掉平行分量，观察内积怎样靠近 0。" : remainingLength > 1e-12 * Math.hypot(...v) ? "平行分量已去完：内积为 0，两个非零向量正交。" : "平行分量已去完，剩余为零：第二个向量没有带来新方向。"}</p>` : "<p>只有一个向量时，将它除以自身长度即可得到单位向量。</p>"}<details class="la-teach-details"><summary>查看最终正交基与完整计算</summary>${laHTMLMatrix(gram, "原向量的内积矩阵 AᵀA")}${laAdvBasis(gs.orthogonal, A.length, "正交向量组")}${Q ? laHTMLMatrix(Q, "单位正交向量组 Q") + laHTMLMatrix(LA.multiply(LA.transpose(Q), Q), "QᵀQ") : ""}<p>${gs.dependentIndices.length ? `第 ${gs.dependentIndices.map((i) => i + 1).join("、")} 列去掉已有方向后为零；保留 ${gs.orthogonal.length} 个独立方向。` : `最终得到 ${gs.orthogonal.length} 个两两正交的方向。`}</p></details>`,
      hasSecond
        ? `当前内积 = ${fmt(currentDot, 5)}`
        : `向量长度 = ${fmt(length)}`,
      hasSecond
        ? "这里计算的是 v₁ 与当前青色向量的内积。"
        : "完整单位向量见下方计算。",
      ["向量", ...A.map((_, i) => "坐标 " + (i + 1)), "长度", "与 v₁ 的内积"],
      [
        ...vectors.map((v, i) => [
          "v" + (i + 1),
          ...v,
          Math.hypot(...v),
          laAdvDot(u, v),
        ]),
        ["平行分量 p", ...proj, Math.hypot(...proj), laAdvDot(u, proj)],
        [
          "已去掉 t·p",
          ...removed,
          Math.hypot(...removed),
          laAdvDot(u, removed),
        ],
        ["当前剩余 w", ...moving, remainingLength, currentDot],
      ],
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
      range("lae-angle", "向量 v 的方向（度）", 30, 0, 360, 1) +
      '<details class="la-teach-settings"><summary>编辑变换矩阵</summary>' +
      laMatrixInput("lae-a", "矩阵 A（2×2）", presets.stretch) +
      "</details>",
    "沿特征向量方向作用时，矩阵只改变向量的倍数。",
    "Av = λv；det(λI−A)=0",
    [
      "转动紫色向量 v，比较橙色 Av 的方向。",
      "沿虚线所示特征方向，观察同向伸长或反向翻转。",
      "切换旋转矩阵与两个重根例子，比较特征空间。",
    ],
  );
  laAdvPreset("lae-example", presets, (A) => laAdvSet("lae-a", A));
  LessonGuide.install({
    question: "哪些方向经过 A 后只改变倍数？",
    instruction:
      "转动紫色 v，找橙色 Av 落在同一直线上的时刻；比较两个特征方向的倍数。",
    presets: [
      {
        label: "30°：方向还会偏离",
        values: [
          ["lae-example", "stretch"],
          ["lae-angle", "30"],
        ],
      },
      {
        label: "45°：沿此方向伸长",
        values: [
          ["lae-example", "stretch"],
          ["lae-angle", "45"],
        ],
      },
      {
        label: "135°：另一个特征方向",
        values: [
          ["lae-example", "stretch"],
          ["lae-angle", "135"],
        ],
      },
    ],
  });
  laBind(() => {
    const A = laRead("lae-a");
    laAdvSquare(A, 2);
    const eig = LA.eigen2(A),
      angle = (Number($("#lae-angle").value) * Math.PI) / 180,
      v = [Math.cos(angle), Math.sin(angle)],
      Av = laAdvApply(A, v),
      along = laAdvDot(v, Av),
      parallel = v.map((x) => along * x),
      deviation = Math.hypot(...Av.map((x, i) => x - parallel[i])),
      aligned = deviation <= 1e-9 * Math.max(1, Math.hypot(...Av)),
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
      f.line(
        v.map((x) => -extent * x),
        v.map((x) => extent * x),
        purple,
        "2 5",
        1.2,
      );
      if (!aligned) f.line(parallel, Av, teal, "4 3", 2.5);
      laAdvArrow(f, v, purple, "v");
      laAdvArrow(f, Av, orange, "Av");
      d.text(
        52,
        30,
        aligned
          ? `Av 与 v 共线：当前倍数 ${fmt(along)}`
          : "青色短线是 Av 偏离 v 所在直线的部分",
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
    LessonGuide.say(
      aligned
        ? `当前 v=${laAdvVector(v)}，Av=${laAdvVector(Av)}=(${fmt(along)})v。偏离量为 0，这就是特征方向；${along < 0 ? "负号表示方向反转。" : along === 0 ? "这一方向被压到原点。" : `长度变成原来的 ${fmt(along)} 倍。`}`
        : `当前 v=${laAdvVector(v)}，Av=${laAdvVector(Av)}。Av 沿 v 的分量是 (${fmt(along)})v，另有长度 ${fmt(deviation)} 的青色偏离部分，所以当前方向还不是特征方向。`,
    );
    laResult(
      `<div class="la-teach-cards"><div><span>沿当前 v 的倍数</span><strong>${fmt(along)}</strong></div><div><span>偏离 v 所在直线的长度</span><strong>${aligned ? "0" : fmt(deviation)}</strong></div></div><p class="la-teach-feedback">${aligned ? `当前方向满足 Av=(${fmt(along)})v。` : "青色偏离部分消失时，Av 才能写成一个数乘 v。"}</p><details class="la-teach-details"><summary>查看全部特征值与代数计算</summary><p>特征值：${eig.values.map(laAdvComplex).join("，")}。特征多项式为 λ² − (${fmt(trace)})λ + (${fmt(det)})。两个特征值之和为 tr(A)，乘积为 det(A)。</p>${laHTMLMatrix(A, "A")}${laHTMLMatrix([v, Av], "两行分别为 v 与 Av")}<p>${complex ? "这个实矩阵有一对共轭复特征值，平面内没有保持方向的非零实向量。" : eig.diagonalizable ? "可以找到两个独立实特征向量，把它们作为新基可将 A 对角化。" : "重特征值只有一个独立实特征方向，特征空间的维数为 1。"}</p></details>`,
      aligned ? `当前特征值 λ = ${fmt(along)}` : `当前偏离量 ${fmt(deviation)}`,
      aligned
        ? "当前方向只改变倍数。"
        : "继续转动 v，寻找偏离量变成 0 的方向。",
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
      range("las-angle", "转动整组新基（度）", 0, -90, 90, 5) +
      select("las-column", "跟踪哪条新基向量", [
        ["0", "第一条 p₁"],
        ["1", "第二条 p₂"],
      ]) +
      '<details class="la-teach-settings"><summary>编辑矩阵与起始新基</summary>' +
      laMatrixInput("las-a", "矩阵 A", presets.symmetric.a) +
      laMatrixInput("las-p", "起始新基 P₀（基向量按列）", presets.symmetric.p) +
      "</details>",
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
    $("#las-angle").value = 0;
    $("#las-column").value = "0";
  });
  LessonGuide.install({
    question: "新矩阵 B 的一列，究竟记录了什么？",
    instruction: "跟踪一条 pⱼ，转动新基，看 Apⱼ 需要哪几条新基向量组合出来。",
    presets: [
      {
        label: "特征基：只需自己的方向",
        values: [
          ["las-example", "symmetric"],
          ["las-angle", "0"],
          ["las-column", "0"],
        ],
      },
      {
        label: "转过 30°：混入另一方向",
        values: [
          ["las-example", "symmetric"],
          ["las-angle", "30"],
          ["las-column", "0"],
        ],
      },
      {
        label: "非正交的基也能对角化",
        values: [
          ["las-example", "triangular"],
          ["las-angle", "0"],
          ["las-column", "1"],
        ],
      },
    ],
  });
  laBind(() => {
    const A = laRead("las-a"),
      P0 = laRead("las-p");
    laAdvSquare(A);
    laAdvSquare(P0);
    if (A.length !== P0.length) throw Error("A 与 P 请使用同一阶数。");
    const angle = (Number($("#las-angle").value) * Math.PI) / 180,
      rotation = LA.eye(A.length);
    if (A.length > 1) {
      rotation[0][0] = Math.cos(angle);
      rotation[0][1] = -Math.sin(angle);
      rotation[1][0] = Math.sin(angle);
      rotation[1][1] = Math.cos(angle);
    }
    const P = LA.multiply(rotation, P0),
      selected = Math.min(Number($("#las-column").value), A.length - 1);
    const inv = LA.inverse(P);
    if (!inv) throw Error("P 的列需构成一组基：请选择可逆的 P。");
    const B = LA.multiply(LA.multiply(inv, A), P),
      AP = LA.multiply(A, P),
      cols = laAdvColumns(P),
      images = laAdvColumns(AP),
      coefficients = B.map((row) => row[selected]),
      walk = [Array(A.length).fill(0)];
    cols.forEach((v, i) =>
      walk.push(v.map((x, k) => walk[i][k] + coefficients[i] * x)),
    );
    const extent = laAdvExtent(...cols, ...images, ...walk),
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
      for (let i = 0; i < cols.length; i++)
        f.line(
          walk[i].slice(0, 2),
          walk[i + 1].slice(0, 2),
          i ? teal : purple,
          "4 3",
          3,
        );
      laAdvArrow(f, images[selected], orange, "Ap" + (selected + 1));
      d.text(
        52,
        30,
        A.length === 2
          ? `彩色折线按 B 的第 ${selected + 1} 列组合，终点是 Ap${selected + 1}`
          : "图示前两个坐标投影；完整关系见矩阵",
        "#536179",
        16,
      );
    }, extent);
    const trace = (M) => M.reduce((s, r, i) => s + r[i], 0),
      realState = A.length === 2 ? LA.eigen2(A) : null;
    LessonGuide.say(
      `B 的第 ${selected + 1} 列是 ${laAdvVector(coefficients)}，意思是 Ap${selected + 1}=${coefficients.map((v, i) => `(${fmt(v)})p${i + 1}`).join(" + ")}=${laAdvVector(images[selected])}。${diagonal ? "每一列只用自己的基方向，因此 B 是对角矩阵。" : "图中的折线把这些新基分量相加；非对角元素记录混入其他基方向的份数。"}`,
    );
    laResult(
      `<div class="la-teach-cards"><div><span>B 的第 ${selected + 1} 列：需要多少份新基</span><strong>${laAdvVector(coefficients)}</strong></div><div><span>组合后的实际向量 Ap${selected + 1}</span><strong>${laAdvVector(images[selected])}</strong></div></div><p class="la-teach-feedback">${diagonal ? "每条新基向量只沿自身方向伸缩。" : "非对角位置的数表示变换后混入了别的基方向。"}</p><details class="la-teach-details"><summary>查看完整 B 与 AP=PB</summary>${laHTMLMatrix(B, "B = P⁻¹AP")}${laHTMLMatrix(AP, "AP")}${laHTMLMatrix(LA.multiply(P, B), "PB")}<p>${diagonal ? "B 为对角矩阵：每个新基方向分别伸缩，列向量 pᵢ 是 A 的特征向量。" : realState && !realState.diagonalizable ? "该矩阵没有两条独立实特征方向，不能在实数域用特征基对角化。" : `B 含非零的非对角元素；若能找到 ${A.length} 个线性无关的特征向量，以它们为列组成 P，就能将 A 对角化。`}</p></details>`,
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
      range("laq-angle", "转动新坐标轴（度）", 0, -90, 90, 5) +
      range("laq-level", "等高线 f(x)=k 中的 k", 2, -4, 4, 0.25) +
      '<details class="la-teach-settings"><summary>编辑二次型矩阵</summary>' +
      laMatrixInput("laq-a", "对称矩阵 A", presets.positive) +
      "</details>",
    "交叉项来自坐标方向的选择。转到正交特征基，二次型只剩各方向的平方。",
    "f(x)=xᵀAx；x=Qy；QᵀAQ=diag(λ₁,…,λₙ)",
    [
      "转动坐标轴，找交叉项系数变成 0 的角度。",
      "比较正定、半正定与不定例子。",
      "查看特征值、正交变换矩阵及顺序主子式。",
    ],
  );
  laAdvPreset("laq-example", presets, (A) => {
    laAdvSet("laq-a", A);
    $("#laq-angle").value = 0;
  });
  LessonGuide.install({
    question: "坐标轴转到什么方向，二次型的交叉项会消失？",
    instruction:
      "拖动新轴转角，让虚线轴对准曲线的主方向，同时观察 y₁y₂ 的系数。",
    presets: [
      {
        label: "原坐标：交叉项还在",
        values: [
          ["laq-example", "positive"],
          ["laq-angle", "0"],
          ["laq-level", "2"],
        ],
      },
      {
        label: "转轴 45°：消去交叉项",
        values: [
          ["laq-example", "positive"],
          ["laq-angle", "45"],
          ["laq-level", "2"],
        ],
      },
      {
        label: "不定：正负平方项相抵",
        values: [
          ["laq-example", "indefinite"],
          ["laq-angle", "0"],
          ["laq-level", "0"],
        ],
      },
    ],
  });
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
      angle = (Number($("#laq-angle").value) * Math.PI) / 180,
      rotation = [
        [Math.cos(angle), -Math.sin(angle)],
        [Math.sin(angle), Math.cos(angle)],
      ],
      rotated = LA.multiply(
        LA.multiply(LA.transpose(rotation), slice),
        rotation,
      ),
      cross = 2 * rotated[0][1],
      crossZero =
        Math.abs(cross) <=
        64 * Number.EPSILON * Math.max(...slice.flat().map(Math.abs)),
      expression = `(${fmt(rotated[0][0])})y₁² ${crossZero ? "" : `+ (${fmt(cross)})y₁y₂ `}+ (${fmt(rotated[1][1])})y₂²`;
    laPlot((f, d) => {
      laAdvContours(f, slice, level, 4);
      rotation[0].forEach((_, i) => {
        const v = rotation.map((row) => row[i]);
        f.line(
          v.map((x) => -4 * x),
          v.map((x) => 4 * x),
          i ? orange : purple,
          "5 4",
          1.5,
        );
        f.label(
          v[0] * 3.5,
          v[1] * 3.5,
          i ? "y₂" : "y₁",
          i ? orange : purple,
          17,
        );
      });
      d.text(
        52,
        30,
        A.length === 2
          ? `等高线值 ${fmt(level)}；当前新轴转过 ${fmt(Number($("#laq-angle").value))}°`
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
    LessonGuide.say(
      `${A.length > 2 ? "当前二维截面上，" : ""}新轴转过 ${fmt(Number($("#laq-angle").value))}°，表达式变成 ${expression}。交叉项系数从 ${fmt(2 * slice[0][1])} 变为 ${crossZero ? "0" : fmt(cross)}${crossZero ? "，两个新方向的平方项已经分开。" : "，继续转轴可以观察它怎样变化。"} 当前 k=${fmt(level)}，${laAdvContourDescription(slice, level)}。`,
    );
    laResult(
      `<div class="la-teach-cards"><div><span>当前交叉项 y₁y₂ 的系数</span><strong>${crossZero ? "0" : fmt(cross)}</strong></div><div><span>当前新坐标表达式</span><strong>${expression}</strong></div></div><p class="la-teach-feedback">${A.length > 2 ? "图中的二维截面上，" : ""}${laAdvContourDescription(slice, level)}。</p><details class="la-teach-details"><summary>查看正定判别与最终正交标准形</summary><p>该二次型为<strong>${kind}</strong>。惯性指数：正 ${pos}，负 ${neg}，零 ${A.length - pos - neg}。正定对应所有特征值为正，也等价于所有顺序主子式为正。</p>${laHTMLMatrix(eig.vectors, "正交特征基 Q")}${laHTMLMatrix(D, "标准形矩阵 QᵀAQ")}<p>按最终特征基得到的标准形：${eig.values.map((v, i) => `(${fmt(v)})y${i + 1}²`).join(" + ")}。</p></details>`,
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
      range("lac-x", "x₁", 1, -2, 2, 0.1) +
      range("lac-y", "x₂", 1, -2, 2, 0.1) +
      '<details class="la-teach-settings"><summary>编辑二次型矩阵</summary>' +
      laMatrixInput("lac-a", "对称矩阵 A（2×2）", presets.ordinary) +
      "</details>",
    "把交叉项吸收到一个完全平方中，得到二次型的标准形。",
    "x = Py；xᵀAx = yᵀ(PᵀAP)y",
    [
      "改变点 x，比较配方前后的数值。",
      "选择只有交叉项的例子，先换元再配方。",
      "比较配方法的合同变换与上一页的正交对角化。",
    ],
  );
  laAdvPreset("lac-example", presets, (A) => laAdvSet("lac-a", A));
  LessonGuide.install({
    question: "配方以后坐标变了，为什么算出的值不变？",
    instruction:
      "移动 x₁ 或 x₂，对照两幅图上的对应点，再比较交叉项怎样被吸收进平方项。",
    presets: [
      {
        label: "看含交叉项的点 (1,1)",
        values: [
          ["lac-example", "ordinary"],
          ["lac-x", "1"],
          ["lac-y", "1"],
        ],
      },
      {
        label: "把 x₂ 改成 −1",
        values: [
          ["lac-example", "ordinary"],
          ["lac-x", "1"],
          ["lac-y", "-1"],
        ],
      },
      {
        label: "完全平方怎样出现零方向",
        values: [
          ["lac-example", "semidefinite"],
          ["lac-x", "-2"],
          ["lac-y", "1"],
        ],
      },
    ],
  });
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
      coordinateMap = LA.multiply(T, LA.transpose(S)),
      x = [Number($("#lac-x").value), Number($("#lac-y").value)],
      z = laAdvApply(LA.transpose(S), x),
      y = laAdvApply(T, z),
      before = laAdvDot(x, laAdvApply(A, x)),
      after = laAdvDot(y, laAdvApply(factor.D, y)),
      extent = Math.max(4, laAdvExtent(x, y));
    const { d, left, right, stack } = laAdvPairFrames(
        "原坐标 (x₁,x₂)",
        "新坐标 (y₁,y₂)",
        extent,
      ),
      oldTerms = [
        A[0][0] * x[0] * x[0],
        2 * A[0][1] * x[0] * x[1],
        A[1][1] * x[1] * x[1],
      ],
      newTerms = [factor.D[0][0] * y[0] * y[0], factor.D[1][1] * y[1] * y[1]];
    laAdvContours(left, A, before, extent);
    laAdvContours(right, factor.D, before, extent);
    laAdvArrow(left, x, purple, "x");
    laAdvArrow(right, y, orange, "y");
    d.text(
      55,
      stack ? 790 : 375,
      `两图各用自己的坐标；青线上的值都是 ${fmt(before)}`,
      "#536179",
      16,
    );
    d.finish();
    LessonGuide.say(
      `原坐标 x=${laAdvVector(x)}：平方项、交叉项、平方项合计 ${laAdvSum(oldTerms)}=${fmt(before)}。换成 y=${laAdvVector(y)} 后，两个平方项合计 ${laAdvSum(newTerms)}=${fmt(after)}；两点分别位于各自图中同值的等高线上。`,
    );
    laResult(
      `<div class="la-teach-cards"><div><span>原坐标：含交叉项</span><strong>${laAdvSum(oldTerms)} = ${fmt(before)}</strong></div><div><span>新坐标：平方项之和</span><strong>${laAdvSum(newTerms)} = ${fmt(after)}</strong></div></div><p class="la-teach-feedback">原式：(${fmt(A[0][0])})x₁² + (${fmt(2 * A[0][1])})x₁x₂ + (${fmt(A[1][1])})x₂²。<br>${note} 令 y₁=(${fmt(coordinateMap[0][0])})x₁+(${fmt(coordinateMap[0][1])})x₂，y₂=(${fmt(coordinateMap[1][0])})x₁+(${fmt(coordinateMap[1][1])})x₂。<br>标准形为 (${fmt(factor.D[0][0])})y₁² + (${fmt(factor.D[1][1])})y₂²。</p><details class="la-teach-details"><summary>查看换元矩阵与合同关系</summary>${laHTMLMatrix(P, "合同变换矩阵 P")}${laHTMLMatrix(factor.D, "标准形 D")}${laHTMLMatrix(LA.multiply(LA.multiply(LA.transpose(P), A), P), "核对 PᵀAP")}<p>x=Py，PᵀAP=D；正、负平方项的个数保持不变。</p></details>`,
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
      range("lab-angle", "转动橙色基（度）", 0, -180, 180, 5) +
      range("lab-stretch", "第一条橙色基向量的长度倍数", 1, 0.25, 2, 0.05) +
      '<details class="la-teach-settings"><summary>设置固定向量与起始基</summary>' +
      laMatrixInput("lab-b", "旧基 B（基向量按列）", presets.oblique.b) +
      laMatrixInput("lab-c", "起始新基 C₀（基向量按列）", presets.oblique.c) +
      range("lab-x", "向量 x 的水平坐标", 2, -3, 3, 0.1) +
      range("lab-y", "向量 x 的竖直坐标", 1, -3, 3, 0.1) +
      "</details>",
    "保持青色向量 x 不动，转动或伸长橙色基。看两个坐标数怎样改变，仍然拼出同一个 x。",
    "x = Bα = Cβ；β = C⁻¹Bα",
    [
      "拖动转角：青色向量不动，橙色基与坐标数一起改变。",
      "把第一条基向量伸长一倍，看它所需的系数是否减半。",
      "沿橙色折线相加，检查终点始终落在 x 上。",
    ],
  );
  laAdvPreset("lab-example", presets, (o) => {
    laAdvSet("lab-b", o.b);
    laAdvSet("lab-c", o.c);
    $("#lab-angle").value = 0;
    $("#lab-stretch").value = 1;
  });
  LessonGuide.install({
    question: "向量没有移动，为什么坐标数会改变？",
    instruction: "转动或伸长橙色基，比较两组系数，并沿橙色折线拼回青色终点。",
    presets: [
      {
        label: "斜基下需要多少份",
        values: [
          ["lab-example", "oblique"],
          ["lab-angle", "0"],
          ["lab-stretch", "1"],
          ["lab-x", "2"],
          ["lab-y", "1"],
        ],
      },
      {
        label: "第一条基变长一倍",
        values: [
          ["lab-example", "oblique"],
          ["lab-angle", "0"],
          ["lab-stretch", "2"],
          ["lab-x", "2"],
          ["lab-y", "1"],
        ],
      },
      {
        label: "把整组基转过 90°",
        values: [
          ["lab-example", "oblique"],
          ["lab-angle", "90"],
          ["lab-stretch", "1"],
          ["lab-x", "2"],
          ["lab-y", "1"],
        ],
      },
    ],
  });
  laBind(() => {
    const B = laRead("lab-b"),
      C0 = laRead("lab-c");
    laAdvSquare(B, 2);
    laAdvSquare(C0, 2);
    const angle = (Number($("#lab-angle").value) * Math.PI) / 180,
      stretch = Number($("#lab-stretch").value),
      rotation = [
        [Math.cos(angle), -Math.sin(angle)],
        [Math.sin(angle), Math.cos(angle)],
      ],
      C = LA.multiply(LA.multiply(rotation, C0), [
        [stretch, 0],
        [0, 1],
      ]);
    const Bi = LA.inverse(B),
      Ci = LA.inverse(C),
      C0i = LA.inverse(C0);
    if (!Bi || !Ci) throw Error("两组基都需要两个独立向量。");
    const x = [Number($("#lab-x").value), Number($("#lab-y").value)],
      alpha = laAdvApply(Bi, x),
      beta = laAdvApply(Ci, x),
      transition = LA.multiply(Ci, B),
      bc = laAdvColumns(B),
      cc = laAdvColumns(C),
      initialColumns = laAdvColumns(C0),
      bpart = bc[0].map((v) => v * alpha[0]),
      cpart = cc[0].map((v) => v * beta[0]),
      extent = Math.max(
        4,
        laAdvExtent(x, ...bc, bpart),
        ...initialColumns.map(
          (v, i) =>
            1.35 *
            Math.max(
              Math.hypot(...v) * (i === 0 ? 2 : 1),
              Math.hypot(...x) * Math.hypot(...v) * Math.hypot(...C0i[i]),
            ),
        ),
      );
    laPlot((f, d) => {
      bc.forEach((v, i) => laAdvArrow(f, v, purple, "b" + (i + 1)));
      cc.forEach((v, i) => laAdvArrow(f, v, orange, "c" + (i + 1)));
      f.path([[0, 0], bpart, x], purple, 2, "5 4");
      f.path([[0, 0], cpart, x], orange, 2, "5 4");
      f.label(cpart[0] / 2, cpart[1] / 2, `${fmt(beta[0], 2)}·c₁`, orange, 17);
      f.label(
        (cpart[0] + x[0]) / 2,
        (cpart[1] + x[1]) / 2,
        `${fmt(beta[1], 2)}·c₂`,
        orange,
        17,
      );
      laAdvArrow(f, x, teal, "x");
      d.text(52, 30, "青色 x 固定；橙色两段相加，终点仍是 x", "#536179", 16);
    }, extent);
    LessonGuide.say(
      `同一向量 x=${laAdvVector(x)}，旧基坐标是 ${laAdvVector(alpha)}，新基坐标是 ${laAdvVector(beta)}。橙色第一段 ${laAdvVector(cpart)} 加上第二段 ${laAdvVector(cc[1].map((v) => v * beta[1]))}，仍到达 ${laAdvVector(x)}；基的转角为 ${fmt(Number($("#lab-angle").value))}°，第一条基的长度倍数为 ${fmt(stretch)}。`,
    );
    laResult(
      `<div class="la-teach-cards"><div><span>固定向量 x</span><strong>${laAdvVector(x)}</strong></div><div><span>旧基坐标 α</span><strong>${laAdvVector(alpha)}</strong></div><div><span>新基坐标 β</span><strong>${laAdvVector(beta)}</strong></div></div><p class="la-teach-feedback">x = (${fmt(beta[0], 3)})c₁ + (${fmt(beta[1], 3)})c₂。沿图中橙色两段相加，得到同一个青色终点。</p><details class="la-teach-details"><summary>查看当前基与坐标计算</summary>${laHTMLMatrix(C, "当前新基 C")}${laHTMLMatrix(laAdvColumn(alpha), "旧基坐标 α")}${laHTMLMatrix(laAdvColumn(beta), "新基坐标 β")}${laHTMLMatrix(transition, "坐标变换矩阵 C⁻¹B")}</details>`,
      `新坐标 ${laAdvVector(beta)}`,
      `基转动 ${fmt(Number($("#lab-angle").value))}°，x 的位置保持不变。`,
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
      ["projection", "投影到横轴"],
      ["shear", "平面剪切"],
      ["threeToTwo", "三维到二维"],
      ["twoToThree", "二维到三维"],
    ]) +
      range("lam-kernel", "沿核方向移动 t", 0, -3, 3, 0.1) +
      range("lam-scale", "起点向量的倍数 c", 1, -2, 2, 0.1) +
      '<details class="la-teach-settings"><summary>编辑变换矩阵与起点向量</summary>' +
      laMatrixInput("lam-a", "变换矩阵 A", presets.projection.a) +
      laMatrixInput("lam-x", "起点向量 x₀（按列）", presets.projection.x) +
      "</details>",
    "先沿核方向移动：输入在变，输出留在原地。再改变起点的倍数，比较输入和输出怎样一起缩放。",
    "x(t)=c·x₀+t·v；Av=0 ⇒ Ax(t)=c·Ax₀",
    [
      "在投影例子中拖动 t：输入上下移动，输出为什么不动？",
      "改变 c：这次输入和输出都会改变。",
      "切换剪切例子，比较它是否有能让输出不变的移动方向。",
    ],
  );
  laAdvPreset("lam-example", presets, (o) => {
    laAdvSet("lam-a", o.a);
    laAdvSet("lam-x", o.x);
    $("#lam-kernel").value = 0;
    $("#lam-scale").value = 1;
  });
  LessonGuide.install({
    question: "哪些输入变化会被这个变换完全消去？",
    instruction:
      "先比较投影例子中 t=0 与 t=2，再切换剪切，看能否找到保持输出不变的方向。",
    presets: [
      {
        label: "投影：记住起点输出",
        values: [
          ["lam-example", "projection"],
          ["lam-scale", "1"],
          ["lam-kernel", "0"],
        ],
      },
      {
        label: "沿核移动 2 个单位",
        values: [
          ["lam-example", "projection"],
          ["lam-scale", "1"],
          ["lam-kernel", "2"],
        ],
      },
      {
        label: "换成没有压扁方向的剪切",
        values: [
          ["lam-example", "shear"],
          ["lam-scale", "1"],
        ],
      },
    ],
  });
  laBind(() => {
    const A = laRead("lam-a"),
      column = laRead("lam-x");
    if (column[0].length !== 1 || column.length !== A[0].length)
      throw Error(`输入向量请填 ${A[0].length} 行 1 列。`);
    const reduced = LA.rref(A),
      kernel = LA.nullspace(A),
      image = reduced.pivots.map((j) => A.map((row) => row[j])),
      directionLength = kernel.length ? Math.hypot(...kernel[0]) : 0,
      direction = kernel.length
        ? kernel[0].map((v) => v / directionLength)
        : Array(A[0].length).fill(0);
    $("#lam-kernel").disabled = !kernel.length;
    if (!kernel.length) $("#lam-kernel").value = 0;
    const x = column.map((r) => r[0]),
      c = Number($("#lam-scale").value),
      t = Number($("#lam-kernel").value),
      cx = x.map((v) => c * v),
      current = cx.map((v, i) => v + t * direction[i]),
      y = laAdvApply(A, x),
      cy = laAdvApply(A, cx),
      output = laAdvApply(A, current),
      change = Math.hypot(...output.map((v, i) => v - cy[i])),
      extent = Math.max(
        3,
        ...x.map(
          (v, i) => 1.2 * (2 * Math.abs(v) + 3 * Math.abs(direction[i])),
        ),
        ...y.map((v) => 2.4 * Math.abs(v)),
      ),
      stack = $("#plot").clientWidth < 520,
      d = trigDrawing(stack ? 400 : 720, stack ? 805 : 400),
      left = d.frame(
        stack ? 40 : 55,
        55,
        stack ? 320 : 270,
        stack ? 320 : 270,
        -extent,
        extent,
        -extent,
        extent,
        `输入 x(t) · ${A[0].length} 个分量`,
      ),
      right = d.frame(
        stack ? 40 : 410,
        stack ? 435 : 55,
        stack ? 320 : 270,
        stack ? 320 : 270,
        -extent,
        extent,
        -extent,
        extent,
        `输出 Ax(t) · ${A.length} 个分量`,
      );
    if (A.length === 2 && reduced.rank === 1) {
      const v = image[0],
        n = Math.hypot(...v);
      right.line(
        v.map((x) => (-2 * extent * x) / n),
        v.map((x) => (2 * extent * x) / n),
        "#b6a9cc",
        "5 4",
        2,
      );
    } else if (A.length === 2 && reduced.rank === 2) {
      right.path(
        [
          [-extent, -extent],
          [extent, -extent],
          [extent, extent],
          [-extent, extent],
          [-extent, -extent],
        ],
        "#ded6e9",
        1,
        "",
        "rgba(137,112,187,0.07)",
      );
    }
    if (kernel.length) {
      left.line(
        [cx[0] - 3 * direction[0], (cx[1] || 0) - 3 * (direction[1] || 0)],
        [cx[0] + 3 * direction[0], (cx[1] || 0) + 3 * (direction[1] || 0)],
        teal,
        "5 4",
        2,
      );
      laAdvArrow(left, direction, teal, "核方向 v");
      if (t !== 0) left.point(cx[0], cx[1] || 0, "#8792a3", true, "起点");
    }
    laAdvArrow(left, current, purple, "当前输入");
    laAdvArrow(right, output, orange, "当前输出");
    d.text(
      55,
      stack ? 790 : 375,
      A.length > 2 || A[0].length > 2
        ? "图示前两个坐标；完整输入输出见下方。"
        : kernel.length
          ? "沿青色虚线移动输入，橙色输出留在同一点。"
          : "核只有零向量：没有非零的移动方向能保持输出不变。",
      "#536179",
      16,
    );
    d.finish();
    LessonGuide.say(
      kernel.length
        ? `起点 ${laAdvVector(cx)} 移到 ${laAdvVector(current)}，输入差为 ${laAdvVector(current.map((v, i) => v - cx[i]))}。两次输出都是 ${laAdvVector(cy)}，输出差为 ${laAdvVector(change <= 64 * Number.EPSILON * Math.max(1, ...cy.map(Math.abs)) ? output.map(() => 0) : output.map((v, i) => v - cy[i]))}：这次移动落在核中。像的维数为 ${reduced.rank}${A.length === 2 ? (reduced.rank === 1 ? "，输出只能落在右图虚线上。" : reduced.rank === 0 ? "，所有输出都是原点。" : "，输出可覆盖右图平面。") : "。"}`
        : `当前输入 ${laAdvVector(current)} 被送到 ${laAdvVector(output)}。核的维数为 0，任何非零的输入变化都会改变输出；像的维数为 ${reduced.rank}${A.length === 2 ? "，右图淡色平面表示所有可能输出。" : "。"}`,
    );
    laResult(
      `<div class="la-teach-cards"><div><span>当前输入 x(t)</span><strong>${laAdvVector(current)}</strong></div><div><span>当前输出 Ax(t)</span><strong>${laAdvVector(output)}</strong></div></div><p class="la-teach-feedback">${kernel.length ? `移动量为 ${fmt(t)}·v，其中 v=${laAdvVector(direction)}。因为 Av=0，这一方向的移动不会传到输出。` : "这个变换的核只有零向量。改变起点倍数 c，观察输入怎样传到输出。"}</p><details class="la-teach-details"><summary>查看核、像与完整计算</summary>${laHTMLMatrix(laAdvColumn(output), "输出 A(x(t))")}${laAdvBasis(kernel, A[0].length, "核的一组基")}${laAdvBasis(image, A.length, "像的一组基")}<p>核的维数 ${kernel.length} + 像的维数 ${reduced.rank} = 定义域维数 ${A[0].length}。</p></details>`,
      kernel.length ? "沿核移动，输出不变" : "核只有零向量",
      `相对起点的输出变化：${change <= 64 * Number.EPSILON * Math.max(1, ...cy.map(Math.abs)) ? "0" : fmt(change)}；输出 ${laAdvVector(output)}`,
      [
        "分量",
        "起点 cx₀",
        "当前输入 x(t)",
        "当前输出 Ax(t)",
        "起点输出 A(cx₀)",
      ],
      Array.from(
        { length: Math.max(current.length, output.length) },
        (_, i) => [
          i + 1,
          cx[i] ?? "",
          current[i] ?? "",
          output[i] ?? "",
          cy[i] ?? "",
        ],
      ),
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
    },
    basisNames = {
      standard: ["1", "t", "t²"],
      shifted: ["1", "t−1", "(t−1)²"],
      legendre: ["1", "t", "(3t²−1)/2"],
    };
  laSetup(
    select("lap-basis", "多项式空间的一组基", [
      ["standard", "1，t，t²"],
      ["shifted", "1，t−1，(t−1)²"],
      ["legendre", "1，t，(3t²−1)/2"],
    ]) +
      select("lap-view", "观察什么", [
        ["basis", "三个基函数怎样拼成 p"],
        ["derivative", "求导怎样作用于坐标"],
      ]) +
      range("lap-t", "观察位置 t", 0.5, -2, 2, 0.1) +
      '<details class="la-teach-settings"><summary>编辑多项式系数</summary>' +
      laMatrixInput("lap-p", "p(t)=a+bt+ct² 的系数（1 行 3 列）", [
        [1, -2, 1],
      ]) +
      "</details>",
    "向量也可以是多项式。加法与数乘仍按向量空间的规则运算，求导是一个线性变换。",
    "P₂={a+bt+ct²}；D(p)=p′；[D]新基=B⁻¹[D]标准基B",
    [
      "改变三个系数，观察多项式与导函数。",
      "切换基，比较同一个多项式的三维坐标。",
      "查看求导变换的矩阵、核与像。",
    ],
  );
  LessonGuide.install({
    question: "同一个多项式为什么会有不同的坐标？",
    instruction:
      "切换基，看三条加权基函数怎样变化，而它们的和仍是同一条紫色曲线。",
    presets: [
      {
        label: "用 1、t、t² 拼出它",
        values: [
          ["lap-p", "1 -2 1"],
          ["lap-basis", "standard"],
          ["lap-view", "basis"],
          ["lap-t", "0.5"],
        ],
      },
      {
        label: "换基后只需一个基函数",
        values: [
          ["lap-p", "1 -2 1"],
          ["lap-basis", "shifted"],
          ["lap-view", "basis"],
          ["lap-t", "0.5"],
        ],
      },
      {
        label: "再看求导怎样改变坐标",
        values: [
          ["lap-p", "1 -2 1"],
          ["lap-basis", "shifted"],
          ["lap-view", "derivative"],
          ["lap-t", "0.5"],
        ],
      },
    ],
  });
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
      view = $("#lap-view").value,
      components = coords.map(
        (c, i) => (x) => c * (B[0][i] + B[1][i] * x + B[2][i] * x * x),
      ),
      componentValues = components.map((fn) => fn(t)),
      colors = [teal, orange, "#447eb1"],
      points = Array.from({ length: 241 }, (_, i) => -2.2 + (4.4 * i) / 240),
      ys = points.flatMap((x) =>
        view === "basis"
          ? [p(x), ...components.map((fn) => fn(x))]
          : [p(x), dp(x)],
      ),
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
        view === "basis"
          ? "细线：三个加权基函数；紫色粗线：它们的和"
          : "紫：p(t)；橙：p′(t)",
      );
    if (view === "basis")
      components.forEach((fn, i) =>
        f.path(
          points.map((x) => [x, fn(x)]),
          colors[i],
          2,
          "5 3",
        ),
      );
    f.path(
      points.map((x) => [x, p(x)]),
      purple,
      3,
    );
    f.point(t, p(t), purple, false, "p(t)");
    if (view === "derivative") {
      f.path(
        points.map((x) => [x, dp(x)]),
        orange,
        2.5,
      );
      f.point(t, dp(t), orange, false, "p′(t)");
      f.line(
        [-2.2, p(t) + dp(t) * (-2.2 - t)],
        [2.2, p(t) + dp(t) * (2.2 - t)],
        teal,
        "4 4",
        1.5,
      );
    }
    d.text(
      60,
      395,
      view === "basis"
        ? `在 t=${fmt(t)} 处，${laAdvSum(componentValues)}=${fmt(p(t))}`
        : "青虚线是切线；导函数给出它的斜率。",
      "#536179",
      16,
    );
    d.finish();
    LessonGuide.say(
      view === "basis"
        ? `当前基为 ${names[basis]}，坐标是 ${laAdvVector(coords)}，即分别取这三个基函数 ${coords.map((v) => fmt(v)).join("、")} 份。在 t=${fmt(t)} 处，三部分 ${laAdvSum(componentValues)}=${fmt(p(t))}，对应紫色曲线上的点。`
        : `p 的当前基坐标 ${laAdvVector(coords)} 经求导矩阵变成 ${laAdvVector(derivedCoords)}。在 t=${fmt(t)} 处，p′(t)=${fmt(coeff[1])}+(${fmt(2 * coeff[2])})×(${fmt(t)})=${fmt(dp(t))}，就是青色切线的斜率；常数项 ${fmt(coeff[0])} 求导后消失。`,
    );
    laResult(
      `${view === "basis" ? `<div class="la-teach-cards">${componentValues.map((value, i) => `<div class="la-teach-component" style="--component-color:${colors[i]}"><span>(${fmt(coords[i])}) × [${basisNames[basis][i]}]</span><strong>在 t=${fmt(t)} 时：${fmt(value)}</strong></div>`).join("")}</div><p class="la-teach-feedback">三个加权基函数相加，得到 p(${fmt(t)})：${laAdvSum(componentValues)}=${fmt(p(t))}。</p>` : `<div class="la-teach-cards"><div><span>求导前的当前基坐标</span><strong>${laAdvVector(coords)}</strong></div><div><span>求导后的当前基坐标</span><strong>${laAdvVector(derivedCoords)}</strong></div></div>`}<details class="la-teach-details"><summary>查看坐标矩阵与求导空间</summary><p>P₂ 包含次数不超过 2 的实多项式，维数为 3。当前基：${names[basis]}。</p>${laHTMLMatrix(laAdvColumn(coords), "p 在当前基下的坐标")}${laHTMLMatrix(matrix, "求导变换在当前基下的矩阵")}${laHTMLMatrix(laAdvColumn(derivedCoords), "p′ 在当前基下的坐标")}<p>求导的核为所有常数多项式，维数 1；像为 P₁=span{1,t}，维数 2。连续求导三次得到零，因此 D³=0。</p></details>`,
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
