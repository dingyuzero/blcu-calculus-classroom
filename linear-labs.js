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
  ["permutations", "逆序数与行列式", laPermutations],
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
    fixed =
      !column &&
      ["transform", "vectors", "eigen", "completing", "basis"].includes(
        currentModule,
      )
        ? 2
        : 0,
    square =
      !column &&
      [
        "main",
        "permutations",
        "cofactors",
        "inverse",
        "similarity",
        "quadratic",
      ].includes(currentModule);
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
const laLessonGuides = {
  main: {
    question: "为什么交换列会变号，而两列重合会让行列式变成零？",
    instruction: "先选“交换前两列”，比较灰色原图与紫色新图；再选“两列重合”。",
    presets: [
      { label: "交换前两列", values: [["la-det-action", "swap"]] },
      { label: "让前两列重合", values: [["la-det-action", "dependent"]] },
      { label: "第二列变成2倍", values: [["la-det-action", "double"]] },
    ],
  },
  permutations: {
    question: "前面的数比后面的大吗？交换后奇偶性怎样变？",
    instruction:
      "按“逐对判断→交换排列→行列式符号”操作；每一步都对照当前数对和位置。",
    presets: [],
  },
  cofactors: {
    question: "删掉一个元素所在的行和列，怎样得到它对行列式的贡献？",
    instruction: "点图中一个元素，依次看剩下的矩阵、位置符号和这一项的贡献。",
    presets: [
      {
        label: "比较交换两行前后",
        values: [
          ["la-cofactor-mode", "properties"],
          ["la-property", "swap"],
        ],
      },
      { label: "回到点元素展开", values: [["la-cofactor-mode", "expand"]] },
    ],
  },
  matrix: {
    question: "结果中的这个数，究竟由哪些输入算出来？",
    instruction: "先选运算，再点主图中的结果格；对照高亮的输入与具体算式。",
    presets: [
      { label: "计算 A×B", values: [["la-operation", "multiply"]] },
      { label: "交换顺序算 B×A", values: [["la-operation", "reverse"]] },
      { label: "把行列互换", values: [["la-operation", "transpose"]] },
    ],
  },
  transform: {
    question: "先做 A 再做 B，图形和两个单位方向去了哪里？",
    instruction: "按“原图→做 A→再做 B”切换阶段；图中的淡轮廓保留上一步。",
    presets: [
      { label: "看原图", values: [["la-stage", "0"]] },
      { label: "只做 A", values: [["la-stage", "1"]] },
      { label: "再做 B：得到 BA", values: [["la-stage", "2"]] },
    ],
  },
  inverse: {
    question: "把 b 替换进第几列，就能求出哪个未知数？",
    instruction:
      "选择未知数，对照被替换的列和两个行列式；也可切换到逆矩阵还原过程。",
    presets: [
      {
        label: "用逆矩阵还原 b",
        values: [
          ["la-inverse-mode", "undo"],
          ["la-inverse-stage", "1"],
        ],
      },
      {
        label: "再乘 A 回到 b",
        values: [
          ["la-inverse-mode", "undo"],
          ["la-inverse-stage", "2"],
        ],
      },
      { label: "回到替换列求解", values: [["la-inverse-mode", "cramer"]] },
    ],
  },
  blocks: {
    question: "改变分块位置，为什么两部分变了而总乘积不变？",
    instruction: "拖动“分界放在第几项之后”，再点结果格，看两种颜色各贡献多少。",
    presets: [
      { label: "在第1项后分块", values: [["la-split", "1"]] },
      { label: "在第2项后分块", values: [["la-split", "2"]] },
    ],
  },
  elimination: {
    question: "这一步要消掉哪个数？最后还剩几个独立的主元？",
    instruction:
      "点击显示具体行操作的下一步按钮；先看高亮的数如何变成0，再数最后的主元。",
    presets: [],
  },
  systems: {
    question: "第二个条件是新约束、重复约束，还是相互矛盾？",
    instruction:
      "切换下面的对比，观察第二个方程与交点；把秩和最后得到的等式一起读。",
    presets: [
      { label: "两个独立条件：相交", values: [["la-case", "unique"]] },
      { label: "第二式是第一式的2倍", values: [["la-case", "infinite"]] },
      {
        label: "只把第二式右端4改5",
        values: [
          ["la-case", "infinite"],
          ["la-b", "2\n5"],
        ],
      },
    ],
  },
  vectors: {
    question: "这两个方向能不能组合出绿色目标点？",
    instruction:
      "拖动 c₁、c₂，把合向量终点移到目标；再让两列共线，试试还能不能到达。",
    presets: [
      { label: "两个独立方向", values: [["la-a", "1 1\n0 1"]] },
      { label: "让两个方向共线", values: [["la-a", "1 2\n0 0"]] },
    ],
  },
  nullspace: {
    question: "自由参数改变后，为什么新坐标仍然是同一个方程的解？",
    instruction:
      "拖动一个自由参数，看当前解沿哪个方向移动，并核对代回方程的结果。",
    presets: [
      {
        label: "解直线经过原点",
        values: [["la-solution-example", "homogeneous"]],
      },
      {
        label: "把解直线平移到 x+y=2",
        values: [["la-solution-example", "line"]],
      },
    ],
  },
  space: {
    question: "删掉一个多余向量，能表示的目标会减少吗？",
    instruction: "先去掉第3列，再把目标移出原来的平面；对照组合式和每个分量。",
    presets: [
      { label: "去掉冗余第3列", values: [["la-a", "1 0\n0 1\n0 0"]] },
      { label: "恢复第3列=a₁+a₂", values: [["la-a", "1 0 1\n0 1 1\n0 0 0"]] },
      { label: "目标移出平面", values: [["la-v", "2\n3\n1"]] },
      { label: "目标回到平面", values: [["la-v", "2\n3\n0"]] },
    ],
  },
};
function laSetup(fields, intro, formula, steps) {
  laFormula = formula;
  laIntro = "";
  scaffold(
    "linear",
    fields + metric("计算与观察"),
    [],
    steps,
    "把操作与概念连起来",
    intro,
  );
  $("#main").classList.add("linear-active");
  if (currentModule === "permutations")
    $("#main").classList.add("permutation-active");
  $(".page-head p").textContent = intro;
  $(".notes-grid").remove();
  $("#plot").classList.add("trig-canvas");
  $(".legend").remove();
  const group = laGroups.find((g) => g.ids.includes(currentModule));
  $(".chapter-tabs").outerHTML =
    `<details class="la-chapter-menu"><summary>${group.title}<span>切换章节</span></summary><nav class="la-chapters" aria-label="线性代数六章">${laGroups.map((g, i) => `<a href="#linear${g.ids[0] === "main" ? "" : "/" + g.ids[0]}" class="${g === group ? "selected" : ""}">第${["一", "二", "三", "四", "五", "六"][i]}章 · ${g.title}</a>`).join("")}</nav></details><nav class="la-tabs" aria-label="本章实验">${laModules
      .filter((m) => group.ids.includes(m.id))
      .map(
        (m) =>
          `<a href="#linear${m.id === "main" ? "" : "/" + m.id}" ${m.id === currentModule ? 'aria-current="page" class="selected"' : ""}>${m.title}</a>`,
      )
      .join("")}</nav>`;
  $(".data-panel").insertAdjacentHTML(
    "beforebegin",
    '<section id="la-result" class="la-results" aria-live="polite"></section>',
  );
  $(".source-note").innerHTML =
    '按同济《工程数学·线性代数》第七版六章组织 · <a href="docs/线性代数学习说明.md" download>下载学习说明与 30 节覆盖表</a>';
  $("#view-reset").textContent = "重新计算";
  $("#view-reset").hidden = true;
  $("#export").textContent = "导出 SVG";
  $("#plot-caption").textContent = "";
  setMath(formula);
  if (laLessonGuides[currentModule])
    LessonGuide.install(laLessonGuides[currentModule]);
}
function laHTMLMatrix(A, label = "", highlight = {}) {
  return `<div class="la-matrix-card"><strong>${esc(label)}</strong><div class="la-matrix-scroll"><table class="la-matrix"><tbody>${A.map(
    (r, i) =>
      `<tr>${r
        .map((v, j) => {
          const classes = [
            highlight.row === i ? "la-row-focus" : "",
            highlight.column === j ? "la-column-focus" : "",
            highlight.cell?.[0] === i && highlight.cell?.[1] === j
              ? "la-cell-focus"
              : "",
          ]
            .filter(Boolean)
            .join(" ");
          return `<td class="${classes}"${highlight.selectable ? ` data-product-cell="${i},${j}" tabindex="0" role="button" aria-label="查看结果第${i + 1}行第${j + 1}列的计算"` : ""}>${esc(typeof v === "number" ? fmt(v, 6) : v)}</td>`;
        })
        .join("")}</tr>`,
  ).join("")}</tbody></table></div></div>`;
}
function laResult(html, headline, detail, headers = [], rows = []) {
  $("#la-result").innerHTML = html;
  setMath(laFormula, laIntro);
  values(headline, detail);
  setDataTable(
    headers.length ? headers : ["结果"],
    headers.length ? rows : [[headline]],
  );
  $(".data-panel").hidden = !headers.length;
  if (laLessonGuides[currentModule]) LessonGuide.say(detail);
}
function laBind(draw) {
  LAMatrixEditor.mount($(".control-panel"));
  if ($("#la-order"))
    for (const label of $$(
      '.la-editor[data-matrix="la-a"] .la-editor-dimensions label',
    ))
      label.hidden = true;
  let initializing = true;
  const update = (event) => {
    try {
      if (event?.target?.id === "la-a") {
        const order = $("#la-order"),
          count = LAMatrixEditor.tokens($("#la-a").value).length;
        if (order && count >= 2 && count <= 5) order.value = count;
        const target = ["inverse", "systems", "nullspace"].includes(
          currentModule,
        )
          ? $("#la-b")
          : currentModule === "space"
            ? $("#la-v")
            : null;
        if (target) {
          const count = LAMatrixEditor.tokens($("#la-a").value).length,
            previous = LAMatrixEditor.tokens(target.value);
          if (count >= 1 && count <= 5 && count !== previous.length)
            target.value = Array.from(
              { length: count },
              (_, i) => previous[i]?.[0] || "0",
            ).join("\n");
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
  for (const { A, label, highlight = [] } of items) {
    d.text(35, y + 22, label, purple, 18);
    y += 36;
    const max = Math.max(1, ...A.flat().map(Math.abs)),
      w = Math.min(90, 540 / A[0].length);
    A.forEach((r, i) =>
      r.forEach((v, j) => {
        d.raw(
          `<rect x="${35 + j * w}" y="${y + i * 48}" width="${w - 4}" height="44" rx="5" fill="${v < 0 ? orange : purple}" fill-opacity="${0.08 + (0.24 * Math.abs(v)) / max}"${highlight.some(([r, c]) => r === i && c === j) ? ` stroke="${teal}" stroke-width="3"` : ""}/>`,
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
      select("la-det-action", "对原矩阵做什么", [
        ["original", "看原矩阵"],
        ["swap", "交换前两列"],
        ["dependent", "让第二列与第一列重合"],
        ["double", "第二列变成2倍"],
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
    const original = laRead("la-a"),
      action = $("#la-det-action").value;
    laSquare(original);
    const A = LABasicTeaching.determinantAction(original, action),
      before = LA.det(original);
    const det = LA.det(A),
      rank = LA.rref(A).rank;
    if (A.length === 2) {
      const u = [A[0][0], A[1][0]],
        v = [A[0][1], A[1][1]],
        p = [u[0] + v[0], u[1] + v[1]];
      laPlot(
        (f) => {
          const ou = original.map((row) => row[0]),
            ov = original.map((row) => row[1]);
          f.path(
            [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
              [0, 0],
            ],
            teal,
            1.5,
            "4 3",
          );
          f.path(
            [[0, 0], ou, ou.map((x, i) => x + ov[i]), ov, [0, 0]],
            "#939aa7",
            2,
            "5 4",
          );
          f.path([[0, 0], u, p, v, [0, 0]], purple, 2, "", "#eee8fa");
          f.line([0, 0], u, purple, "", 4);
          f.line([0, 0], v, orange, "", 4);
          f.point(...u, purple, false, "列向量 1");
          f.point(...v, orange, false, "列向量 2");
        },
        Math.max(4, ...original.flat().map((x) => 3 * Math.abs(x) + 1)),
      );
    } else
      laMatrices(
        action === "original"
          ? [{ A, label: "原矩阵" }]
          : [
              { A: original, label: "操作前" },
              { A, label: "操作后" },
            ],
      );
    $("#plot-caption").textContent =
      A.length === 2
        ? "青色虚线：面积为1的单位正方形 · 灰色虚线：原矩阵 · 紫色：当前矩阵"
        : "比较同一原矩阵操作前后的行列式。";
    laResult(
      laHTMLMatrix(A, "A") +
        `<p>阶数 ${A.length}，秩 ${rank}。${rank < A.length ? "列向量不能张成完整的 " + A.length + " 维空间。" : "各列线性无关，A 可逆。"}${A.length === 2 ? `平行四边形面积为 ${fmt(Math.abs(det))}，符号表示方向。` : ""}</p>`,
      `det(A) = ${fmt(det, 8)}`,
      `原行列式 ${fmt(before)} → 当前 ${fmt(det)}。${action === "swap" ? "交换两列，方向翻转，行列式变号。" : action === "dependent" ? "前两列重合，独立方向减少，行列式为0。" : action === "double" ? "第二列加倍，行列式也乘2。" : A.length === 2 ? `当前面积为 ${fmt(Math.abs(det))} 个单位正方形。` : `当前有 ${rank} 个独立方向。`}`,
      ["阶数", "行列式", "秩"],
      [[A.length, det, rank]],
    );
  });
}
function laPermutations() {
  return laPermutationLesson();
}
function laCofactors() {
  laSetup(
    select("la-cofactor-mode", "观察什么", [
      ["expand", "点元素，理解余子式"],
      ["properties", "观察行变换的性质"],
    ]) +
      '<details class="la-teach-settings"><summary>编辑方阵 A</summary>' +
      laMatrixInput("la-a", "方阵 A", [
        [1, 2, 3],
        [0, 4, 5],
        [1, 0, 6],
      ]) +
      "</details>" +
      '<input id="la-cell" type="hidden" value="1"><div class="lb-expand-controls">' +
      select("la-direction", "展开方向", [
        ["row", "按行展开"],
        ["column", "按列展开"],
      ]) +
      range("la-index", "行或列的序号", 1, 1, 3, 1) +
      '</div><div class="lb-property-controls">' +
      select("la-property", "对比行变换", [
        ["swap", "交换第一、第二行"],
        ["scale", "第一行乘 k"],
        ["add", "第一行加上第二行的 k 倍"],
      ]) +
      range("la-factor", "倍数 k", 2, -3, 3, 0.5) +
      "</div>",
    "点选一个元素，看看删去它的行、列后还剩下什么。",
    "Cᵢⱼ = (−1)ⁱ⁺ʲ Mᵢⱼ；det(A)=Σ aᵢⱼCᵢⱼ",
    [],
  );
  const update = laBind(() => {
    const A = laRead("la-a");
    laSquare(A);
    const n = A.length;
    if (n < 2) throw Error("请输入至少 2 阶方阵。");
    const properties = $("#la-cofactor-mode").value === "properties",
      slider = $("#la-index"),
      narrow = $("#plot").clientWidth < 480,
      width = narrow ? 400 : 620,
      cell = 48;
    $(".lb-expand-controls").hidden = properties;
    $(".lb-property-controls").hidden = !properties;
    slider.max = n;
    slider
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = n;
    if (properties) {
      const B = A.map((values) => values.slice()),
        property = $("#la-property").value,
        k = num("la-factor");
      $("#la-factor").closest(".field").hidden = property === "swap";
      if (property === "swap") [B[0], B[1]] = [B[1], B[0]];
      if (property === "scale") B[0] = B[0].map((value) => k * value);
      if (property === "add")
        B[0] = B[0].map((value, j) => value + k * B[1][j]);
      const secondY = narrow ? 155 + n * cell : 80,
        secondX = narrow ? (width - n * cell) / 2 : 355,
        firstX = narrow ? (width - n * cell) / 2 : 40,
        d = trigDrawing(width, secondY + n * cell + 55),
        detA = LA.det(A),
        detB = LA.det(B),
        action =
          property === "swap"
            ? "交换第一、第二行"
            : property === "scale"
              ? "第一行乘 " + fmt(k)
              : "第一行加上第二行的 " + fmt(k) + " 倍",
        relation =
          property === "swap"
            ? "行列式变号"
            : property === "scale"
              ? "行列式也乘 " + fmt(k)
              : "行列式保持不变";
      d.raw(
        LABasicTeaching.matrixSVG(A, {
          x: firstX,
          y: 80,
          cell,
          label: "操作前 A",
          rowFocus: 0,
        }),
      );
      d.raw(
        LABasicTeaching.matrixSVG(B, {
          x: secondX,
          y: secondY,
          cell,
          label: "操作后 B",
          rowFocus: 0,
        }),
      );
      d.finish();
      laResult(
        '<div class="lb-stages"><div class="lb-stage"><span>执行操作</span><strong>' +
          action +
          '</strong></div><div class="lb-stage"><span>操作前</span><strong>det(A) = ' +
          fmt(detA) +
          '</strong></div><div class="lb-stage"><span>操作后</span><strong>det(B) = ' +
          fmt(detB) +
          "</strong><small>" +
          relation +
          "</small></div></div>",
        "det(A) = " + fmt(detA) + "；det(B) = " + fmt(detB),
        `${action}：det(A)=${fmt(detA)} → det(B)=${fmt(detB)}，${relation}。`,
        ["行操作", "原行列式", "新行列式"],
        [[action, detA, detB]],
      );
      return;
    }
    const direction = $("#la-direction").value,
      index = +slider.value - 1,
      flat = Math.max(0, Math.min(n * n - 1, +$("#la-cell").value)),
      row = direction === "row" ? index : Math.floor(flat / n),
      column = direction === "column" ? index : flat % n,
      chosen = LABasicTeaching.cofactor(A, row, column),
      terms = LABasicTeaching.expansion(A, direction, index),
      sub = String(row + 1) + String(column + 1),
      firstX = narrow ? (width - n * cell) / 2 : 40,
      secondX = narrow ? (width - (n - 1) * cell) / 2 : 355,
      secondY = narrow ? 165 + n * cell : 80,
      d = trigDrawing(
        width,
        Math.max(80 + n * cell, secondY + (n - 1) * cell) + 65,
      );
    slider.ariaLabel = direction === "row" ? "展开第几行" : "展开第几列";
    slider.closest(".field").querySelector(".field-top > span").textContent =
      slider.ariaLabel;
    $("#la-cell").value = row * n + column;
    d.raw(
      LABasicTeaching.matrixSVG(A, {
        x: firstX,
        y: 80,
        cell,
        label: "1  点一个元素",
        selected: [row, column],
        removedRow: row,
        removedColumn: column,
        kind: "cofactor",
      }),
    );
    d.raw(
      LABasicTeaching.matrixSVG(chosen.minor, { x: secondX, y: secondY, cell }),
    );
    d.text(
      narrow ? width / 2 : secondX + ((n - 1) * cell) / 2,
      secondY - 35,
      "2  删去第 " + (row + 1) + " 行、第 " + (column + 1) + " 列",
      purple,
      18,
      "middle",
    );
    d.text(
      narrow ? width / 2 : secondX + ((n - 1) * cell) / 2,
      secondY + (n - 1) * cell + 32,
      "剩下的行列式 M" + sub + " = " + fmt(chosen.minorDet),
      purple,
      18,
      "middle",
    );
    d.finish();
    const signBoard =
      '<div class="lb-sign-board" style="--lb-sign-cols:' +
      n +
      '" aria-label="代数余子式的棋盘符号">' +
      A.map((values, i) =>
        values
          .map(
            (_, j) =>
              '<span class="' +
              (i === row && j === column ? "selected" : "") +
              '">' +
              ((i + j) % 2 ? "−" : "+") +
              "</span>",
          )
          .join(""),
      ).join("") +
      "</div>";
    laResult(
      '<div class="lb-stages"><div class="lb-stage"><span>余子式：剩下的行列式</span><strong>M<sub>' +
        sub +
        "</sub> = " +
        fmt(chosen.minorDet) +
        '</strong></div><div class="lb-stage"><span>代数余子式：加上位置符号</span>' +
        signBoard +
        "<strong>C<sub>" +
        sub +
        "</sub> = (" +
        (chosen.sign > 0 ? "+1" : "−1") +
        ") × (" +
        fmt(chosen.minorDet) +
        ") = " +
        fmt(chosen.cofactor) +
        "</strong><small>位置符号 (−1)<sup>" +
        (row + 1) +
        "+" +
        (column + 1) +
        "</sup> = " +
        (chosen.sign > 0 ? "+1" : "−1") +
        '</small></div><div class="lb-stage"><span>这一项的贡献</span><strong>' +
        fmt(chosen.element) +
        " × (" +
        fmt(chosen.cofactor) +
        ") = " +
        fmt(chosen.contribution) +
        '</strong></div></div><div class="lb-expansion"><strong>按第 ' +
        (index + 1) +
        (direction === "row" ? " 行" : " 列") +
        '展开：点一项看它怎样得到</strong><div class="lb-term-list">' +
        terms
          .map(
            (term) =>
              '<button type="button" data-lb-term="' +
              term.row +
              "," +
              term.column +
              '" aria-pressed="' +
              (term.row === row && term.column === column) +
              '">(' +
              fmt(term.element) +
              ") × (" +
              fmt(term.cofactor) +
              ") = " +
              fmt(term.contribution) +
              "</button>",
          )
          .join('<span aria-hidden="true">+</span>') +
        '</div><div class="lb-equation">det(A) = ' +
        terms.map((term) => "(" + fmt(term.contribution) + ")").join(" + ") +
        " = " +
        fmt(LA.det(A)) +
        "</div></div>",
      "当前元素 a" + sub + " = " + fmt(chosen.element),
      `删去第${row + 1}行、第${column + 1}列后，余子式是${fmt(chosen.minorDet)}；乘位置符号${chosen.sign}得到${fmt(chosen.cofactor)}，再乘元素${fmt(chosen.element)}，这一项贡献${fmt(chosen.contribution)}。`,
      ["行", "列", "元素", "余子式", "位置符号", "代数余子式", "贡献"],
      terms.map((term) => [
        term.row + 1,
        term.column + 1,
        term.element,
        term.minorDet,
        term.sign,
        term.cofactor,
        term.contribution,
      ]),
    );
  });
  const choose = (event) => {
    const target = event.target.closest(
      '[data-lb-kind="cofactor"],[data-lb-term]',
    );
    if (
      !target ||
      (event.type === "keydown" && !["Enter", " "].includes(event.key))
    )
      return;
    event.preventDefault();
    const [row, column] = (target.dataset.lbCell || target.dataset.lbTerm)
        .split(",")
        .map(Number),
      n = laRead("la-a").length;
    $("#la-cell").value = row * n + column;
    $("#la-index").value =
      ($("#la-direction").value === "row" ? row : column) + 1;
    update();
    const selector = target.dataset.lbTerm
      ? '[data-lb-term="' + row + "," + column + '"]'
      : '[data-lb-kind="cofactor"][data-lb-cell="' + row + "," + column + '"]';
    $("#main").querySelector(selector)?.focus({ preventScroll: true });
  };
  for (const area of [$("#plot"), $("#la-result")]) {
    area.addEventListener("click", choose);
    area.addEventListener("keydown", choose);
  }
}
function laMatrix() {
  laSetup(
    select("la-operation", "先选择要理解的运算", [
      ["multiply", "A × B"],
      ["reverse", "B × A"],
      ["add", "A + B"],
      ["subtract", "A − B"],
      ["transpose", "A 的转置"],
      ["scale", "kA"],
      ["power", "A²"],
    ]) +
      '<input id="la-product-row" type="hidden" value="0"><input id="la-product-column" type="hidden" value="0">' +
      laMatrixInput("la-a", "矩阵 A", [
        [1, 2],
        [0, 1],
      ]) +
      '<div id="la-matrix-b-tools">' +
      laMatrixInput("la-b", "矩阵 B", [
        [2, 0],
        [1, 3],
      ]) +
      "</div>" +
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
      op = $("#la-operation").value,
      usesB = ["multiply", "reverse", "add", "subtract"].includes(op),
      B = usesB ? laRead("la-b") : A;
    $("#la-matrix-b-tools").hidden = !usesB;
    $("#la-b").disabled = !usesB;
    $("#la-k").closest(".field").hidden = op !== "scale";
    $("#la-k").disabled = op !== "scale";
    laFormula = {
      multiply: "(AB)ᵢⱼ = Σ aᵢₖbₖⱼ",
      reverse: "(BA)ᵢⱼ = Σ bᵢₖaₖⱼ",
      add: "(A+B)ᵢⱼ = aᵢⱼ+bᵢⱼ",
      subtract: "(A−B)ᵢⱼ = aᵢⱼ−bᵢⱼ",
      transpose: "(Aᵀ)ᵢⱼ = aⱼᵢ",
      scale: "(kA)ᵢⱼ = k·aᵢⱼ",
      power: "(A²)ᵢⱼ = Σ aᵢₖaₖⱼ",
    }[op];
    let R;
    if (op === "multiply") R = LA.multiply(A, B);
    if (op === "reverse") R = LA.multiply(B, A);
    if (op === "add") R = LA.add(A, B);
    if (op === "subtract") R = LA.add(A, LA.scale(B, -1));
    if (op === "transpose") R = LA.transpose(A);
    if (op === "scale") R = LA.scale(A, num("la-k"));
    if (op === "power") R = LA.multiply(A, A);
    const product = ["multiply", "reverse", "power"].includes(op);
    const selectedCell = [
      Math.min(+$("#la-product-row").value, R.length - 1),
      Math.min(+$("#la-product-column").value, R[0].length - 1),
    ];
    $("#la-product-row").value = selectedCell[0];
    $("#la-product-column").value = selectedCell[1];
    const [i, j] = selectedCell,
      left = op === "reverse" ? B : A,
      right = op === "reverse" ? A : op === "power" ? A : B;
    const calculation = product
      ? left[i]
          .map((v, k) => `(${fmt(v)}) × (${fmt(right[k][j])})`)
          .join(" + ") + ` = ${fmt(R[i][j], 6)}`
      : op === "transpose"
        ? `原第 ${j + 1} 行、第 ${i + 1} 列的 ${fmt(A[j][i])}，变成新第 ${i + 1} 行、第 ${j + 1} 列。`
        : op === "scale"
          ? `${fmt(num("la-k"))} × (${fmt(A[i][j])}) = ${fmt(R[i][j])}`
          : `(${fmt(A[i][j])}) ${op === "add" ? "+" : "−"} (${fmt(B[i][j])}) = ${fmt(R[i][j])}`;
    const explanation = product
      ? `<div class="la-product-explanation"><strong>第 ${i + 1} 行 × 第 ${j + 1} 列</strong><p>${left[i].map((v, k) => `(${fmt(v)}) × (${fmt(right[k][j])})`).join(" + ")} = ${fmt(R[i][j], 6)}</p><small>点击结果中的其他元素，查看对应的行和列。</small></div>`
      : `<p class="la-product-explanation">${calculation}</p>`;
    const width = $("#plot").clientWidth < 480 ? 400 : 620,
      cell = width === 400 ? (product && R.length >= 4 ? 50 : 58) : 64,
      resultY = product ? 260 : 80;
    const d = trigDrawing(width, resultY + R.length * cell + 30);
    const fitText = (value, available, base = 18) => {
      const units = Array.from(String(value)).reduce(
          (sum, character) => sum + (character.charCodeAt(0) > 255 ? 1 : 0.62),
          0,
        ),
        size = Math.max(12, Math.min(base, available / Math.max(1, units)));
      return `font-size="${size.toFixed(2)}"${units * size > available ? ` textLength="${available}" lengthAdjust="spacingAndGlyphs"` : ""}`;
    };
    if (product) {
      const leftName = op === "reverse" ? "B" : "A",
        rightName = op === "multiply" ? "B" : "A",
        productName = op === "power" ? "A²" : leftName + rightName,
        firstX = width === 400 ? 94 : 112,
        slot = (width - firstX - 18) / left[i].length,
        factors = left[i].map((value, k) => value * right[k][j]);
      d.text(
        18,
        24,
        `${productName}：第 ${i + 1} 行 × 第 ${j + 1} 列`,
        "#4d3a65",
        18,
      );
      const strip = (role, label, values, y, color, fill) => {
        const cells = values
          .map((value, k) => {
            const x = firstX + (k + 0.5) * slot,
              full = fmt(value, 6),
              shown = full.length > 9 ? value.toExponential(2) : full;
            return `<g data-product-term="${k}"><title>${esc(label)}的第 ${k + 1} 项：${esc(String(value))}</title><rect x="${x - slot / 2 + 6}" y="${y - 21}" width="${slot - 12}" height="31" rx="5" fill="${fill}"/><text x="${x}" y="${y}" text-anchor="middle" fill="${color}" ${fitText(shown, slot - 18)} data-product-value="${value}">${esc(shown)}</text></g>`;
          })
          .join("");
        d.raw(
          `<g data-product-source="${role}" aria-label="${esc(label)}"><text x="18" y="${y}" font-size="16" fill="${color}">${esc(label)}</text>${cells}</g>`,
        );
      };
      strip(
        "left",
        `${leftName} 第${i + 1}行`,
        left[i],
        56,
        "#7151b1",
        "#eee7fa",
      );
      strip(
        "right",
        `${rightName} 第${j + 1}列`,
        right.map((row) => row[j]),
        102,
        "#a96922",
        "#fff0dc",
      );
      strip("products", "逐项乘积", factors, 148, "#375b54", "#e7f3ed");
      left[i].forEach((_, k) => {
        const x = firstX + (k + 0.5) * slot;
        d.text(x, 79, "×", "#7c7485", 16, "middle");
        d.text(x, 125, "=", "#7c7485", 16, "middle");
        if (k < left[i].length - 1)
          d.text(firstX + (k + 1) * slot, 148, "+", "#375b54", 16, "middle");
      });
      const total = `相加得到 ${productName} 的第 (${i + 1},${j + 1}) 项 = ${fmt(R[i][j], 6)}`;
      d.raw(
        `<rect x="16" y="166" width="${width - 32}" height="32" rx="7" fill="#f4f1fa"/><text x="${width / 2}" y="187" text-anchor="middle" fill="#594075" ${fitText(total, width - 48, 17)}>${esc(total)}</text>`,
      );
    }
    let resultDrawing = LABasicTeaching.matrixSVG(R, {
      x: Math.max(40, (width - R[0].length * cell) / 2),
      y: resultY,
      cell,
      label: "点一个结果格，追踪它的来源",
      selected: selectedCell,
      kind: "matrix-result",
    });
    if (product)
      resultDrawing = resultDrawing.replace(
        /<g class="lb-svg-cell\b[\s\S]*?<\/g>/g,
        (group) =>
          group.replace(
            /font-size="(\d+)"(?=>)([\s\S]*?)<\/text>/,
            (match, base, content) =>
              `${fitText(content.slice(1), cell - 12, +base)}${content}</text>`,
          ),
      );
    d.raw(resultDrawing);
    d.finish();
    laResult(
      (product
        ? laHTMLMatrix(left, op === "reverse" ? "B：取这一行" : "A：取这一行", {
            row: i,
          }) +
          laHTMLMatrix(
            right,
            op === "reverse" || op === "power" ? "A：取这一列" : "B：取这一列",
            { column: j },
          )
        : laHTMLMatrix(A, "A") + (usesB ? laHTMLMatrix(B, "B") : "")) +
        laHTMLMatrix(
          R,
          "结果",
          product ? { cell: selectedCell, selectable: true } : {},
        ) +
        explanation,
      `${R.length} × ${R[0].length} 矩阵`,
      `当前第 ${i + 1} 行、第 ${j + 1} 列：${calculation}`,
      R[0].map((_, j) => "第" + (j + 1) + "列"),
      R,
    );
  });
  const choose = (event) => {
    const cell = event.target.closest(
      '[data-product-cell],[data-lb-kind="matrix-result"]',
    );
    if (
      !cell ||
      (event.type === "keydown" && !["Enter", " "].includes(event.key))
    )
      return;
    event.preventDefault();
    const selectedCell = (cell.dataset.productCell || cell.dataset.lbCell)
      .split(",")
      .map(Number);
    $("#la-product-row").value = selectedCell[0];
    $("#la-product-column").value = selectedCell[1];
    update();
    $("#la-result")
      .querySelector(`[data-product-cell="${selectedCell.join(",")}"]`)
      ?.focus({ preventScroll: true });
  };
  $("#la-result").addEventListener("click", choose);
  $("#la-result").addEventListener("keydown", choose);
  $("#plot").addEventListener("click", choose);
  $("#plot").addEventListener("keydown", choose);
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
      select("la-stage", "现在做哪一步", [
        ["0", "原图：两个单位方向"],
        ["1", "做 A：看第一步的像"],
        ["2", "再做 B：得到 BA"],
      ]) +
      '<div id="la-transform-b-tools">' +
      laMatrixInput("la-b", "第二个变换 B", [
        [1, 0],
        [0, 2],
      ]) +
      "</div>",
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
      stage = num("la-stage"),
      kind = $("#la-transform").value,
      A = LABasicTeaching.transformMatrix(kind, t),
      B = laRead("la-b");
    laTwo(B);
    $("#la-amount").closest(".field").hidden = stage === 0;
    $("#la-amount").disabled = stage === 0;
    $("#la-transform-b-tools").hidden = stage < 2;
    $("#la-b").disabled = stage < 2;
    $("#la-amount").ariaLabel = {
      shear: "剪切量：每升高1，横向移动多少",
      rotation: "旋转角 θ（弧度）",
      reflection: "反射轴与横轴夹角（弧度）",
      collapse: "投影斜率参数",
    }[kind];
    $("#la-amount")
      .closest(".field")
      .querySelector(".field-top > span").textContent =
      $("#la-amount").ariaLabel;
    const R = LA.multiply(B, A),
      apply = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1]),
      square = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
        [0, 0],
      ];
    const current = stage === 0 ? LA.eye(2) : stage === 1 ? A : R,
      previous = stage < 2 ? LA.eye(2) : A;
    laPlot(
      (f) => {
        for (let k = -3; k <= 3; k++) {
          f.line(
            apply(current, [-3, k]),
            apply(current, [3, k]),
            "#e6ddf1",
            "",
            1,
          );
          f.line(
            apply(current, [k, -3]),
            apply(current, [k, 3]),
            "#e6ddf1",
            "",
            1,
          );
        }
        f.path(
          square.map((v) => apply(previous, v)),
          "#8993a4",
          2,
          "4 4",
        );
        f.path(
          square.map((v) => apply(current, v)),
          purple,
          3,
          "",
          "#eee8fa",
        );
        for (const [j, color] of [
          [0, purple],
          [1, orange],
        ]) {
          const v = current.map((row) => row[j]);
          f.line([0, 0], v, color, "", 4);
          f.point(
            ...v,
            color,
            false,
            (stage === 0 ? "e" : stage === 1 ? "Ae" : "BAe") + (j + 1),
          );
        }
        f.point(...apply(current, [1, 1]), teal, false, "(1,1)的当前像");
      },
      Math.max(
        4,
        ...square
          .flatMap((v) => [...apply(A, v), ...apply(R, v)])
          .map((v) => Math.abs(v) + 1),
      ),
    );
    $("#plot-caption").textContent =
      "灰色虚线保留上一步；紫、橙箭头分别跟踪两个单位方向。";
    const coord = (v) => `(${v.map((x) => fmt(x)).join(", ")})`;
    laFormula = ["x ↦ x（原图）", "x ↦ Ax", "x ↦ Ax ↦ BAx"][stage];
    laResult(
      (stage === 2
        ? laHTMLMatrix(A, "先做的 A") + laHTMLMatrix(B, "后做的 B")
        : "") +
        laHTMLMatrix(
          current,
          ["当前：单位矩阵 I", "当前：A", "当前：BA"][stage],
        ),
      `det(${["I", "A", "BA"][stage]})=${fmt(LA.det(current))}`,
      stage === 0
        ? "从 e₁=(1,0)、e₂=(0,1) 和单位正方形开始，下一步观察 A 的两列。"
        : stage === 1
          ? `A 的两列就是 Ae₁=${coord(A.map((r) => r[0]))}、Ae₂=${coord(A.map((r) => r[1]))}；(1,1)变为${coord(apply(A, [1, 1]))}。`
          : `先 A：${coord(apply(A, [1, 1]))}；再 B：${coord(apply(R, [1, 1]))}。后做的 B 写在左边，乘积是 BA。`,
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
    select("la-inverse-mode", "观察什么", [
      ["cramer", "克拉默法则：替换一列"],
      ["undo", "逆矩阵：还原一个向量"],
    ]) +
      range("la-cramer-col", "求哪个未知数：替换第几列", 1, 1, 2, 1) +
      range(
        "la-inverse-stage",
        "还原过程：0 看 b，1 乘 A⁻¹，2 再乘 A",
        0,
        0,
        2,
        1,
      ) +
      '<details class="la-teach-settings"><summary>编辑 A 和 b</summary>' +
      laMatrixInput("la-a", "系数方阵 A", [
        [2, 1],
        [1, 3],
      ]) +
      laMatrixInput("la-b", "右端列向量 b", [[1], [2]]) +
      "</details>",
    "选择一个未知数，看 b 替换矩阵中的哪一列，以及两个行列式怎样给出它的值。",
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
    const column = $("#la-cramer-col"),
      stage = $("#la-inverse-stage"),
      mode = $("#la-inverse-mode").value;
    column.max = A.length;
    column
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = A.length;
    column.closest(".field").hidden = mode !== "cramer";
    stage.closest(".field").hidden = mode !== "undo";
    column.disabled = mode !== "cramer";
    stage.disabled = mode !== "undo";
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
    const j = +column.value - 1,
      step = +stage.value;
    if (mode === "cramer") {
      const M = A.map((row, i) =>
        row.map((value, k) => (k === j ? b[i][0] : value)),
      );
      const compact = $("#plot").clientWidth < 480,
        secondY = compact ? A.length * 46 + 82 : 0,
        bottom = secondY + A.length * 46,
        d = trigDrawing(compact ? 320 : 620, bottom + 150),
        cell = 48;
      for (const [matrix, left, offsetY, label, color] of [
        [A, 34, 0, "原矩阵 A", orange],
        [M, compact ? 34 : 340, secondY, `第 ${j + 1} 列换成 b`, teal],
      ]) {
        d.text(left, offsetY + 30, label, color, 18);
        matrix.forEach((row, r) =>
          row.forEach((value, c) => {
            d.raw(
              `<rect x="${left + c * cell}" y="${offsetY + 52 + r * 46}" width="43" height="40" rx="5" fill="${c === j ? (matrix === A ? "#fff0df" : "#dff3ec") : "#f6f5fa"}"${c === j ? ` stroke="${color}" stroke-width="2"` : ""}/>`,
            );
            d.text(
              left + c * cell + 21.5,
              offsetY + 79 + r * 46,
              fmt(value, 4),
              "#31334d",
              17,
              "middle",
            );
          }),
        );
      }
      d.text(
        34,
        87 + bottom,
        `det(A)=${fmt(det)}  det(A${j + 1})=${fmt(rows[j][1])}`,
        purple,
        compact ? 16 : 18,
      );
      d.text(
        34,
        119 + bottom,
        `x${j + 1} = ${fmt(rows[j][1])} / ${fmt(det)} = ${fmt(x[j][0])}`,
        teal,
        20,
      );
      d.finish();
      $("#plot-caption").textContent =
        `橙色：原来的第 ${j + 1} 列 · 青色：替入的列向量 b。其他列保持原样。`;
    } else {
      if (A.length === 2) {
        const original = b.map((row) => row[0]),
          solved = x.map((row) => row[0]);
        laPlot(
          (f) => {
            f.line([0, 0], original, teal, step === 1 ? "5 4" : "", 3);
            f.point(
              ...original,
              teal,
              step === 1,
              step === 2 ? "Ax = b（回到起点）" : "b",
            );
            if (step >= 1) {
              f.line([0, 0], solved, purple, step === 2 ? "5 4" : "", 3);
              f.point(...solved, purple, step === 2, "x = A⁻¹b");
              f.line(original, solved, orange, "4 4", 1.5);
            }
          },
          Math.max(3, ...[...original, ...solved].map((v) => Math.abs(v) + 1)),
        );
      } else
        laMatrices([
          {
            A: step === 1 ? x : b,
            label: ["起点：向量 b", "乘 A⁻¹ 后：x", "再乘 A 后：回到 b"][step],
          },
        ]);
      $("#plot-caption").textContent = [
        "从给定的向量 b 出发。",
        "乘以逆矩阵，把 b 还原为 x。",
        "再乘 A，得到原来的 b：A(A⁻¹b)=b。",
      ][step];
    }
    laResult(
      `<p class="la-live-explanation">${mode === "cramer" ? `第 ${j + 1} 列对应 x${j + 1}。替换后行列式为 ${fmt(rows[j][1])}，除以原行列式 ${fmt(det)}，得到 x${j + 1}=${fmt(x[j][0])}。` : ["观察 b 的位置，下一步用 A⁻¹ 找到它的原像。", "此时的 x 满足 Ax=b。", "逆变换与原变换相继作用，回到起始向量。"][step]}</p>` +
        '<details class="la-disclosure"><summary>查看完整解、逆矩阵与伴随矩阵</summary><div class="la-disclosure-content">' +
        laHTMLMatrix(x, "解 x") +
        laHTMLMatrix(inv, "逆矩阵 A⁻¹") +
        laHTMLMatrix(C, "伴随矩阵 adj(A)") +
        laHTMLMatrix(LA.multiply(A, inv), "AA⁻¹") +
        "</div></details>",
      mode === "cramer"
        ? `x${j + 1}=${fmt(x[j][0])}`
        : ["给定 b", "A⁻¹b = x", "Ax = b"][step],
      mode === "cramer"
        ? `把第${j + 1}列换成b，行列式${fmt(rows[j][1])}除以原行列式${fmt(det)}，得到x${j + 1}=${fmt(x[j][0])}。`
        : `b=(${b.map((row) => fmt(row[0])).join(",")})，A⁻¹b=(${x.map((row) => fmt(row[0])).join(",")})；${step === 0 ? "下一步乘A⁻¹求原像。" : step === 1 ? "再乘A，就会回到原来的b。" : "已重新得到b，逆变换抵消原变换。"}`,
      ["未知数", "替换列行列式", "克拉默解", "逆矩阵解"],
      rows,
    );
  });
}
function laBlocks() {
  laSetup(
    range("la-split", "分界放在第几项之后", 1, 1, 2, 1) +
      '<details class="la-teach-settings"><summary>编辑矩阵 A 和 B</summary>' +
      laMatrixInput("la-a", "矩阵 A", [
        [1, 2, 3],
        [4, 5, 6],
      ]) +
      laMatrixInput("la-b", "矩阵 B", [
        [1, 2],
        [2, 1],
        [1, 1],
      ]) +
      "</details>" +
      '<input id="la-block-row" type="hidden" value="0"><input id="la-block-column" type="hidden" value="0">',
    "移动分界线，再点一个结果元素：两块各算一部分，相加仍是同一个乘积。",
    "AB = A左 B上 + A右 B下",
    [],
  );
  const update = laBind(() => {
    const A = laRead("la-a"),
      B = laRead("la-b");
    if (A[0].length !== B.length || B.length < 2)
      throw Error("A 的列数需等于 B 的行数，公共维度至少为 2。");
    const slider = $("#la-split");
    slider.max = B.length - 1;
    slider
      .closest(".field")
      .querySelector(".range-ends span:last-child").textContent = slider.max;
    const split = +slider.value,
      row = Math.max(0, Math.min(A.length - 1, +$("#la-block-row").value)),
      column = Math.max(
        0,
        Math.min(B[0].length - 1, +$("#la-block-column").value),
      ),
      calculation = LABasicTeaching.blockProduct(A, B, split, row, column),
      narrow = $("#plot").clientWidth < 540,
      width = narrow ? 400 : 760,
      cell = narrow ? 48 : 52,
      firstX = narrow ? (width - A[0].length * cell) / 2 : 55,
      secondX = narrow ? (width - B[0].length * cell) / 2 : 435,
      secondY = narrow ? 160 + A.length * cell : 80,
      resultY = Math.max(80 + A.length * cell, secondY + B.length * cell) + 105,
      resultX = (width - B[0].length * cell) / 2,
      d = trigDrawing(width, resultY + A.length * cell + 45);
    $("#la-block-row").value = row;
    $("#la-block-column").value = column;
    d.raw(
      LABasicTeaching.matrixSVG(A, {
        x: firstX,
        y: 80,
        cell,
        label: "A（" + A.length + " × " + A[0].length + "）",
        splitColumns: split,
        rowFocus: row,
      }),
    );
    d.raw(
      LABasicTeaching.matrixSVG(B, {
        x: secondX,
        y: secondY,
        cell,
        label: "B（" + B.length + " × " + B[0].length + "）",
        splitRows: split,
        columnFocus: column,
      }),
    );
    d.raw(
      LABasicTeaching.matrixSVG(calculation.result, {
        x: resultX,
        y: resultY,
        cell,
        label: "AB：点一个结果元素",
        selected: [row, column],
        kind: "block-result",
      }),
    );
    d.finish();
    const termText = (terms) =>
        terms
          .map((term) => "(" + fmt(term.left) + ") × (" + fmt(term.right) + ")")
          .join(" + "),
      firstDimensions =
        A.length + "×" + split + " · " + split + "×" + B[0].length,
      secondDimensions =
        A.length +
        "×" +
        (B.length - split) +
        " · " +
        (B.length - split) +
        "×" +
        B[0].length;
    laResult(
      '<div class="lb-block-note"><span class="lb-part-a">紫块：A左 × B上（' +
        firstDimensions +
        '）</span><span class="lb-part-b">橙块：A右 × B下（' +
        secondDimensions +
        '）</span></div><div class="lb-block-calculation"><strong>结果第 ' +
        (row + 1) +
        " 行、第 " +
        (column + 1) +
        ' 列，来自 A 的这一行与 B 的这一列</strong><div class="lb-equation"><span class="lb-part-a">' +
        termText(calculation.firstTerms) +
        '</span> + <span class="lb-part-b">' +
        termText(calculation.secondTerms) +
        '</span></div><div class="lb-equation"><span class="lb-part-a">' +
        fmt(calculation.firstValue) +
        '</span> + <span class="lb-part-b">' +
        fmt(calculation.secondValue) +
        "</span> = <strong>" +
        fmt(calculation.result[row][column]) +
        '</strong></div></div><p class="lb-result-hint">再移动分界线：两部分的贡献重新分配，完整乘积保持不变。</p>',
      "第 " +
        (row + 1) +
        " 行、第 " +
        (column + 1) +
        " 列 = " +
        fmt(calculation.result[row][column]),
      `当前结果第${row + 1}行、第${column + 1}列：紫块贡献${fmt(calculation.firstValue)}，橙块贡献${fmt(calculation.secondValue)}，相加仍为${fmt(calculation.result[row][column])}。移动分界会改变分配到每块的项，但不会遗漏或重复任何乘积项。`,
      calculation.result[0].map((_, j) => "第" + (j + 1) + "列"),
      calculation.result,
    );
  });
  const choose = (event) => {
    const target = event.target.closest('[data-lb-kind="block-result"]');
    if (
      !target ||
      (event.type === "keydown" && !["Enter", " "].includes(event.key))
    )
      return;
    event.preventDefault();
    const [row, column] = target.dataset.lbCell.split(",").map(Number);
    $("#la-block-row").value = row;
    $("#la-block-column").value = column;
    update();
    $("#plot")
      .querySelector(
        '[data-lb-kind="block-result"][data-lb-cell="' +
          row +
          "," +
          column +
          '"]',
      )
      ?.focus({ preventScroll: true });
  };
  $("#plot").addEventListener("click", choose);
  $("#plot").addEventListener("keydown", choose);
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
    ]) +
      range("la-step", "行变换步骤", 0, 0, 1, 1) +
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
    for (const button of $$("[data-step]"))
      button.disabled = ["first", "previous"].includes(button.dataset.step)
        ? index === 0
        : index === r.steps.length - 1;
    for (const button of $$("[data-step]"))
      if (button.dataset.step === "next")
        button.textContent =
          index < r.steps.length - 1
            ? "下一步：" + r.steps[index + 1].label
            : "已得到行最简形";
    const changed =
      index === 0
        ? []
        : step.matrix.flatMap((row, i) =>
            row.flatMap((value, j) =>
              value !== r.steps[index - 1].matrix[i][j] ? [[i, j]] : [],
            ),
          );
    const previous = index ? r.steps[index - 1].matrix : null;
    const disappeared = previous
      ? changed.filter(
          ([i, j]) => previous[i][j] !== 0 && step.matrix[i][j] === 0,
        )
      : [];
    const arithmetic = disappeared
      .slice(0, 2)
      .map(
        ([i, j]) =>
          `第${i + 1}行第${j + 1}列：${step.elementary[i]
            .map((factor, k) =>
              factor ? `(${fmt(factor)})×(${fmt(previous[k][j])})` : "",
            )
            .filter(Boolean)
            .join(" + ")} = 0`,
      )
      .join("；");
    laMatrices(
      previous
        ? [
            { A: previous, label: "操作前", highlight: changed },
            { A: step.matrix, label: step.label, highlight: changed },
          ]
        : [{ A: step.matrix, label: step.label, highlight: [] }],
    );
    $("#plot-caption").textContent = index
      ? "青色边框标出这一步改变的元素。"
      : "先看初始矩阵，再点击下一步。";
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
      `<details class="la-disclosure"><summary>这一步对应哪个初等矩阵</summary><div class="la-disclosure-content">${operation}</div></details>` +
        `<details class="la-disclosure"><summary>为什么矩阵的秩是 ${r.rank}</summary><div class="la-disclosure-content">${evidence}</div></details>` +
        `<details class="la-disclosure"><summary>跳到指定步骤</summary><ol class="la-operation-list" aria-label="全部消元步骤">${r.steps.map((s, i) => `<li><button type="button" data-jump-step="${i}"${i === index ? ' aria-current="step"' : ""}>${i + 1}. ${esc(s.label)}</button></li>`).join("")}</ol></details>`,
      `rank(A)=${r.rank}`,
      index === 0
        ? `先从原矩阵开始。下一步 ${r.steps[1]?.label || "无需行变换"}；依次消去同列的其余数。`
        : `${step.label}。${arithmetic || (step.label.includes("交换") ? "把选作主元的行移到当前消元位置，矩阵的秩保持不变。" : "把主元化为1，为继续消去该列的其他元素做准备。")} ${index === r.steps.length - 1 ? `最后有${r.pivots.length}个主元，位于第${r.pivots.map((j) => j + 1).join("、")}列，所以秩为${r.rank}。` : ""}`,
      step.matrix[0].map((_, j) => "第" + (j + 1) + "列"),
      step.matrix,
    );
  });
  for (const button of $$("[data-step]"))
    button.addEventListener("click", () => {
      const slider = $("#la-step"),
        action = button.dataset.step;
      slider.value =
        action === "first"
          ? 0
          : action === "last"
            ? slider.max
            : +slider.value + (action === "next" ? 1 : -1);
      update();
    });
  $("#la-result").addEventListener("click", (event) => {
    const button = event.target.closest("[data-jump-step]");
    if (!button) return;
    $("#la-step").value = button.dataset.jumpStep;
    update();
    $("#la-result")
      .querySelector(`[data-jump-step="${button.dataset.jumpStep}"]`)
      ?.focus({ preventScroll: true });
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
    const extent = Math.max(
      4,
      ...(sol.particular || []).map((x) => Math.abs(x) + 2),
      ...A.flatMap((row, i) =>
        row
          .filter((x) => x !== 0)
          .map((x) => Math.min(100, Math.abs(b[i][0] / x) + 1)),
      ),
    );
    const reduced = sol.rref.map((row) =>
      LABasicTeaching.equation(row.slice(0, -1), row.at(-1)),
    );
    const reason =
      sol.kind === "none"
        ? "消元后出现 0 = 1：同一组未知数无法同时满足这些条件。"
        : sol.kind === "infinite"
          ? `独立条件只有${sol.rank}个，${A[0].length - sol.rank}个未知数可自由变化。${reduced.filter((x) => x !== "0 = 0").join("；")}。${reduced.includes("0 = 0") ? "重复条件化为0=0。" : ""}`
          : `每个未知数都被确定：${sol.particular.map((x, i) => `${["x", "y", "z", "u", "v"][i]}=${fmt(x)}`).join("，")}，所以只有一个公共交点。`;
    if (A[0].length === 2)
      laPlot((f, d) => {
        A.forEach((r, i) => {
          const c = [purple, orange, teal, "#b65d85", "#497bad"][i];
          if (r[1] !== 0)
            f.line(
              [-extent, (b[i][0] + extent * r[0]) / r[1]],
              [extent, (b[i][0] - extent * r[0]) / r[1]],
              c,
              i % 2 ? "7 4" : "",
              i === 0 ? 5 : 3,
            );
          else if (r[0] !== 0)
            f.line(
              [b[i][0] / r[0], -extent],
              [b[i][0] / r[0], extent],
              c,
              i % 2 ? "7 4" : "",
              3,
            );
          d.text(76, 53 + i * 23, LABasicTeaching.equation(r, b[i][0]), c, 16);
        });
        if (sol.kind === "unique")
          f.point(...sol.particular, teal, false, "解");
      }, extent);
    else laMatrices([{ A: sol.rref, label: "增广矩阵行最简形" }]);
    laResult(
      `<div class="lb-equations">${A.map((row, i) => `<p>${esc(LABasicTeaching.equation(row, b[i][0]))}</p>`).join("")}</div><p class="la-live-explanation">${reason}</p>` +
        laHTMLMatrix(sol.rref, "[A|b] 行最简形") +
        (sol.particular
          ? laHTMLMatrix(
              sol.particular.map((x) => [x]),
              "一个特解",
            )
          : ""),
      { unique: "唯一解", infinite: "无穷多解", none: "无解" }[sol.kind],
      `${reason} rank(A)=${sol.rank}，rank([A|b])=${sol.augRank}。`,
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
    const target = [1, 2],
      targetSolution = LA.solve(A, target),
      reachable = targetSolution.kind !== "none",
      distance = Math.hypot(...sum.map((v, i) => v - target[i]));
    laPlot(
      (f) => {
        f.line([0, 0], u, "#b6a8ce", "4 4", 2);
        f.line([0, 0], v, "#d6ba96", "4 4", 2);
        f.line([0, 0], p, purple, "", 4);
        f.line([0, 0], q, orange, "", 4);
        f.line(p, sum, orange, "4 4");
        f.line(q, sum, purple, "4 4");
        f.line([0, 0], sum, teal, "", 4);
        f.point(...sum, teal, false, "合向量");
        f.point(...target, "#278858", true, "目标 (1,2)");
        f.line(sum, target, "#278858", "3 4", 1.5);
        f.point(
          ...p,
          purple,
          false,
          `c₁a₁=(${p.map((x) => fmt(x)).join(",")})`,
        );
        f.point(
          ...q,
          orange,
          false,
          `c₂a₂=(${q.map((x) => fmt(x)).join(",")})`,
        );
      },
      Math.max(5, ...A.flat().map((x) => 7 * Math.abs(x))),
    );
    laResult(
      laHTMLMatrix(A, "两个列向量") +
        laHTMLMatrix(
          sum.map((x) => [x]),
          "合向量",
        ),
      `张成空间维数 = ${r}`,
      `${fmt(num("la-u"))}a₁ + ${fmt(num("la-v"))}a₂ = (${sum.map((x) => fmt(x)).join(", ")})。${distance < 1e-9 ? "已到达目标(1,2)。" : `与目标相差 (${sum.map((x, i) => fmt(target[i] - x)).join(", ")})。`} ${reachable ? `这组方向能表示目标，一组目标系数是 c₁=${fmt(targetSolution.particular[0])}、c₂=${fmt(targetSolution.particular[1])}。` : "目标不在这组方向张成的空间内，怎样调整系数都无法到达。"} 当前张成空间维数${r}。`,
      ["坐标", "合向量"],
      sum.map((v, i) => [i + 1, v]),
    );
  });
}
function laComposeSolution(particular, basis, parameters) {
  return particular.map((value, i) =>
    basis.reduce((sum, vector, j) => sum + parameters[j] * vector[i], value),
  );
}
function laNullspace() {
  laSetup(
    select("la-solution-example", "从一个例子开始", [
      ["line", "x + y = 2：一条解直线"],
      ["homogeneous", "x + y = 0：过原点的解直线"],
      ["two-free", "三个未知数、两个自由参数"],
      ["unique", "两个方程交于一个点"],
    ]) +
      `<div class="la-free-parameters">${Array.from({ length: 5 }, (_, i) => range(i === 0 ? "la-free" : `la-free-${i + 1}`, `自由参数 t${["₁", "₂", "₃", "₄", "₅"][i]}`, i === 0 ? 1 : 0, -3, 3, 0.1)).join("")}</div>` +
      '<details class="la-teach-settings"><summary>编辑方程组 A 和 b</summary>' +
      laMatrixInput("la-a", "系数矩阵 A", [[1, 1]]) +
      laMatrixInput("la-b", "右端列向量 b", [[2]]) +
      "</details>",
    "拖动自由参数：解沿着整条直线移动，代回方程的结果始终相同。再把右端改成 0，比较两条解直线。",
    "x = xₚ + t₁v₁ + … + tₖvₖ",
    [
      "编辑系数矩阵和右端列向量。",
      "查看特解与基础解系。",
      "分别调整每个自由参数，核对新解仍满足 Ax=b。",
    ],
  );
  $("#la-solution-example").addEventListener("change", () => {
    const kind = $("#la-solution-example").value;
    const [A, b] =
      kind === "two-free"
        ? [
            [
              [1, 2, -1],
              [2, 4, -2],
            ],
            [[1], [2]],
          ]
        : kind === "unique"
          ? [
              [
                [1, 1],
                [1, -1],
              ],
              [[2], [0]],
            ]
          : [[[1, 1]], [[kind === "homogeneous" ? 0 : 2]]];
    laWrite("la-a", A);
    laWrite("la-b", b);
  });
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
    parameterInputs.forEach((input, i) => {
      input.closest(".field").hidden = i >= count;
      input.disabled = i >= count;
    });
    if (s.kind === "none") {
      $("#plot-caption").textContent =
        "增广矩阵中出现0=1，这组条件不能同时满足。";
      laMatrices([{ A: s.rref, label: "不相容的增广矩阵" }]);
      laResult(
        laHTMLMatrix(s.rref),
        "无解",
        `系数秩 ${s.rank}，增广秩 ${s.augRank}`,
      );
      return;
    }
    const parameters = parameterInputs
        .slice(0, count)
        .map((input) => +input.value),
      x = laComposeSolution(s.particular, s.basis, parameters),
      ax = LA.multiply(
        A,
        x.map((v) => [v]),
      );
    if (x.length === 2) {
      const extent = Math.max(
        6,
        ...s.particular.map((v) => Math.abs(v) + 2),
        ...x.map((v) => Math.abs(v) + 1),
      );
      laPlot((f, d) => {
        if (count === 1) {
          const direction = s.basis[0];
          f.line(
            s.particular.map((v, i) => v - 30 * direction[i]),
            s.particular.map((v, i) => v + 30 * direction[i]),
            teal,
            "",
            3,
          );
          f.line(s.particular, x, orange, "", 5);
        }
        if (count === 2) {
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
            "#eff8f5",
          );
          d.text(85, 62, "整个平面都是解", teal, 18);
        }
        f.point(...s.particular, teal, true, "特解 xₚ");
        f.point(...x, purple, false, `当前解 (${fmt(x[0])}, ${fmt(x[1])})`);
        f.label(extent * 0.92, -0.35, "x", "#526273", 16);
        f.label(0.3, extent * 0.9, "y", "#526273", 16);
      }, extent);
      $("#plot-caption").textContent =
        count === 1
          ? "青色：全部解 · 空心点：一个特解 · 紫色点：当前参数给出的解"
          : count === 0
            ? "两个条件共同确定这个唯一的解。"
            : "两个参数分别沿两个独立方向移动。";
    } else {
      laMatrices([{ A: x.map((v) => [v]), label: "当前解的各个分量" }]);
      $("#plot-caption").textContent =
        "分别改变自由参数，下面每一行都会代回原方程核对。";
    }
    const substitutions = A.map(
      (row, i) =>
        `<span>${row.map((a, j) => `(${fmt(a)})×(${fmt(x[j])})`).join(" + ")} = ${fmt(ax[i][0])} = b${i + 1}</span>`,
    ).join("");
    laResult(
      `<div class="la-substitution" aria-label="代回原方程">${substitutions}</div>` +
        `<p class="la-parameter-formula">x = xₚ${parameters.map((value, i) => ` + (${fmt(value)})v${["₁", "₂", "₃", "₄", "₅"][i]}`).join("")}</p>` +
        '<details class="la-disclosure"><summary>特解和基础解系怎样组成这个解</summary><div class="la-disclosure-content">' +
        laHTMLMatrix(
          s.particular.map((v) => [v]),
          "特解 xₚ",
        ) +
        s.basis
          .map((v, i) =>
            laHTMLMatrix(
              v.map((x) => [x]),
              "基础解系 v" + (i + 1),
            ),
          )
          .join("") +
        "</div></details>",
      `${s.basis.length} 个自由参数`,
      `当前解 (${x.map((value) => fmt(value)).join(", ")})；代回后 Ax=(${ax.map((row) => fmt(row[0])).join(", ")})，与 b=(${b.map((row) => fmt(row[0])).join(", ")}) 相同。${count ? `${count}个自由参数改变解的位置，方程右端保持不变。` : "没有自由参数，这是唯一解。"}`,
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
    const columns = A[0].map((_, j) => A.map((row) => row[j]));
    const redundancies = columns.flatMap((column, j) => {
      if (r.pivots.includes(j)) return [];
      if (!r.rank) return [`a${j + 1} 是零向量，不增加方向`];
      const combination = LA.solve(basis, column).particular;
      return [
        `a${j + 1} = ${combination.map((coefficient, k) => `(${fmt(coefficient)})a${r.pivots[k] + 1}`).join(" + ")}`,
      ];
    });
    if (A.length === 2 || A.length === 3) {
      const project = (vector) =>
          A.length === 2
            ? vector
            : [vector[0] - 0.55 * vector[1], vector[2] + 0.4 * vector[1]],
        target = v.map((row) => row[0]),
        dots = columns.map(project),
        shownTarget = project(target),
        extent = Math.max(
          4,
          ...[...dots.flat(), ...shownTarget].map((x) => Math.abs(x) + 1),
        );
      laPlot((f) => {
        if (r.rank === 1) {
          const q = project(basis.map((row) => row[0]));
          f.line(
            q.map((x) => -4 * x),
            q.map((x) => 4 * x),
            "#b3cbbc",
            "5 4",
            2,
          );
        }
        if (r.rank === 2) {
          const p = project(basis.map((row) => row[0])),
            q = project(basis.map((row) => row[1]));
          const corner = (a, b) => p.map((x, i) => 3 * a * x + 3 * b * q[i]);
          f.path(
            [
              corner(-1, -1),
              corner(1, -1),
              corner(1, 1),
              corner(-1, 1),
              corner(-1, -1),
            ],
            "#a9c8b5",
            1,
            "",
            "#eff7f1",
          );
        }
        if (A.length === 3)
          for (let j = 0; j < 3; j++) {
            const axis = [0, 0, 0];
            axis[j] = extent * 0.7;
            f.line([0, 0], project(axis), "#abb2bb", "4 4", 1);
            f.point(...project(axis), "#798390", false, ["x", "y", "z"][j]);
          }
        dots.forEach((point, j) => {
          const color = r.pivots.includes(j) ? purple : "#a6a1af";
          f.line([0, 0], point, color, r.pivots.includes(j) ? "" : "4 4", 3);
          f.point(...point, color, false, `a${j + 1}`);
        });
        if (A.length === 3) {
          const foot = project([target[0], target[1], 0]);
          f.line(foot, shownTarget, orange, "4 4", 2);
        }
        f.point(
          ...shownTarget,
          s.kind === "none" ? orange : teal,
          false,
          `目标 v=(${target.map((x) => fmt(x)).join(",")})`,
        );
      }, extent);
      $("#plot-caption").textContent =
        A.length === 3
          ? "三个坐标轴的平面投影；紫色是选出的基方向，灰色是冗余向量。归属关系由下方分量等式核对。"
          : "紫色是选出的基方向，灰色是冗余向量；目标点显示在同一坐标系中。";
    } else
      laMatrices([{ A: r.matrix, label: "行最简形：主元列决定极大无关组" }]);
    const combinationText =
      s.kind !== "none"
        ? `v = ${s.particular.map((coefficient, j) => `(${fmt(coefficient)})a${j + 1}`).join(" + ")}`
        : "目标无法由这些列向量组合得到。";
    const componentChecks =
      s.kind !== "none"
        ? A.map(
            (row, i) =>
              `${row.map((x, j) => `(${fmt(x)})×(${fmt(s.particular[j])})`).join(" + ")} = ${fmt(v[i][0])}`,
          ).join("；")
        : A.flatMap((row, i) =>
            row.every((x) => x === 0) && v[i][0] !== 0
              ? [`所有向量第${i + 1}分量都是0，但目标这一分量是${fmt(v[i][0])}`]
              : [],
          ).join("；") || "代入后出现矛盾等式0=1。";
    laResult(
      `<p class="la-live-explanation">${combinationText}</p><p>${componentChecks}</p>${redundancies.length ? `<p>冗余关系：${redundancies.join("；")}。去掉这些列，张成空间和维数保持不变。</p>` : ""}` +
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
      `维数${r.rank}，基取原矩阵第${r.pivots.map((j) => j + 1).join("、") || "无"}列。${combinationText} ${componentChecks}${redundancies.length ? "；" + redundancies.join("；") : ""}`,
      ["维数", "v 是否属于空间"],
      [[r.rank, s.kind !== "none" ? "是" : "否"]],
    );
  });
}
