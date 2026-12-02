"use strict";
const laGroups = [
  { title: "行列式", ids: ["main", "permutations", "cofactors"] },
  { title: "矩阵及其运算", ids: ["matrix", "transform", "inverse", "blocks"] },
  { title: "初等变换与方程组", ids: ["elimination", "systems"] },
  { title: "向量组的线性相关性", ids: ["vectors", "nullspace", "space"] },
  {
    title: "相似矩阵及二次型",
    ids: ["orthogonal", "eigen", "similarity", "quadratic", "completing"],
  },
  { title: "线性空间与线性变换", ids: ["basis", "linear-map", "polynomial"] },
];
const laModules = [
  ["main", "2～5 阶行列式", laDeterminants],
  ["permutations", "全排列与行列式定义", laPermutations],
  ["cofactors", "余子式展开与性质", laCofactors],
  ["matrix", "矩阵运算工作台", laMatrix],
  ["transform", "线性变换与复合", laTransform],
  ["inverse", "逆矩阵与克拉默法则", laInverse],
  ["blocks", "分块矩阵乘法", laBlocks],
  ["elimination", "逐步消元与矩阵的秩", laElimination],
  ["systems", "线性方程组的三种解", laSystems],
  ["vectors", "线性组合与相关性", laVectors],
  ["nullspace", "基础解系与通解", laNullspace],
  ["space", "向量空间、基与维数", laSpace],
  ["orthogonal", "内积与正交化", laOrthogonal],
  ["eigen", "特征值与特征向量", laEigen],
  ["similarity", "相似与对角化", laSimilarity],
  ["quadratic", "二次型与正定性", laQuadratic],
  ["completing", "配方法化标准形", laCompleting],
  ["basis", "换基与坐标变换", laBasis],
  ["linear-map", "线性变换的矩阵", laLinearMap],
  ["polynomial", "多项式线性空间", laPolynomial],
].map(([id, title, render]) => ({ id, title, render }));
function installLinear() {
  topics.splice(2, 0, {
    id: "linear",
    title: "线性代数交互实验室",
    en: "LINEAR ALGEBRA",
    symbol: "A",
    desc: "同济《工程数学·线性代数》六章：从行列式和矩阵到线性空间。",
    tags: "六章 · 20 个实验",
    time: "六章全覆盖",
    hint: "输入矩阵、操作图形、查看推导步骤。",
  });
  chapterModules.linear = laModules;
}
function laMatrixInput(id, label, A) {
  const column = A[0].length === 1,
    fixed = !column && ["transform", "vectors", "eigen", "completing", "basis"].includes(currentModule) ? 2 : 0,
    square = !column && ["main", "permutations", "cofactors", "inverse", "similarity", "quadratic"].includes(currentModule);
  return LAMatrixEditor.html(id, label, A, { column, fixed, square });
}
function laRead(id) {
  return LA.parse($("#" + id).value);
}
function laWrite(id, A) {
  $("#" + id).value = A.map((r) => r.join(" ")).join("\n");
}
function laSquare(A) {
  if (A.length !== A[0].length) throw Error("这里需要行数与列数相同的方阵。");
}
function laTwo(A) {
  if (A.length !== 2 || A[0].length !== 2)
    throw Error("这个平面演示使用 2 × 2 矩阵。");
}
function laSample(n) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      i === j ? i + 2 : j === i + 1 ? 1 : i === j + 1 ? -1 : 0,
    ),
  );
}
const laOrder = () =>
  select(
    "la-order",
    "矩阵阶数",
    [2, 3, 4, 5].map((n) => [n, n + " 阶"]),
  );
let laFormula = "",
  laIntro = "";
function laSetup(fields, intro, formula, steps) {
  laFormula = formula;
  laIntro = intro;
  scaffold(
    "linear",
    fields + metric("计算与观察"),
    [],
    steps,
    "把操作与概念连起来",
    intro,
  );
  $("#main").classList.add("linear-active");
  $("#plot").classList.add("trig-canvas");
  $(".legend").remove();
  const group = laGroups.find((g) => g.ids.includes(currentModule));
  $(".chapter-tabs").outerHTML =
    `<nav class="la-chapters" aria-label="线性代数六章">${laGroups.map((g, i) => `<a href="#linear${g.ids[0] === "main" ? "" : "/" + g.ids[0]}" class="${g === group ? "selected" : ""}">第${["一", "二", "三", "四", "五", "六"][i]}章 · ${g.title}</a>`).join("")}</nav><nav class="la-tabs" aria-label="本章实验">${laModules
      .filter((m) => group.ids.includes(m.id))
      .map(
        (m) =>
          `<a href="#linear${m.id === "main" ? "" : "/" + m.id}" ${m.id === currentModule ? 'aria-current="page" class="selected"' : ""}>${m.title}</a>`,
      )
      .join("")}</nav>`;
  $(".formula-band").insertAdjacentHTML(
    "afterend",
    '<section id="la-result" class="la-results" aria-live="polite"></section>',
  );
  $(".source-note").innerHTML =
    '按同济《工程数学·线性代数》第七版六章组织 · <a href="docs/线性代数学习说明.md" download>下载学习说明与 30 节覆盖表</a>';
  $("#view-reset").textContent = "重新计算";
  $("#export").textContent = "导出 SVG";
  setMath(formula, intro);
}
function laHTMLMatrix(A, label = "", highlight = {}) {
  return `<div class="la-matrix-card"><strong>${esc(label)}</strong><div class="la-matrix-scroll"><table class="la-matrix"><tbody>${A.map((r, i) => `<tr>${r.map((v, j) => {
    const classes = [highlight.row === i ? "la-row-focus" : "", highlight.column === j ? "la-column-focus" : "", highlight.cell?.[0] === i && highlight.cell?.[1] === j ? "la-cell-focus" : ""].filter(Boolean).join(" ");
    return `<td class="${classes}"${highlight.selectable ? ` data-product-cell="${i},${j}" tabindex="0" role="button" aria-label="查看结果第${i + 1}行第${j + 1}列的计算"` : ""}>${esc(typeof v === "number" ? fmt(v, 6) : v)}</td>`;
  }).join("")}</tr>`).join("")}</tbody></table></div></div>`;
}
function laResult(html, headline, detail, headers = [], rows = []) {
  $("#la-result").innerHTML = html;
  setMath(laFormula, laIntro);
  values(headline, detail);
  setDataTable(
    headers.length ? headers : ["结果"],
    headers.length ? rows : [[headline]],
  );
}
function laBind(draw) {
  LAMatrixEditor.mount($(".control-panel"));
  if ($("#la-order")) for (const label of $$('.la-editor[data-matrix="la-a"] .la-editor-dimensions label')) label.hidden = true;
  let initializing = true;
  const update = (event) => {
    try {
      if (event?.target?.id === "la-a") {
        const order = $("#la-order"), count = LAMatrixEditor.tokens($("#la-a").value).length;
        if (order && count >= 2 && count <= 5) order.value = count;
        const target = ["inverse", "systems", "nullspace"].includes(currentModule) ? $("#la-b") : currentModule === "space" ? $("#la-v") : null;
        if (target) {
          const count = LAMatrixEditor.tokens($("#la-a").value).length,
            previous = LAMatrixEditor.tokens(target.value);
          if (count >= 1 && count <= 5 && count !== previous.length)
            target.value = Array.from({ length: count }, (_, i) => previous[i]?.[0] || "0").join("\n");
        }
      }
      LAMatrixEditor.sync($(".control-panel"));
      $("#error").textContent = "";
      draw();
      for (const e of $$('.control-panel input[type="range"]'))
        $("#" + e.id + "-value").textContent = e.value;
      if (!initializing) saveControls();
    } catch (e) {
      $("#error").textContent = e.message;
      $("#plot").innerHTML = "";
      $("#la-result").innerHTML = "";
      values("请调整输入", e.message);
      setDataTable(["输入状态"], [[e.message]]);
    }
  };
  for (const e of $$(
    ".control-panel input[id],.control-panel select[id],.control-panel textarea[id]",
  ))
    e.addEventListener(e.tagName === "SELECT" ? "change" : "input", update);
  $("#view-reset").onclick = update;
  renderPlot = update;
  // Derive matrix-dependent slider bounds before restoring saved positions.
  update();
  restoreControls(stateKey());
  initializing = false;
  update();
  return update;
}
function laPlot(draw, extent = 4) {
  const d = trigDrawing(620, 540),
    f = d.frame(60, 30, 480, 480, -extent, extent, -extent, extent, "", false);
  const raw = extent / 4,
    base = 10 ** Math.floor(Math.log10(raw)),
    step = ([1, 2, 5, 10].find((v) => v * base >= raw) || 10) * base;
  for (let k = Math.ceil(-extent / step); k <= Math.floor(extent / step); k++) {
    const v = k * step;
    if (k === 0) continue;
    f.line([v, -extent], [v, extent], "#edf0f6", "", 1);
    f.line([-extent, v], [extent, v], "#edf0f6", "", 1);
    d.text(f.X(v), 530, fmt(v, 3), "#798390", 12, "middle");
    d.text(52, f.Y(v) + 4, fmt(v, 3), "#798390", 12, "end");
  }
  draw(f, d);
  d.finish();
}
function laMatrices(items) {
  const d = trigDrawing(
    620,
    items.reduce((s, item) => s + item.A.length * 48 + 66, 0) + 10,
  );
  let y = 10;
  for (const { A, label } of items) {
    d.text(35, y + 22, label, purple, 18);
    y += 36;
    const max = Math.max(1, ...A.flat().map(Math.abs)),
      w = Math.min(90, 540 / A[0].length);
    A.forEach((r, i) =>
      r.forEach((v, j) => {
        d.raw(
          `<rect x="${35 + j * w}" y="${y + i * 48}" width="${w - 4}" height="44" rx="5" fill="${v < 0 ? orange : purple}" opacity="${0.08 + (0.24 * Math.abs(v)) / max}"/>`,
        );
        d.text(
          35 + (j + 0.5) * w,
          y + i * 48 + 28,
          fmt(v, 4),
          "#31334d",
          17,
          "middle",
        );
      }),
    );
    y += A.length * 48 + 30;
  }
  d.finish();
}
function laDeterminants() {
  laSetup(
    laOrder() +
      select("la-example", "示例", [
        ["normal", "一般方阵"],
        ["singular", "两行相同"],
        ["diagonal", "对角矩阵"],
      ]) +
      laMatrixInput("la-a", "矩阵 A", laSample(2)),
    "行列式衡量有向面积或体积的缩放。先改变矩阵阶数，再编辑元素。",
    "det(A)：行列式是一个数",
    [
      "切换 2、3、4、5 阶矩阵。",
      "编辑任意元素，观察结果；二维时对照有向面积。",
      "选择两行相同的例子，观察行列式与秩。",
    ],
  );
  const preset = () => {
    const n = num("la-order");
    let A = laSample(n);
    if ($("#la-example").value === "singular") A[n - 1] = [...A[0]];
    if ($("#la-example").value === "diagonal")
      A = A.map((r, i) => r.map((v, j) => (i === j ? v : 0)));
    laWrite("la-a", A);
  };
  $("#la-order").addEventListener("change", preset);
  $("#la-example").addEventListener("change", preset);
  laBind(() => {
    const A = laRead("la-a");
    laSquare(A);
    const det = LA.det(A),
      rank = LA.rref(A).rank;
    if (A.length === 2) {
      const u = [A[0][0], A[1][0]],
        v = [A[0][1], A[1][1]],
        p = [u[0] + v[0], u[1] + v[1]];
      laPlot(
        (f) => {
          f.path([[0, 0], u, p, v, [0, 0]], purple, 2, "", "#eee8fa");
          f.line([0, 0], u, purple, "", 4);
          f.line([0, 0], v, orange, "", 4);
          f.point(...u, purple, false, "列向量 1");
          f.point(...v, orange, false, "列向量 2");
        },
        Math.max(3, ...[...u, ...v, ...p].map((x) => Math.abs(x) + 1)),
      );
    } else laMatrices([{ A, label: `${A.length} 阶行列式的元素` }]);
    laResult(
      laHTMLMatrix(A, "A") +
        `<p>阶数 ${A.length}，秩 ${rank}。${rank < A.length ? "列向量不能张成完整的 " + A.length + " 维空间。" : "各列线性无关，A 可逆。"}${A.length === 2 ? `平行四边形面积为 ${fmt(Math.abs(det))}，符号表示方向。` : ""}</p>`,
      `det(A) = ${fmt(det, 8)}`,
      `${A.length} × ${A.length} · rank(A)=${rank}`,
      ["阶数", "行列式", "秩"],
      [[A.length, det, rank]],
    );
  });
}
function laPermutations() {
  laSetup(
    laOrder() +
      range("la-term", "选择排列", 1, 1, 2, 1) +
      laMatrixInput("la-a", "矩阵 A", laSample(2)),
    "每个排列在每行、每列各取一个元素；逆序数决定这一项的符号。",
    "det(A) = Σ sign(σ) a₁σ(1)…aₙσ(n)",
    [
      "选择阶数，查看 n! 个排列。",
      "移动排列序号，观察每行到所选列的连线。",
      "逐项比较带符号乘积与总和。",
    ],
  );
  $("#la-order").addEventListener("change", () =>
    laWrite("la-a", laSample(num("la-order"))),
  );
  laBind(() => {
    const A = laRead("la-a");
    laSquare(A);
    const n = A.length,
      ps = LA.permutations(n),
      s = $("#la-term");
    s.max = ps.length;
    s
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = ps.length;
    const p = ps[+s.value - 1],
      terms = ps.map(
        (p) => p.sign * p.permutation.reduce((z, j, i) => z * A[i][j], 1),
      );
    const d = trigDrawing(620, 360);
    for (let i = 0; i < n; i++) {
      d.text(60, 60 + i * 52, `第 ${i + 1} 行`, purple, 18);
      d.text(480, 60 + i * 52, `第 ${i + 1} 列`, teal, 18);
      d.raw(
        `<path d="M160 ${55 + i * 52} L460 ${55 + p.permutation[i] * 52}" stroke="${purple}" stroke-width="3"/>`,
      );
    }
    d.finish();
    laResult(
      laHTMLMatrix(A, "A") +
        `<p>排列 (${p.permutation.map((j) => j + 1).join(", ")})，逆序数 ${p.inversions}，符号 ${p.sign > 0 ? "+" : "−"}。</p><p>当前项：${p.sign} × ${p.permutation.map((j, i) => "(" + fmt(A[i][j]) + ")").join(" × ")} = ${fmt(terms[+s.value - 1])}</p>`,
      `${n}! = ${ps.length} 项`,
      `全部相加 = ${fmt(LA.det(A))}`,
      ["排列", "逆序数", "符号", "带符号乘积"],
      ps.map((p, i) => [
        p.permutation.map((j) => j + 1).join(" "),
        p.inversions,
        p.sign,
        terms[i],
      ]),
    );
  });
}
function laCofactors() {
  laSetup(
    laMatrixInput("la-a", "方阵 A", laSample(3)) +
      select("la-direction", "展开方向", [
        ["row", "按行展开"],
        ["column", "按列展开"],
      ]) +
      range("la-index", "行或列的序号", 1, 1, 3, 1) +
      select("la-property", "对比行变换", [
        ["swap", "交换第一、第二行"],
        ["scale", "第一行乘 2"],
        ["add", "第一行加上第二行"],
      ]),
    "删除一个元素所在的行、列得到余子式；加上棋盘式符号得到代数余子式。",
    "Cᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ；det(A)=Σ aᵢⱼCᵢⱼ",
    [
      "编辑 2～5 阶方阵。",
      "选择按行或列展开，查看每个乘积。",
      "比较换行、倍乘、倍加对行列式的影响。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a");
    laSquare(A);
    const n = A.length;
    if (n < 2) throw Error("请输入至少 2 阶方阵。");
    const slider = $("#la-index");
    slider.max = n;
    slider
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = n;
    const index = +slider.value - 1,
      C = LA.cofactors(A),
      row = $("#la-direction").value === "row",
      terms = Array.from({ length: n }, (_, k) => {
        const i = row ? index : k,
          j = row ? k : index;
        return [i + 1, j + 1, A[i][j], C[i][j], A[i][j] * C[i][j]];
      });
    const B = A.map((r) => [...r]),
      p = $("#la-property").value;
    if (p === "swap") [B[0], B[1]] = [B[1], B[0]];
    if (p === "scale") B[0] = B[0].map((v) => 2 * v);
    if (p === "add") B[0] = B[0].map((v, j) => v + B[1][j]);
    laMatrices([
      { A: C, label: "代数余子式矩阵 C" },
      { A: B, label: "行变换后的 B" },
    ]);
    laResult(
      laHTMLMatrix(A, "A") +
        `<p>展开：${terms.map((t) => `(${fmt(t[2])})×(${fmt(t[3])})`).join(" + ")} = ${fmt(LA.det(A))}</p><p>${p === "swap" ? "交换两行，行列式变号。" : p === "scale" ? "一行乘 2，行列式也乘 2。" : "一行加上另一行，行列式不变。"}</p>`,
      `det(A)=${fmt(LA.det(A))}`,
      `det(B)=${fmt(LA.det(B))}`,
      ["行", "列", "元素", "代数余子式", "乘积"],
      terms,
    );
  });
}
function laMatrix() {
  let selectedCell = [0, 0];
  laSetup(
    laMatrixInput("la-a", "矩阵 A", [
      [1, 2],
      [0, 1],
    ]) +
      laMatrixInput("la-b", "矩阵 B", [
        [2, 0],
        [1, 3],
      ]) +
      select("la-operation", "运算", [
        ["multiply", "A × B"],
        ["reverse", "B × A"],
        ["add", "A + B"],
        ["subtract", "A − B"],
        ["transpose", "A 的转置"],
        ["scale", "kA"],
        ["power", "A²"],
      ]) +
      range("la-k", "数乘系数 k", 2, -4, 4, 0.25),
    "矩阵相乘时，结果的第 (i,j) 个元素来自 A 的第 i 行与 B 的第 j 列的内积。",
    "(AB)ᵢⱼ = Σ aᵢₖbₖⱼ",
    [
      "输入矩形或方阵，最大 5 行 5 列。",
      "比较 AB 与 BA。",
      "切换加减、转置、数乘和平方。",
    ],
  );
  const update = laBind(() => {
    const A = laRead("la-a"),
      B = laRead("la-b"),
      op = $("#la-operation").value;
    let R;
    if (op === "multiply") R = LA.multiply(A, B);
    if (op === "reverse") R = LA.multiply(B, A);
    if (op === "add") R = LA.add(A, B);
    if (op === "subtract") R = LA.add(A, LA.scale(B, -1));
    if (op === "transpose") R = LA.transpose(A);
    if (op === "scale") R = LA.scale(A, num("la-k"));
    if (op === "power") R = LA.multiply(A, A);
    const product = ["multiply", "reverse", "power"].includes(op);
    selectedCell = [Math.min(selectedCell[0], R.length - 1), Math.min(selectedCell[1], R[0].length - 1)];
    const [i, j] = selectedCell,
      left = op === "reverse" ? B : A,
      right = op === "reverse" ? A : op === "power" ? A : B;
    const explanation = product ? `<div class="la-product-explanation"><strong>第 ${i + 1} 行 × 第 ${j + 1} 列</strong><p>${left[i].map((v, k) => `(${fmt(v)}) × (${fmt(right[k][j])})`).join(" + ")} = ${fmt(R[i][j], 6)}</p><small>点击结果中的其他元素，查看对应的行和列。</small></div>` : "";
    laMatrices([{ A: R, label: "运算结果" }]);
    laResult(
      (product
        ? laHTMLMatrix(left, op === "reverse" ? "B：取这一行" : "A：取这一行", { row: i }) + laHTMLMatrix(right, op === "reverse" || op === "power" ? "A：取这一列" : "B：取这一列", { column: j })
        : laHTMLMatrix(A, "A") + laHTMLMatrix(B, "B")) +
        laHTMLMatrix(R, "结果", product ? { cell: selectedCell, selectable: true } : {}) + explanation,
      `${R.length} × ${R[0].length} 矩阵`,
      "紫色表示正数，橙色表示负数；颜色深浅表示绝对值。",
      R[0].map((_, j) => "第" + (j + 1) + "列"),
      R,
    );
  });
  const choose = (event) => {
    const cell = event.target.closest("[data-product-cell]");
    if (!cell || (event.type === "keydown" && !["Enter", " "].includes(event.key))) return;
    event.preventDefault();
    selectedCell = cell.dataset.productCell.split(",").map(Number);
    update();
    $("#la-result").querySelector(`[data-product-cell="${selectedCell.join(",")}"]`)?.focus({ preventScroll: true });
  };
  $("#la-result").addEventListener("click", choose);
  $("#la-result").addEventListener("keydown", choose);
}
function laTransform() {
  laSetup(
    select("la-transform", "变换示例", [
      ["shear", "剪切"],
      ["rotation", "旋转"],
      ["reflection", "反射"],
      ["collapse", "投影到直线"],
    ]) +
      range("la-amount", "变换参数", 1, -2, 2, 0.05) +
      laMatrixInput("la-b", "第二个变换 B", [
        [1, 0],
        [0, 2],
      ]),
    "矩阵的两列是两个单位基向量的像。先做 A 再做 B，对应乘积 BA。",
    "x ↦ Ax ↦ BAx",
    [
      "观察单位正方形及网格的像。",
      "调整剪切或旋转参数。",
      "编辑第二个矩阵，比较复合后的图形。",
    ],
  );
  laBind(() => {
    const t = num("la-amount"),
      kind = $("#la-transform").value,
      A =
        kind === "shear"
          ? [
              [1, t],
              [0, 1],
            ]
          : kind === "rotation"
            ? [
                [Math.cos(t), -Math.sin(t)],
                [Math.sin(t), Math.cos(t)],
              ]
            : kind === "reflection"
              ? [
                  [Math.cos(2 * t), Math.sin(2 * t)],
                  [Math.sin(2 * t), -Math.cos(2 * t)],
                ]
              : [
                  [1, t],
                  [0, 0],
                ],
      B = laRead("la-b");
    laTwo(B);
    const R = LA.multiply(B, A),
      apply = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1]),
      square = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ];
    laPlot((f) => {
      for (let k = -3; k <= 3; k++) {
        f.line(apply(A, [-3, k]), apply(A, [3, k]), "#d4c6ee", "", 1);
        f.line(apply(A, [k, -3]), apply(A, [k, 3]), "#d4c6ee", "", 1);
      }
      f.path(square, "#8993a4", 2, "4 4");
      f.path(
        square.map((v) => apply(A, v)),
        purple,
        3,
        "",
        "#eee8fa",
      );
      f.path(
        square.map((v) => apply(R, v)),
        orange,
        3,
      );
    });
    laResult(
      laHTMLMatrix(A, "A（紫）") + laHTMLMatrix(R, "BA（橙）"),
      `det(A)=${fmt(LA.det(A))}`,
      `det(BA)=${fmt(LA.det(R))}`,
      ["变换", "行列式"],
      [
        ["A", LA.det(A)],
        ["BA", LA.det(R)],
      ],
    );
  });
}
function laInverse() {
  laSetup(
    laMatrixInput("la-a", "系数方阵 A", [
      [2, 1],
      [1, 3],
    ]) + laMatrixInput("la-b", "右端列向量 b", [[1], [2]]),
    "逆矩阵把 Ax 还原为 x；克拉默法则用替换一列后的行列式计算同一个解。",
    "A⁻¹=adj(A)/det(A)；xᵢ=det(Aᵢ)/det(A)",
    [
      "输入 2～5 阶系数方阵和同样行数的 b。",
      "对照逆矩阵法和克拉默法则。",
      "编辑矩阵使行列式变为零，观察方程组的解类型。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a"),
      b = laRead("la-b");
    laSquare(A);
    if (b.length !== A.length || b[0].length !== 1)
      throw Error("b 需要与 A 行数相同的列向量。");
    const inv = LA.inverse(A),
      det = LA.det(A),
      sol = LA.solve(
        A,
        b.map((r) => r[0]),
      );
    if (!inv) {
      laMatrices([{ A: sol.rref, label: "增广矩阵的行最简形" }]);
      laResult(
        laHTMLMatrix(sol.rref, "[A|b] 的行最简形"),
        "det(A)=0",
        sol.kind === "none" ? "该方程组无解。" : "该方程组有无穷多解。",
      );
      return;
    }
    const x = LA.multiply(inv, b),
      C = LA.transpose(LA.cofactors(A)),
      rows = x.map((r, j) => {
        const M = A.map((r, i) => r.map((v, k) => (k === j ? b[i][0] : v)));
        return [j + 1, LA.det(M), LA.det(M) / det, r[0]];
      });
    laMatrices([
      { A: inv, label: "逆矩阵 A⁻¹" },
      { A: x, label: "解 x" },
    ]);
    laResult(
      laHTMLMatrix(C, "伴随矩阵 adj(A)") +
        laHTMLMatrix(LA.multiply(A, inv), "AA⁻¹"),
      `det(A)=${fmt(det)}`,
      "表格比较每个未知数的两种求法。",
      ["未知数", "替换列行列式", "克拉默解", "逆矩阵解"],
      rows,
    );
  });
}
function laBlocks() {
  laSetup(
    laMatrixInput("la-a", "矩阵 A", laSample(4)) +
      laMatrixInput("la-b", "矩阵 B", [
        [1, 2, 0, 0],
        [0, 1, 0, 0],
        [0, 0, 2, 1],
        [0, 0, 1, 1],
      ]) +
      range("la-split", "公共维度切分位置", 2, 1, 3, 1),
    "把乘法的求和按公共维度拆开，两个分块乘积相加就是完整乘积。",
    "AB = A左 B上 + A右 B下",
    [
      "输入相容的矩阵。",
      "改变切分位置，观察两个部分的贡献。",
      "比较相加结果与完整 AB。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a"),
      B = laRead("la-b");
    if (A[0].length !== B.length || B.length < 2)
      throw Error("A 的列数需等于 B 的行数，公共维度至少为 2。");
    const e = $("#la-split");
    e.max = B.length - 1;
    e
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = e.max;
    const k = +e.value,
      L = LA.multiply(
        A.map((r) => r.slice(0, k)),
        B.slice(0, k),
      ),
      R = LA.multiply(
        A.map((r) => r.slice(k)),
        B.slice(k),
      ),
      sum = LA.add(L, R);
    laMatrices([
      { A: L, label: "A左 B上" },
      { A: R, label: "A右 B下" },
      { A: sum, label: "两部分相加 = AB" },
    ]);
    laResult(
      laHTMLMatrix(A, "A") + laHTMLMatrix(B, "B"),
      `公共维度 ${B.length} = ${k} + ${B.length - k}`,
      "分块乘法保留乘法顺序。",
      sum[0].map((_, j) => "第" + (j + 1) + "列"),
      sum,
    );
  });
}
function laIndexSets(n, k) {
  if (k === 0) return [[]];
  const out = [];
  const walk = (at, chosen) => {
    if (chosen.length === k) {
      out.push(chosen);
      return;
    }
    for (let i = at; i < n; i++) walk(i + 1, [...chosen, i]);
  };
  walk(0, []);
  return out;
}
function laRankMinor(A, rank) {
  if (!rank) return null;
  let best = null;
  for (const rows of laIndexSets(A.length, rank))
    for (const columns of laIndexSets(A[0].length, rank)) {
      const matrix = rows.map((i) => columns.map((j) => A[i][j])),
        det = LA.det(matrix);
      if (!best || Math.abs(det) > Math.abs(best.det))
        best = { matrix, det, rows, columns };
    }
  return best;
}
function laElimination() {
  laSetup(
    laMatrixInput("la-a", "矩阵 A", [
      [1, 2, 1],
      [2, 4, 3],
      [1, 1, 0],
    ]) + range("la-step", "行变换步骤", 0, 0, 1, 1) +
      '<div class="la-step-controls" aria-label="消元步骤"><button type="button" data-step="first" aria-label="回到初始矩阵">起点</button><button type="button" data-step="previous">上一步</button><button type="button" data-step="next">下一步</button><button type="button" data-step="last" aria-label="查看最后一步">终点</button></div>',
    "初等行变换保持矩阵的秩；主元数与最高阶非零子式的阶数相同。",
    "初等行变换 ⇔ 左乘初等矩阵 E；rank(A)=最高阶非零子式的阶数",
    [
      "输入至多 5 行、5 列的矩阵。",
      "点击下一步或移动滑块，查看 E × 上一步 = 当前矩阵。",
      "比较主元数与下面选出的非零子式的阶数。",
    ],
  );
  const update = laBind(() => {
    const A = laRead("la-a"),
      r = LA.rref(A),
      e = $("#la-step");
    e.max = r.steps.length - 1;
    e
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = e.max;
    const index = +e.value,
      step = r.steps[index],
      minor = laRankMinor(A, r.rank);
    for (const button of $$("[data-step]")) button.disabled = ["first", "previous"].includes(button.dataset.step) ? index === 0 : index === r.steps.length - 1;
    laMatrices([{ A: step.matrix, label: step.label }]);
    const operation =
      index > 0
        ? laHTMLMatrix(step.elementary, "初等矩阵 E") +
          laHTMLMatrix(r.steps[index - 1].matrix, "上一步") +
          laHTMLMatrix(step.matrix, "E × 上一步 = 当前矩阵")
        : laHTMLMatrix(step.matrix, "初始矩阵");
    const evidence = minor
      ? laHTMLMatrix(minor.matrix, `${r.rank} 阶非零子式`) +
        `<p>取原矩阵第 ${minor.rows.map((x) => x + 1).join("、")} 行，第 ${minor.columns.map((x) => x + 1).join("、")} 列，子式值为 ${fmt(minor.det, 6)}。${r.rank < Math.min(A.length, A[0].length) ? "所有更高阶子式为零。" : "它已达到矩阵允许的最高阶数。"}</p>`
      : "<p>所有元素为零，秩为 0。</p>";
    laResult(
      operation +
        laHTMLMatrix(r.matrix, "最终行最简形") +
        evidence +
        `<ol class="la-operation-list" aria-label="全部消元步骤">${r.steps.map((s, i) => `<li><button type="button" data-jump-step="${i}"${i === index ? ' aria-current="step"' : ""}>${i + 1}. ${esc(s.label)}</button></li>`).join("")}</ol>`,
      `rank(A)=${r.rank}`,
      `第 ${index + 1}/${r.steps.length} 幅：${step.label}`,
      step.matrix[0].map((_, j) => "第" + (j + 1) + "列"),
      step.matrix,
    );
  });
  for (const button of $$("[data-step]")) button.addEventListener("click", () => {
    const slider = $("#la-step"), action = button.dataset.step;
    slider.value = action === "first" ? 0 : action === "last" ? slider.max : +slider.value + (action === "next" ? 1 : -1);
    update();
  });
  $("#la-result").addEventListener("click", (event) => {
    const button = event.target.closest("[data-jump-step]");
    if (!button) return;
    $("#la-step").value = button.dataset.jumpStep;
    update();
    $("#la-result").querySelector(`[data-jump-step="${button.dataset.jumpStep}"]`)?.focus({ preventScroll: true });
  });
}
function laSystems() {
  laSetup(
    select("la-case", "示例", [
      ["unique", "两条直线相交"],
      ["infinite", "两条直线重合"],
      ["none", "两条直线平行"],
    ]) +
      laMatrixInput("la-a", "系数矩阵 A", [
        [1, 1],
        [1, -1],
      ]) +
      laMatrixInput("la-b", "右端列向量 b", [[2], [0]]),
    "方程组有解当且仅当系数矩阵与增广矩阵的秩相等。二维中可以直接看两条直线。",
    "rank(A)=rank([A|b])；自由变量个数=n−rank(A)",
    [
      "切换相交、重合、平行的直线。",
      "也可输入至多 5 个方程、5 个未知数。",
      "比较两个秩与自由变量数。",
    ],
  );
  $("#la-case").addEventListener("change", () => {
    const c = $("#la-case").value;
    laWrite(
      "la-a",
      c === "unique"
        ? [
            [1, 1],
            [1, -1],
          ]
        : [
            [1, 1],
            [2, 2],
          ],
    );
    laWrite(
      "la-b",
      c === "unique" ? [[2], [0]] : c === "infinite" ? [[2], [4]] : [[2], [5]],
    );
  });
  laBind(() => {
    const A = laRead("la-a"),
      b = laRead("la-b");
    if (b[0].length !== 1 || b.length !== A.length)
      throw Error("b 应为与 A 行数相同的列向量。");
    const sol = LA.solve(
      A,
      b.map((r) => r[0]),
    );
    if (A[0].length === 2)
      laPlot((f) => {
        A.forEach((r, i) => {
          const c = [purple, orange, teal, "#b65d85", "#497bad"][i];
          if (r[1] !== 0)
            f.line(
              [-4, (b[i][0] + 4 * r[0]) / r[1]],
              [4, (b[i][0] - 4 * r[0]) / r[1]],
              c,
              "",
              3,
            );
          else if (r[0] !== 0)
            f.line([b[i][0] / r[0], -4], [b[i][0] / r[0], 4], c, "", 3);
        });
        if (sol.kind === "unique")
          f.point(...sol.particular, teal, false, "解");
      });
    else laMatrices([{ A: sol.rref, label: "增广矩阵行最简形" }]);
    laResult(
      laHTMLMatrix(sol.rref, "[A|b] 行最简形") +
        (sol.particular
          ? laHTMLMatrix(
              sol.particular.map((x) => [x]),
              "一个特解",
            )
          : ""),
      { unique: "唯一解", infinite: "无穷多解", none: "无解" }[sol.kind],
      `rank(A)=${sol.rank}，rank([A|b])=${sol.augRank}`,
      ["系数秩", "增广秩", "自由变量"],
      [
        [
          sol.rank,
          sol.augRank,
          sol.kind === "none" ? "无解" : A[0].length - sol.rank,
        ],
      ],
    );
  });
}
function laVectors() {
  laSetup(
    laMatrixInput("la-a", "列向量组成的矩阵 A", [
      [1, 1],
      [0, 1],
    ]) +
      range("la-u", "组合系数 c₁", 1, -3, 3, 0.1) +
      range("la-v", "组合系数 c₂", 1, -3, 3, 0.1),
    "线性组合用系数缩放后相加。两个向量共线时，只能生成一条直线。",
    "v = c₁a₁ + c₂a₂",
    [
      "编辑两个二维列向量。",
      "移动两个系数，看合向量与平行四边形。",
      "令两列成比例，观察张成空间维数改变。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a");
    laTwo(A);
    const u = [A[0][0], A[1][0]],
      v = [A[0][1], A[1][1]],
      p = u.map((x) => x * num("la-u")),
      q = v.map((x) => x * num("la-v")),
      sum = p.map((x, i) => x + q[i]),
      r = LA.rref(A).rank;
    laPlot(
      (f) => {
        f.line([0, 0], p, purple, "", 4);
        f.line([0, 0], q, orange, "", 4);
        f.line(p, sum, orange, "4 4");
        f.line(q, sum, purple, "4 4");
        f.line([0, 0], sum, teal, "", 4);
        f.point(...sum, teal, false, "合向量");
      },
      Math.max(
        4,
        ...sum.map((x) => Math.abs(x) + 1),
        ...p.map((x) => Math.abs(x) + 1),
        ...q.map((x) => Math.abs(x) + 1),
      ),
    );
    laResult(
      laHTMLMatrix(A, "两个列向量") +
        laHTMLMatrix(
          sum.map((x) => [x]),
          "合向量",
        ),
      `张成空间维数 = ${r}`,
      r === 2
        ? "两向量线性无关，张成整个平面。"
        : r === 1
          ? "两向量线性相关，张成一条直线。"
          : "两个零向量张成零空间。",
      ["坐标", "合向量"],
      sum.map((v, i) => [i + 1, v]),
    );
  });
}
function laComposeSolution(particular, basis, parameters) {
  return particular.map((value, i) => basis.reduce((sum, vector, j) => sum + parameters[j] * vector[i], value));
}
function laNullspace() {
  laSetup(
    laMatrixInput("la-a", "系数矩阵 A", [
      [1, 2, -1],
      [2, 4, -2],
    ]) +
      laMatrixInput("la-b", "右端列向量 b", [[1], [2]]) +
      `<div class="la-free-parameters">${Array.from({ length: 5 }, (_, i) => range(i === 0 ? "la-free" : `la-free-${i + 1}`, `自由参数 t${["₁", "₂", "₃", "₄", "₅"][i]}`, i === 0 ? 1 : 0, -3, 3, 0.1)).join("")}</div>`,
    "齐次解空间的基叫基础解系。非齐次方程的所有解是一个特解加上齐次通解。",
    "x = xₚ + t₁v₁ + … + tₖvₖ",
    [
      "编辑系数矩阵和右端列向量。",
      "查看特解与基础解系。",
      "分别调整每个自由参数，核对新解仍满足 Ax=b。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a"),
      b = laRead("la-b");
    if (b.length !== A.length || b[0].length !== 1)
      throw Error("b 应为与 A 行数相同的列向量。");
    const s = LA.solve(
      A,
      b.map((r) => r[0]),
    );
    const parameterInputs = $$(".la-free-parameters input"),
      count = s.kind === "none" ? 0 : s.basis.length;
    parameterInputs.forEach((input, i) => { input.closest(".field").hidden = i >= count; input.disabled = i >= count; });
    if (s.kind === "none") {
      laMatrices([{ A: s.rref, label: "不相容的增广矩阵" }]);
      laResult(
        laHTMLMatrix(s.rref),
        "无解",
        `系数秩 ${s.rank}，增广秩 ${s.augRank}`,
      );
      return;
    }
    const parameters = parameterInputs.slice(0, count).map((input) => +input.value),
      x = laComposeSolution(s.particular, s.basis, parameters),
      ax = LA.multiply(
        A,
        x.map((v) => [v]),
      );
    laMatrices([
      { A: x.map((v) => [v]), label: "当前解 x" },
      { A: ax, label: "代回 Ax" },
    ]);
    laResult(
      laHTMLMatrix(
        s.particular.map((v) => [v]),
        "特解 xₚ",
      ) +
        `<p class="la-parameter-formula">x = xₚ${parameters.map((value, i) => ` + (${fmt(value)})v${["₁", "₂", "₃", "₄", "₅"][i]}`).join("")}</p>` +
        s.basis
          .map((v, i) =>
            laHTMLMatrix(
              v.map((x) => [x]),
              "基础解系 v" + (i + 1),
            ),
          )
          .join(""),
      `${s.basis.length} 个自由参数`,
      `rank(A)=${s.rank}；n−r=${A[0].length - s.rank}`,
      ["分量", "当前解"],
      x.map((v, i) => [i + 1, v]),
    );
  });
}
function laSpace() {
  laSetup(
    laMatrixInput("la-a", "向量组（每列一个向量）", [
      [1, 0, 1],
      [0, 1, 1],
      [0, 0, 0],
    ]) + laMatrixInput("la-v", "待表示向量 v", [[2], [3], [0]]),
    "向量组的极大无关组构成其张成空间的一组基；主元列给出一组这样的基。",
    "dim(span(a₁,…,aₙ)) = rank(A)",
    [
      "输入二维至五维向量组。",
      "查看主元列、极大无关组和维数。",
      "编辑 v，判断它是否属于张成空间并给出组合系数。",
    ],
  );
  laBind(() => {
    const A = laRead("la-a"),
      v = laRead("la-v");
    if (v.length !== A.length || v[0].length !== 1)
      throw Error("v 应为与 A 行数相同的列向量。");
    const r = LA.rref(A),
      basis = A.map((row) => r.pivots.map((j) => row[j])),
      s = LA.solve(
        A,
        v.map((r) => r[0]),
      );
    laMatrices([{ A: r.matrix, label: "行最简形：主元列决定极大无关组" }]);
    laResult(
      laHTMLMatrix(A, "原向量组") +
        (r.rank
          ? laHTMLMatrix(basis, "一组基（取原矩阵的主元列）")
          : "<p>零空间的基为空集，维数为 0。</p>") +
        (s.kind !== "none"
          ? laHTMLMatrix(
              s.particular.map((x) => [x]),
              "v 的一组组合系数",
            )
          : "<p>v 不属于该向量组张成的空间。</p>"),
      `维数 ${r.rank}`,
      `基向量取原矩阵第 ${r.pivots.map((j) => j + 1).join("、") || "无"} 列`,
      ["维数", "v 是否属于空间"],
      [[r.rank, s.kind !== "none" ? "是" : "否"]],
    );
  });
}
